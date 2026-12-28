import { Fragment, useMemo, useState, type ReactNode } from 'react'
import { alchemicalBombAttacks } from './alchemicalBombs'
import {
  propertyRunes, eligibleWeaponRunes, upgradeRune, lowestRuneGrades, runeBaseName, runeName, canBeOsteoArmament, osteoArmamentRune, activeBattleForm, withoutBattleForm, STRIKING_LABEL, gearPickerEntries, isMagicItem, armorCategory, isRanged, weaponDamage, weaponRuneApplies, weaponRuneActive, maxPropertyRunes, ownedArmors, ownedWeapons, signed, weaponAttack, weaponCategory, isAutomaticUnarmed, isLockedWeapon, isGauntletTypeWeapon, hasBuiltInReinforcedStock,
  activeFeatsNamed, alloyedAttackMaterial, despoilerMawStats, armorProficiencyRank, augmentationLimitUsed, augmentationExemption, augmentationLimit, baseItems, canInstallAugmentation, hasDailyAugmentationActivation, effectivePilotingInterface, armorDisplayName, armorEntry, armorGauntlet, automaticHardlightGrade, automaticWeaponFundamentals, isSolarianCrystalWeapon, solarianCoreCrystals, blessedArmamentRune, blessedArmamentRuneOptions, isBlessedArmament, bulkLimits, canAttachWeapon, canBeLivingWeapon, canBeVerdantWeapon, canBeWeaponInnovation, combinationForms, combinationName, effectiveHandwraps, effectiveWeapon, equippedShield, hardpointWeaponEligible, totalHandCapacity, usesWeaponUpgrades, weaponCanUseTwoHands, weaponEquipped, weaponHeld, weaponHands, ownedShields, shieldChange, hasAutomaticWeaponFundamentals, haftStrikerSource, haftStrikerWeapons, handwrapRuneOptions, isBucklerShield, isFeatEffectActive, isGrantedDwarfClanWeapon, isWoodArmor, livingWeaponEnhancements, livingWeaponRunes, PLAYING_CARD_WEAPONS, proficiencyBonus, RANKS, SHIELD_RUNES, shieldAcBonus, shieldMaterial, shieldMaterialOptions, shieldAlwaysRaisedSource, shieldRaised, shieldRaisedChange, shieldStats, type SectionProps,
} from './builder'
import { newId } from './db'
import { hasPersonalUpgradeSlot, aldoriDuelingSwordRunes, armorUpgradeEntries, armorUpgradeEntry, automaticArmorUpgradeUsesSlot, automaticAxeRunes, automaticAxeScaling, blessedShieldBenefit, canEquipShield, canRaiseShield, championBlessings, clanPistolRunes, combinationWeaponRunes, earthbreakerRunes, explosiveDogslicerRunes, energyShieldingVariantId, equippedHands, equippedOtherShield, forceFieldStats, hasDeityWeaponGrant, hasInvestedTrait, hasLimitedGauntletRunes, investedArmor, investedHandwraps, isEnergyShieldingUpgrade, isFavoredWeapon, rogueRackets, isKlarShield, myrmidonPhaseShield, orcKnuckleDaggerRunes, sanguineKlarWeaponRunes, scaleOfIgroonBoss, scaleOfIgroonSpikes, scaleOfIgroonWeaponRunes, shieldSpikesWoundingRunes, shieldAllowsAttachments, shieldAllowsUpgrades, shieldAttachmentOptions, shieldAttachmentSource, shieldBraceEligible, shieldEquipChange, weaponEntry } from './builder'
import { confirmRemoval } from './confirmRemoval'
import { hasArmorEntrenchMelee, isAncestralEmbrace, isHighhelmPlate, isImmortalBastion, isInheritorPlate, isIncendiaryArmor, isLibraryRobes, isMountainArmor, isSanguineKlar, isScaleOfIgroonShield, RED_CLOAK_OF_THE_INHERITOR, scaledNamedArmorDescription, scaleOfIgroonName, scalingBastionRuneFamilies, SCALE_OF_IGROON_FORTRESS } from './namedArmor'
import { SourceNote } from './Info'
import { EntryDescription } from './EntryDescription'
import { damageGroupingType, DamageRoll, MultipleDamageRoll, spellDamage } from './SpellDamage'
import { activeEnergyMutagen } from './mutagens'
import { shieldDamageChange, shieldTemporaryHp } from './builder'
import { bristlingSpinesStats, dailyGraftBase, graftDailyUseCount, tattooDailyBase, tattooDailyUseCount } from './builder'
import { ABILITY_LABEL, APEX_AUGMENTATIONS, MOBILITY_ENHANCER_SPEEDS, activeApexAugmentation, armorBulk, armorStrengthMet, installedApexAugmentations } from './builder'
import { activeAnimalFeatures, barbarianInstinct, canUseEmptyQuiver, canUseStabbingShot, classDifficultyClass, classHandwrapKind, giantRageEnlargesWeapon, isGiantWeapon, lethalFistTekkoKagi, spellDifficultyClass, weaponStackQuantity } from './builder'
import { addBombEquipment, gradedItemBase, isLowestGrade, setBombEquipmentQty } from './gradedItems'
import { preparedByCategory } from './FormulasSection'
import { equipmentDisplayName, specificMagicItemName } from './equipmentGroups'
import { adoptedAncestryText, hasCyborgHeritage, selectedFeatEntry } from './featChoices'
import { GearTraits } from './GearTraits'
import { modularDamageModes } from './weaponModes'
import { gearAccess } from './gearAccess'
import { ActionIcon } from './ActionIcon'
import { AttackRollButton } from './AttackRollButton'
import { formulaKey, gadgetBaseName, gadgetLimits, isGadget, isMunitionsAmmunition, munitionEquipment, preparedGadgets, grenadeLimits, isGrenade, withBreachingGrenades, knownFormulas } from './formulas'
import { SearchableSelect } from './SearchableSelect'
import { PickerDialog } from './PickerDialog'
import { PickerSort, sortPickerOptions, type PickerSortOrder } from './PickerSort'
import { GearSystemFilter } from './GearSystemFilter'
import { matchesGearSystem, type GearSystem } from './gearSystem'
import { BRIAR_MAX_SHARPNESS, DEBILITATING_DART_EFFECT, UNHOLY_PLATE_HORNS, briarSharpnessPoints, namedWeaponAbilities, namedWeaponEnhancements, namedWeaponStrikeNote } from './namedWeapons'
import { canRideSkyrider, kukriRunes, scimitarRunes, trickyPickRunes, wristLauncherRunes } from './builder'
import { crimsonClawUsesVersatileSlashing, installedHardlightUpgrades, raptorialEdgeImproved, solarianOrbitalCrystals } from './builder'
import { getSettings } from './settings'
import { ARMIGER_ARMOR_ID, automaticArmorFundamentals, automaticArmorPropertyRunes, BONY_PLATE_RUNE_FAMILIES, BONY_PLATES_ID, canWearWithAttachedArmor, INVENTOR_ARMOR_ID, INVENTOR_SUITS, isGrantedArmor } from './grantedArmor'
import { ANIMAL_FEATURE_JAWS, ARMOR_GAUNTLETS, CLAN_DAGGER, CLAN_DAGGER_DEXTERITY, DHAMPIR_FANGS, FIST, GAUNTLET, HAFT_STRIKER_WEAPON, HANDWRAPS, HARDLIGHT_GRADES, HARDLIGHT_HANDWRAPS, IRON_FIST, OVERSIZED_THROW, SPARK_FIST, UNTAMED_CLAWS } from './supplemental'
import { augmentationUpgradeSlots, OFFENSIVE_DEFENSE_WEAPON_ID, supportsMeleeWeaponUpgrade } from './builder'
import { ENERGIZED_SPIKES_ENERGIES, ENERGY_SHIELDING_TYPES, type Character, type ContentEntry, type EnergyShieldingType, type EnergizedSpikesEnergy, type HardlightGrade, type OwnedArmor, type OwnedShield, type OwnedWeapon } from './types'
import { TransmutativeCasing } from './TransmutativeCasing'
import { ExploitiveAssault } from './ExploitiveAssault'
import { mechanicClassDC } from './mechanicRules'
import { boostingTheBasics } from './mechanicMods'
import { warmaskSource, warmaskItemBonus } from './warmask'
import { complexSimplicityTraits, hasWeaponRuneCapacity, weaponModificationDescription, weaponModificationLabel, weaponModificationOptions, weaponModificationSlots, type WeaponModificationSlot } from './inventorWeapon'
import { armorModificationDescription, armorModifications, armorModificationOptions, armorModificationSlots, type ArmorModificationSlot } from './inventorArmor'
import { turretName, turretWeapon } from './mechanicTurret'
import { weaponBoostChange, weaponBoostDamage } from './weaponBoost'
import { CORPSEFOLK_DAGGER_NAME, CORPSEFOLK_DAGGER_PREFIX, CORPSEFOLK_KNIFE_NAME, CORPSEFOLK_KNIFE_PREFIX,
  isCorpsefolkCreatedWeapon, isCorpsefolkDagger, isCorpsefolkKnife } from './corpsefolk'
import { abilityMod, isGeneratedClaw } from './builder'
import { clearItemGlitching, enduringGrenadeMods, enduringWeaponMods, setEnduringMod } from './mechanicEnduring'
import { isScalingHideArmor, isSlithermawBane, namedArmorEnhancements, namedArmorRuneLimit } from './namedArmor'
import { NamedArmorAbilities } from './NamedArmorAbilities'
import { SpecificArmorAbilities } from './SpecificArmorAbilities'
import { armorContentsRemovalChange } from './additionalArmor'
import { EPHEMERAL_SHIELD_BASH, isUnifiedLegionShield, UNIFIED_LEGION_SHIELD, unifiedLegionMaterial } from './namedArmor'
import { automaticArmorOrichalcum, unifiedLegionWeaponRunes } from './builder'
import { fulminatingShotDamage } from './fulminatingShot'
import { ANCESTRAL_AVATAR } from './battleForms'
import { spellActiveChange } from './builder'
import { shieldEntry } from './builder'
import { augmentationBaseDailyUses, augmentationLimitSources, dragonGlandStats, dragonGlandType, DRAGON_GLAND_TYPES, hasDermalPlating, intensifiedElementDamage, isDragonGland, isQuantumMultitoolAppendage, isQuickChargeHand, isQuillsAugmentation, isShriekingModulator, isSwarmAcidSplice, quillsStats, swarmAcidSpliceStats, timedAugmentationFamily, testSubjectDatajack } from './builder'
import { ancestralAvatarUsageKey, charmedSmileUsageKey, cloakingSkinUsageKey, itemSpells, itemSpellUses, itemSpellUsesChange, presenceIntensifierUsageKey, regenerativeRuneSpliceUsageKey } from './itemSpells'
import { AUTOMATIC_JETPACK_ID, armorUpgradeSlots, automaticArmorUpgradeSlotsUsed, automaticSpecificArmorUpgrades, jetpackSpeed } from './builder'
import { weaponGradeFamily } from './builder'
import { isDuplicateVeskAttack, sparkFistAppliesToGauntlet, tailbladeInheritance } from './builder'
export { armorUpgradeSlots } from './builder'

const POTENCY = [0, 1, 2, 3]
const WEAPON_MATERIALS = ['Orichalcum', 'Peachwood'] as const
const ARMOR_MATERIALS = ['Duskwood', 'Grisantian Hide', 'Orichalcum'] as const
const DERMAL_GRADES: { name: HardlightGrade; level: number; hardness: number }[] = [
  { name: 'Commercial', level: 1, hardness: 5 }, { name: 'Tactical', level: 4, hardness: 10 },
  { name: 'Advanced', level: 7, hardness: 15 }, { name: 'Superior', level: 10, hardness: 20 },
  { name: 'Elite', level: 13, hardness: 25 }, { name: 'Ultimate', level: 16, hardness: 30 },
  { name: 'Paragon', level: 19, hardness: 35 },
]
type DamagePart = { source: string; note?: string; value: string; criticalBonus?: boolean; multiplier?: number }
const ashenEffect = (greater: boolean) => greater
  ? 'On hit, target must attempt a DC 35 Will save or be confused for 1 round; critical failure extends confusion to 1 minute.'
  : 'On hit, target must attempt a DC 25 Will save or be confused for 1 round.'
// Tearing and other persistent bleed sources are separate instances.
const mergePersistentDamage = (parts: DamagePart[]) => {
  const merged: DamagePart[] = []
  for (const part of parts) {
    const dice = /^(\d+)d(\d+) ([a-z]+)$/i.exec(part.value)
    const diceIndex = dice ? merged.findIndex(other => {
      const otherDice = /^(\d+)d(\d+) ([a-z]+)$/i.exec(other.value)
      return otherDice && otherDice[2] === dice[2] && otherDice[3].toLowerCase() === dice[3].toLowerCase()
    }) : -1
    if (dice && diceIndex >= 0) {
      const other = merged[diceIndex]
      const total = Number(/^\d+/.exec(other.value)![0]) + Number(dice[1])
      merged[diceIndex] = { source: other.source === part.source ? other.source : `${other.source}, ${part.source}`,
        note: [other.note, part.note].filter(Boolean).join(' '), value: `${total}d${dice[2]} ${dice[3]}` }
      continue
    }
    const match = /^(.+?) (persistent [a-z]+)$/i.exec(part.value)
    const index = match && part.source !== 'Tearing' ? merged.findIndex(other =>
      other.source !== 'Tearing' && other.value.toLowerCase().endsWith(` ${match[2].toLowerCase()}`)) : -1
    if (!match || index < 0) { merged.push(part); continue }
    const other = merged[index]
    const base = other.value.slice(0, -match[2].length - 1)
    merged[index] = { source: other.source, note: [other.note, part.note].filter(Boolean).join(' '),
      value: `${base} + ${match[1]} ${match[2]}` }
  }
  return merged
}
const damageRuneSummary = (weapon: OwnedWeapon, attack: ReturnType<typeof weaponAttack>, entries: ContentEntry[], formSpecific: boolean, ashenInBody = false) => {
  const damageDice = /^(\d+)d/.exec(attack.damage)?.[1]
  const selectedMode = !!weapon.weaponMode || modularDamageModes(attack.entry).length > 0
  return weapon.runes.filter(rune => (!(formSpecific || selectedMode) || weaponRuneActive(entries, weapon, rune))
    && !/^(?:Bloodthirsty|Cunning)$/i.test(runeBaseName(rune))
    && !['Animated', 'Disarming', 'Parrying', 'Throwing', 'Fearsome', 'Fearsome (Greater)', 'Ghost Touch', 'Grappling', 'Grievous', 'Hooked', 'Keen', 'Returning', 'Shifting', 'Shoving', 'Crushing', 'Crushing (Greater)', 'Vorpal', 'Speed', 'Quickstrike', 'Spell Reservoir', 'Bane'].includes(runeName(rune))
    && !/^Impossible(?: Alloy)?$/i.test(runeName(rune))).sort((x, y) => x.localeCompare(y))
    .map(rune => {
      const source = runeName(rune)
      const note = source === 'Anarchic' ? 'Legacy alignment rule: only against lawful targets. A lawful bearer is enfeebled 2. On a critical hit against a lawful target, roll 1d6: 1-2 double minimum damage, 3-4 normal critical damage, 5-6 double maximum damage.'
        : source === 'Axiomatic' ? 'Legacy alignment rule: only against chaotic targets. A chaotic bearer is enfeebled 2. On a critical hit against a chaotic target, use rounded-up average for each weapon damage die instead of rolling.'
        : source === 'Brilliant' || source === 'Brilliant (Greater)'
        ? `Additional 1d4 spirit against fiends and 1d4 vitality against undead. Critical hit: DC ${source === 'Brilliant' ? 29 : 41} Fortitude or blinded for 1 round.${source === 'Brilliant (Greater)' ? ' Damage ignores fire, spirit, and vitality resistance.' : ''}`
          : source === 'Vitalizing' ? 'Only against undead. On a critical hit, the target is enfeebled 1 until the end of your next turn.'
            : source === 'Vitalizing (Greater)' ? 'Only against undead. On a critical hit, the target is enfeebled 1 and stupefied 1 while the persistent damage lasts.'
          : source === 'Astral (Greater)' ? 'Greater Astral: spirit damage ignores spirit resistance.'
            : source === 'Corrosive' || source === 'Corrosive (Greater)'
              ? `On a critical hit, the target's armor or raised shield takes ${source === 'Corrosive' ? '3d6' : '6d6'} acid damage before Hardness.${source === 'Corrosive (Greater)' ? ' Acid damage from this weapon ignores acid resistance.' : ''}`
            : source === 'Shock' || source === 'Shock (Greater)' ? `1d10 electricity damage on a critical hit, and it arcs to each creature adjacent to the target.${source === 'Shock (Greater)' ? ' Electricity damage from this weapon ignores electricity resistance.' : ''}`
            : source === 'Poison' ? '1d10 persistent poison damage on a critical hit.'
              : source === 'Poison (Greater)' ? '2d10 persistent poison damage on a critical hit; poison damage from this weapon ignores poison resistance.'
            : source === 'Flaming' ? '1d10 persistent fire damage on a critical hit.'
              : source === 'Flaming (Greater)' ? '2d10 persistent fire damage on a critical hit; fire damage from this weapon ignores fire resistance.'
                : source === 'Thundering' || source === 'Thundering (Greater)'
                  ? `Critical hit: DC ${source === 'Thundering' ? 24 : 34} Fortitude or deafened for 1 minute (1 hour on a critical failure).${source === 'Thundering (Greater)' ? ' Sonic damage from this weapon ignores sonic resistance.' : ''}`
                : source === 'Frost' || source === 'Frost (Greater)' ? `Critical hit: DC ${source === 'Frost' ? 24 : 34} Fortitude or slowed 1 until the end of your next turn.`
                : source === 'Ashen' || source === 'Ashen (Greater)'
                  ? ashenInBody ? undefined : ashenEffect(source === 'Ashen (Greater)')
                    : source === 'Decaying' || source === 'Decaying (Greater)'
                      ? `Critical hit: ${source === 'Decaying (Greater)' ? '4d4' : '2d4'} persistent void damage, also affecting a raised shield. This void damage can damage objects and constructs.${source === 'Decaying (Greater)' ? ' Void damage ignores void resistance and immunity.' : ''}`
                    : undefined
      const value = source === 'Serrating' ? `1d4 slashing${/\b(?:slashing|s)\b/i.test(attack.damage) ? '' : ' (slashing only)'}`
        : source === 'Vitalizing' || source === 'Vitalizing (Greater)' ? `${source === 'Vitalizing' ? 1 : 2}d6 persistent vitality (conditional)`
        : source === 'Anarchic' ? '1d6 chaotic vs. lawful targets'
        : source === 'Axiomatic' ? '1d6 lawful vs. chaotic targets'
        : source === 'Brilliant' || source === 'Brilliant (Greater)' ? '1d4 fire'
        : source === 'Corrosive' || source === 'Corrosive (Greater)' ? '1d6 acid'
          : source === 'Poison' || source === 'Poison (Greater)' ? '1d6 poison'
          : source === 'Wounding' ? '1d6 persistent bleed'
        : /^(?:Greater )?Impactful(?: \(Greater\))?$/.test(rune) ? '1d6 force'
        : /^Astral(?: \(Greater\))?$/.test(source) ? '1d6 spirit'
          : source === 'Holy' || source === 'Unholy' ? '1d4 spirit'
            : source === 'Flaming' || source === 'Flaming (Greater)' ? '1d6 fire'
              : source === 'Frost' || source === 'Frost (Greater)' ? '1d6 cold'
                : source === 'Shock' || source === 'Shock (Greater)' ? '1d6 electricity'
                : source === 'Thundering' || source === 'Thundering (Greater)' ? '1d6 sonic'
              : source === 'Ashen' ? '1d4 persistent fire'
                : source === 'Ashen (Greater)' ? '1d8 persistent fire'
                  : source === 'Decaying' || source === 'Decaying (Greater)' ? '1d4 void'
                  : source === 'Shockwave' ? damageDice ? `${damageDice} bludgeoning splash` : 'bludgeoning splash equal to weapon damage dice'
                    : rune
      return { source, note, value: value.replace(/\b(bludgeoning|piercing|slashing)\b/gi, type => type[0].toUpperCase()) }
    }).concat(attack.additionalDamage)
}

export const upgradeDamageSummary = (attack: ReturnType<typeof weaponAttack>) => {
  const damage: Record<string, string> = {
    'Acid Module': '1d6 acid',
    'Entropic Destabilizer': '1d4 void',
    'Flaming Module': '1d6 fire',
    'Frost Module': '1d6 cold',
    'Holy Module': '1d4 spirit',
    'Loudener': '1d6 sonic',
    'Radiation Module': '1d6 poison',
    'Shock Module': '1d6 electricity',
  }
  return attack.upgrades.flatMap(upgrade => {
    const base = upgrade.name.replace(/\s*\([^)]*\)$/, '')
    const value = base === 'Wounding Module' ? '1d6 persistent bleed' : damage[base]
    return value ? [{ source: upgrade.name, value, note: upgrade.description || 'Sync official content for upgrade rules.' }] : []
  })
}

export const mechanicDamageSummary = (c: Character, weapon: OwnedWeapon, attack: ReturnType<typeof weaponAttack>) => {
  if (c.className !== 'Mechanic' || !c.systems.includes('sf2e') || !activeFeatsNamed(c, 'Explosive Shot').length
    || !c.mechanicWeaponMods?.[weapon.id]?.explosiveShot) return []
  const dice = Number(/^(\d+)d/.exec(attack.damage)?.[1])
  const type = attack.damage.match(/[A-Za-z]+$/)?.[0]
  return dice && type ? [{ source: 'Explosive Shot', value: `${dice} ${type} splash`, note: 'Splash damage applies to the target and creatures adjacent to it.' }] : []
}

function slyStrikerDamage(c: Character, entries: ContentEntry[], attack: ReturnType<typeof weaponAttack>, melee: boolean) {
  const entry = attack.entry
  if (!c.systems.includes('pf2e') || !entry?.systems.includes('pf2e') || !activeFeatsNamed(c, 'Sly Striker').length) return []
  const traits = attack.traits.map(trait => trait.toLowerCase())
  const finesse = traits.some(trait => trait === 'agile' || trait === 'finesse')
  const category = weaponCategory(entry)
  const rangedWeapon = !melee && isRanged(entry)
  const dice = Number(/^\d+d(\d+)/i.exec(attack.damage)?.[1])
  const ruffian = category !== 'Unarmed' && rogueRackets(c, entries).includes('Ruffian')
    && dice > 0 && dice <= (category === 'Simple' ? 8 : category === 'Martial' || category === 'Advanced' ? 6 : 0)
  const avenger = !finesse && !rangedWeapon && !ruffian && c.huntPreyActive
    && rogueRackets(c, entries).includes('Avenger') && isFavoredWeapon(c, entries, entry.name)
  if (!finesse && !rangedWeapon && !ruffian && !avenger) return []
  const diceCount = c.level >= 14 && c.className === 'Rogue' ? 2 : 1
  return [{ source: 'Sly Striker', value: `${diceCount}d6 precision`,
    ...(avenger ? { note: 'Only against your hunted prey.' } : {}) }]
}

function sneakAttackerDamage(c: Character, attack: ReturnType<typeof weaponAttack>, melee: boolean) {
  const entry = attack.entry
  if (!c.systems.includes('pf2e') || c.className === 'Rogue' || !entry?.systems.includes('pf2e')
    || !isFeatEffectActive(c, 'Sneak Attacker')) return []
  if (!attack.traits.some(trait => /^(?:agile|finesse)$/i.test(trait)) && (melee || !isRanged(entry))) return []
  return [{ source: 'Sneak Attack', value: `1d${c.level >= 6 ? 6 : 4} precision`, note: undefined }]
}

const mechanicModDuration = (c: Character) => `${activeFeatsNamed(c, 'Steady Modifications').length
  ? 'Mods normally last 1 minute' : 'Mods normally end after your next turn'}${c.level >= 13
  ? '; your daily enduring mod lasts 24 hours' : ''}.`

function natural19Matters(c: Character, entries: ContentEntry[], weapon: OwnedWeapon | undefined, attack: ReturnType<typeof weaponAttack>) {
  const keen = !!weapon && weapon.runes.some(rune => runeBaseName(rune) === 'Keen'
    && weaponRuneActive(entries, weapon, rune))
  const quasar = attack.upgrades.some(upgrade => upgrade.name === 'Quasar')
  const legendary = attack.rank >= 4
  const gun = /^(?:Firearm|Crossbow)$/i.test(String(attack.entry?.data.weapon_group ?? ''))
  return keen || quasar || c.systems.includes('pf2e') && (
    legendary && (activeFeatsNamed(c, 'Savage Critical').length > 0
      || gun && activeFeatsNamed(c, 'Piercing Critical').length > 0)
    || c.className === 'Swashbuckler' && c.level >= 15 && attack.rank >= 3)
}

function WeaponAttackBonuses({ attack, label, kind, range, critical19 = false }: {
  attack: ReturnType<typeof weaponAttack>; label: string; kind?: 'Melee' | 'Ranged' | 'Thrown'; range?: number | string; critical19?: boolean
}) {
  return <>
    <AttackRollButton label={label} bonus={attack.attack} penalties={attack.multipleAttackPenalties}
      kind={kind} range={range} critical19={critical19} />
    {attack.huntedPreyMultipleAttackPenalties && <SourceNote source="Flurry"
      note={`Against your hunted prey: ${attack.huntedPreyMultipleAttackPenalties.map(penalty => signed(attack.attack + penalty)).join('/')}.`} />}
  </>
}

function BombDamage({ name, damage, persistent = false, persistentDamage, splash, splashType, range }: {
  name: string; damage: string; persistent?: boolean; persistentDamage?: string; splash?: number; splashType?: string; range?: number
}) {
  const match = /^(?:(\d+)d(\d+)|(\d+))\s+([a-z]+)$/i.exec(damage)
  const label = `Ranged${range ? ` (${range})` : ''} ${persistent ? 'Persistent damage' : 'Damage'}`
  if (!match) return <>{label} {damage.replace(' ', persistent ? ' persistent ' : ' ')}</>
  const hasSplash = !persistent && splash !== undefined && !!splashType
  const sameType = hasSplash && splashType.toLowerCase() === match[4].toLowerCase()
  const persistentComponent = persistentDamage ? parseWeaponDamage(persistentDamage.replace(' ', ' persistent '), match[4]) : undefined
  const components = [
    ...(hasSplash && !sameType ? [{ dice: 0, sides: 0, bonus: splash, type: formatDamageTypes(splashType) }] : []),
    ...(persistentComponent ? [persistentComponent] : []),
    ...(hasSplash ? [{ dice: 0, sides: 0, bonus: splash, type: formatDamageTypes(`${splashType} splash`) }] : []),
  ]
  const directAmount = match[1] ? `${match[1]}d${match[2]}${sameType && splash ? `+${splash}` : ''}`
    : String(Number(match[3]) + (sameType ? splash : 0))
  const formula = hasSplash ? [
    `${directAmount} ${match[4]} (Target)`,
    ...(!sameType ? [`${splash} ${splashType} (Target)`] : []),
    ...(persistentDamage ? [`${persistentDamage.replace(' ', ' persistent ')} (Target)`] : []),
    `${splash} ${splashType} (Splash)`,
  ].map(formatDamageTypes).join(' + ') : [persistent ? damage.replace(' ', ' persistent ') : damage,
    ...(persistentDamage ? [persistentDamage.replace(' ', ' persistent ')] : [])].map(formatDamageTypes).join(' + ')
  return <span onClick={event => { event.preventDefault(); event.stopPropagation() }}><DamageRoll name={name} toggleResult preserveDamage resultOnButton buttonLabel={label} buttonText={`${label} ${formula}`}
    damage={{ label: persistent ? 'Persistent damage' : 'Damage', dice: Number(match[1] ?? 0), sides: Number(match[2] ?? 0),
      bonus: Number(match[3] ?? 0) + (sameType ? splash : 0),
      type: formatDamageTypes(persistent ? `persistent ${match[4]}` : match[4]), components, combineComponents: true,
      targetComponents: hasSplash ? 1 + Number(!sameType) + Number(!!persistentComponent) : undefined }} /></span>
}

function formatDamageTypes(value: string) {
  const physical: Record<string, string> = { b: 'Bludgeoning', p: 'Piercing', s: 'Slashing', e: 'Electricity', f: 'Fire' }
  return value.replace(/\b(?:b|p|s|e|f|bludgeoning|piercing|slashing|acid|bleed|cold|electricity|fire|force|mental|poison|sonic|spirit|vitality|void|positive|negative|precision|persistent|splash)\b/gi,
    type => physical[type.toLowerCase()] ?? type[0].toUpperCase() + type.slice(1).toLowerCase())
}

function classCriticalSpecialization(c: Character, attack: { rank: number; traits: string[] }, category: string, group: string, ranged: boolean) {
  const traits = attack.traits.map(trait => trait.toLowerCase())
  const unarmed = category === 'Unarmed'
  switch (c.className) {
    case 'Monk': return unarmed && /^brawling$/i.test(group)
    case 'Barbarian': return !ranged || unarmed
    case 'Rogue': return ['Simple', 'Martial'].includes(category) && traits.some(trait => /^(?:agile|finesse)$/.test(trait)) || unarmed && traits.some(trait => /^(?:agile|finesse)$/.test(trait))
    case 'Gunslinger': return /^(?:firearm|crossbow)$/i.test(group)
    case 'Swashbuckler': case 'Commander': return attack.rank >= 2
    default: return false
  }
}

function weaponCriticalSpecialization(c: Character, attack: ReturnType<typeof weaponAttack>) {
  const entry = attack.entry
  if (!c.systems.includes('pf2e') || !entry?.systems.includes('pf2e')) return false
  const category = weaponCategory(entry)
  return attack.criticalSpecialization
    || c.className === 'Ranger' && c.level >= 5 && !!c.huntPreyActive && ['Simple', 'Martial', 'Unarmed'].includes(category)
    || c.className === 'Fighter' && c.level >= 5 && attack.rank >= 3
    || c.level >= 5 && classCriticalSpecialization(c, attack, category, String(entry.data.weapon_group ?? '').trim(), isRanged(entry))
}

function avengerCriticalCondition(c: Character, entries: ContentEntry[], attack: ReturnType<typeof weaponAttack>) {
  const entry = attack.entry
  return !!entry && c.className === 'Rogue' && !classCriticalSpecialization(c, attack, weaponCategory(entry),
    String(entry.data.weapon_group ?? '').trim(), isRanged(entry))
    && rogueRackets(c, entries).includes('Avenger') && !attack.traits.some(trait => /^(?:agile|finesse)$/i.test(trait))
}

function persistentAverage(value: string) {
  const match = /^(?:(\d+)d(\d+)(?:\+(\d+))?|(\d+))\s+persistent\s+(\w+)/i.exec(value.trim())
  if (!match) return undefined
  const average = match[4] ? Number(match[4]) : Number(match[1]) * (Number(match[2]) + 1) / 2 + Number(match[3] ?? 0)
  return { type: match[5].toLowerCase(), average }
}

// Persistent damage of the same type doesn't stack; only the highest applies.
function highestPersistent<T>(items: T[], valueOf: (item: T) => string) {
  const best = new Map<string, T>()
  for (const item of items) {
    const parsed = persistentAverage(valueOf(item))
    if (!parsed) continue
    const current = best.get(parsed.type)
    if (!current || parsed.average > persistentAverage(valueOf(current))!.average) best.set(parsed.type, item)
  }
  return items.filter(item => {
    const parsed = persistentAverage(valueOf(item))
    return !parsed || best.get(parsed.type) === item
  })
}

const CRITICAL_DAMAGE = /\bcritical hit:\s*(\d+(?:d\d+)?\s+(?:persistent\s+)?\w+)\s+(?:damage|instead)|\b(\d+(?:d\d+)?\s+(?:persistent\s+)?\w+)\s+damage on a critical hit/gi
// Merged same-damage runes (e.g. Decaying and Decaying (Greater)) concatenate notes, so collect every crit match.
const criticalDamages = (note: string) => [...note.matchAll(CRITICAL_DAMAGE)].map(match => match[1] ?? match[2])

function weaponCriticalDetails(parts: DamagePart[], animalStrength: boolean, groupEffects: { source: string; text: string }[], groupBleed?: number, bleedSides = 6, omitFlamingNote = false) {
  const criticalParts = parts.filter(part => /\bcritical hit\b/i.test(part.note ?? ''))
  if (!criticalParts.length && !animalStrength && !groupEffects.length && groupBleed === undefined) return undefined
  const damage = parts.flatMap(part => {
    const note = part.note ?? ''
    const critical = criticalDamages(note)
    if (critical.length) return critical.map(formatDamageTypes)
    return /^\d+(?:d\d+)?\s+persistent\s+\w+$/i.test(part.value) ? [formatDamageTypes(part.value)] : []
  })
  if (animalStrength) damage.push('1d6 Persistent Bleed')
  if (groupBleed !== undefined && !(animalStrength && groupBleed === 0)) damage.push(`1d${bleedSides}${groupBleed > 0 ? `+${groupBleed}` : ''} Persistent Bleed`)
  const groupedDamage = new Map<string, string[]>()
  for (const value of highestPersistent(damage, value => value)) {
    const persistent = /\bpersistent\b/i.test(value)
    const type = persistent ? value.replace(/^\d+(?:d\d+)?\s+/i, '') : value
    const values = groupedDamage.get(type) ?? []
    if (!persistent || !values.includes(value)) groupedDamage.set(type, [...values, value])
  }
  const uniqueDamage = [...groupedDamage].sort(([a], [b]) =>
    a.replace(/^persistent\s+/i, '').localeCompare(b.replace(/^persistent\s+/i, '')))
    .map(([type, values]) => values.join(/^persistent\b/i.test(type) ? ' or ' : ' + '))
  const effects = [...criticalParts.filter(part => part.source !== 'Skeletal Claw' && part.source !== 'Bloodletting Kukri' && part.source !== 'Poison' && part.source !== 'Poison (Greater)' && part.source !== 'Flaming' && part.source !== 'Flaming (Greater)'
    && !(omitFlamingNote && (part.source === 'Flaming' || part.source === 'Flaming (Greater)'))).map(part =>
    ({ source: part.source, text: part.source === 'Vitalizing (Greater)'
      ? 'Target is enfeebled 1 and stupefied 1 while the persistent damage lasts.' : (part.note ?? '').replace(/^Critical hit:\s*/i, '') })),
    ...groupEffects].sort((a, b) => a.source.localeCompare(b.source))
  const damageText = uniqueDamage.length ? `Crit Damage: ${uniqueDamage.join(' + ')}.` : ''
  const text = [damageText, ...(effects.length ? [`Crit Effects: ${effects.map(effect => `${effect.source}: ${effect.text}`).join('\n')}`] : [])]
    .filter(Boolean).join('\n')
  return { text, damageText, effects }
}

function parseWeaponDamage(value: string, baseType: string) {
  const match = /^(?:(\d+)d(\d+)([+-]\d+)?|([+-]?\d+))(?:\s+(.+))?$/i.exec(value)
  if (!match) return undefined
  const suffix = match[5] ?? baseType
  const type = formatDamageTypes(suffix.startsWith('(') ? `${baseType} ${suffix}` : suffix)
  return { dice: Number(match[1] ?? 0), sides: Number(match[2] ?? 0), bonus: Number(match[3] ?? match[4] ?? 0), type }
}

function criticalDamageParts(parts: DamagePart[], animalStrength: boolean, knifeBleed?: number, bleedSides = 6) {
  const seen = new Set<string>()
  const result = parts.flatMap(part => {
    const note = part.note ?? ''
    const critical = criticalDamages(note)
    const persistent = /^(\d+(?:d\d+)?\s+persistent\s+\w+)$/i.test(part.value)
    const value = persistent && critical.length ? highestPersistent(critical, item => item)[0] : part.value
    const add = (value: string, criticalBonus = false): DamagePart[] => {
      const key = value.toLowerCase()
      if (/\bpersistent\b/i.test(value)) {
        if (seen.has(key)) return []
        seen.add(key)
      }
      return [{ ...part, value, criticalBonus, multiplier: criticalBonus || /\bpersistent\b|\bsplash\b/i.test(value)
        || part.source === 'Boost' ? 1 : 2 }]
    }
    return [...add(value), ...(persistent ? [] : critical.flatMap(item => add(item, true)))]
  })
  if (animalStrength && !seen.has('1d6 persistent bleed'))
    result.push({ source: 'Animal Strength', value: '1d6 persistent bleed', multiplier: 1, criticalBonus: true })
  if (knifeBleed !== undefined) {
    const value = `1d${bleedSides}${knifeBleed > 0 ? `+${knifeBleed}` : ''} persistent bleed`
    if (!seen.has(value.toLowerCase()) && !(animalStrength && knifeBleed === 0))
      result.push({ source: 'Weapon group critical specialization', value, multiplier: 1, criticalBonus: true })
  }
  return highestPersistent(result, part => part.value)
}

export function WeaponDamage({ name, value, minimum, extras, kind, range, scatter = false, critical }: {
  name: string; value: string; minimum?: number; extras: DamagePart[]; kind?: 'Melee' | 'Ranged' | 'Thrown'; range?: number | string; scatter?: boolean
  critical?: { traits: string[]; striking: number; hands: number | undefined; animalStrength: boolean; knifeBleed?: number; bleedSides?: number; pick?: boolean }
}) {
  const label = critical ? 'Crit Damage' : `${kind ? `${kind}${range ? ` (${range})` : ''} ` : ''}Damage`
  const originalFormula = [value, ...extras.map(extra => extra.value)]
    .map(item => formatDamageTypes(item).replace(/\s*\(conditional\)/ig, '')).join(' + ')
  const primary = parseWeaponDamage(value, '')
  if (!primary || !primary.dice) return <>{label} {originalFormula}</>
  const fatal = critical && Math.max(0, ...critical.traits.map(trait => {
    const match = /^fatal(?:\s+(aim))?\s+(?:1)?d(4|6|8|10|12)$/i.exec(trait.trim())
    return match && (!match[1] || critical.hands === 2) ? Number(match[2]) : 0
  }))
  if (fatal) primary.sides = fatal
  if (scatter) primary.bonus += primary.dice
  const unrolled: string[] = []
  const parts = critical ? criticalDamageParts(extras, critical.animalStrength, critical.knifeBleed, critical.bleedSides) : extras
  if (critical?.pick) parts.push({ source: 'Pick critical specialization', value: `${2 * primary.dice} ${primary.type}`, criticalBonus: true, multiplier: 1 })
  if (critical && fatal) parts.push({ source: 'Fatal', value: `1d${fatal} ${primary.type}`, criticalBonus: true, multiplier: 1 })
  if (critical) {
    const deadly = Math.max(0, ...critical.traits.map(trait => Number(/^deadly\s+(?:1)?d(4|6|8|10|12)$/i.exec(trait.trim())?.[1] ?? 0)))
    if (deadly) parts.push({ source: 'Deadly', value: `${Math.max(1, critical.striking)}d${deadly} ${primary.type}`, criticalBonus: true, multiplier: 1 })
  }
  const components = parts.flatMap(extra => {
    const component = parseWeaponDamage(extra.value, primary.type)
    if (!component) { unrolled.push(formatDamageTypes(extra.value)); return [] }
    const formulaType = component.type.replace(/\s*\(conditional\)/ig, '')
    if (/^precision$/i.test(component.type)) component.type = `${primary.type} (precision)`
    const displayType = component.type.replace(/\s*\(conditional\)/ig, '')
    const conditional = extra.source === 'Gravity Weapon' || /conditional|critical hit|vs\.|only\)/i.test(component.type)
      || (extra.source !== 'Serrating' && /^(?:only\b|applies (?:only|when|while)\b|against\b)/i.test(extra.note ?? ''))
    if (conditional && !/conditional|critical hit|vs\.|only\)/i.test(component.type))
      component.type += ` (${extra.source}, conditional)`
    if (/^persistent\b/i.test(component.type)) component.type += ` (${extra.source})`
    if (extra.source === 'Boost') component.type += ' (Boost)'
    if (!conditional && /\b(?:ignores|ignore)\s+(?:\w+\s+)?resistance\b/i.test(extra.note ?? '')
      && !/\bdamage from this weapon ignores\b/i.test(extra.note ?? ''))
      component.type += ` (${extra.source})`
    return [{ ...component, displayType, formulaType, multiplier: extra.multiplier, criticalBonus: extra.criticalBonus }]
  })
  const allComponents = [{ ...primary, displayType: primary.type, formulaType: primary.type, multiplier: critical ? 2 : undefined, criticalBonus: false }, ...components]
  const orderedComponents = [allComponents[0],
    ...components.filter(component => !/^persistent\b/i.test(component.displayType))
      .sort((a, b) => a.displayType.localeCompare(b.displayType)),
    ...components.filter(component => /^persistent\b/i.test(component.displayType))]
  const splashComponents = orderedComponents.filter(component => /\bsplash\b/i.test(component.type))
  for (const component of splashComponents) {
    orderedComponents.splice(orderedComponents.indexOf(component), 1)
    orderedComponents.push({ ...component, type: component.type.replace(/\s+splash\b/i, ''),
      displayType: component.displayType.replace(/\s+splash\b/i, ''),
      formulaType: component.formulaType.replace(/\s+splash\b/i, '') })
    component.formulaType = component.formulaType.replace(/\s+splash\b/i, ' (Splash)')
  }
  orderedComponents.push(...splashComponents)
  if (scatter) {
    orderedComponents.push({ dice: 0, sides: 0, bonus: primary.dice,
      type: `${primary.type} Splash`, displayType: `${primary.type} Splash`, formulaType: `${primary.type} (Splash)`,
      multiplier: critical ? 1 : undefined, criticalBonus: false })
  }
  const rolledComponents = orderedComponents.map(component => {
    const multiplier = component.multiplier ?? 1
    return { ...component, dice: component.dice * multiplier, bonus: component.bonus * multiplier, multiplier: undefined }
  })
  const groups = rolledComponents.reduce<{
    key: string; formulaType: string; dice: Map<number, number>; bonus: number; primary: boolean
  }[]>((result, component, index) => {
    const key = /^persistent\b/i.test(component.type)
      ? damageGroupingType(component.type) : damageGroupingType(component.formulaType)
    let group = result.find(item => item.key === key)
    if (!group) {
      group = { key, formulaType: component.formulaType, dice: new Map(), bonus: 0, primary: index === 0 }
      result.push(group)
    }
    if (component.dice) group.dice.set(component.sides, (group.dice.get(component.sides) ?? 0) + component.dice)
    group.bonus += component.bonus ?? 0
    return result
  }, [])
  const rollGroupType = (component: (typeof rolledComponents)[number]) =>
    /^persistent\b/i.test(component.type) ? component.type : component.formulaType
  const rollGroups = [...new Set(rolledComponents.map(component => damageGroupingType(rollGroupType(component))))]
  const targetComponents = rollGroups.findIndex(type => /\bsplash\b/i.test(type))
  const order = (group: (typeof groups)[number]) => group.primary ? 0
    : /\bsplash\b/i.test(group.formulaType) ? 3 : /^persistent\b/i.test(group.formulaType) ? 2 : 1
  groups.sort((a, b) => order(a) - order(b) || (order(a) === 1 ? a.formulaType.localeCompare(b.formulaType) : 0))
  const formula = [...groups.map(group => {
    const dice = [...group.dice].sort(([a], [b]) =>
      group.primary && (a === primary.sides || b === primary.sides) ? Number(b === primary.sides) - Number(a === primary.sides) : a - b)
      .map(([sides, count]) => `${count}d${sides}`).join('+')
    return `${dice}${group.bonus ? `${dice && group.bonus > 0 ? '+' : ''}${group.bonus}` : dice ? '' : '0'} ${group.formulaType}${!critical && targetComponents >= 0 && !/\bsplash\b/i.test(group.formulaType) ? ' (Target)' : ''}`
  }), ...unrolled].join(' + ')
  return <span onClick={event => { event.preventDefault(); event.stopPropagation() }}><DamageRoll name={name} toggleResult preserveDamage resultOnButton hideTitle={!!critical} buttonLabel={label} buttonText={`${label} ${formula}`}
    damage={{ label: critical ? 'Crit Damage' : 'Damage', ...rolledComponents[0], minimum: critical && minimum !== undefined ? minimum * 2 : minimum,
      components: rolledComponents.slice(1).map(component => ({ ...component, groupType: rollGroupType(component) })),
      combineComponents: true, unrolled,
      targetComponents: targetComponents >= 0 ? targetComponents : undefined }} /></span>
}

function AttackUpgrades({ attack }: { attack: ReturnType<typeof weaponAttack> }) {
  if (!attack.upgrades.length) return null
  return <div className="gear-runes">{[...attack.upgrades].sort((a, b) => a.name.localeCompare(b.name)).map(upgrade =>
    <EntryDescription key={upgrade.id} name={upgrade.name} entry={upgrade} />)}</div>
}

const weaponCapacity = (entry?: ContentEntry) => {
  const capacity = entry?.traits.map(trait => /^capacity\s*(?:\(\s*(\d+)\s*\)|(\d+))?$/i.exec(trait.trim()))
    .find(Boolean)
  return Number(capacity?.[1] ?? capacity?.[2]) || 0
}

export function GraftDaily({ c, save, name }: Pick<SectionProps, 'c' | 'save'> & { name: string }) {
  const base = dailyGraftBase(name)
  const toxicBlood = name === 'Toxic Blood'
  if (!base && !toxicBlood) return null
  const total = base ? graftDailyUseCount(c, name) : 0
  const key = (use: number) => `Graft ${base ?? name} ${use}`
  const remaining = Array.from({ length: total }, (_, index) => !c.dailyFeatUses?.[key(index + 1)]).filter(Boolean).length
  const spines = base === 'Bristling Spines' ? bristlingSpinesStats(name) : undefined
  return <>
    {toxicBlood && <DamageRoll name="Toxic Blood" showFormula formulaNote="DC 26 Fortitude" toggleResult resultOnButton
      buttonLabel="DC 26 Fortitude;" omitDamageLabel
      damage={{ label: 'Damage', dice: 2, sides: 6, type: 'poison', note: 'DC 26 Fortitude save' }} />}
    {spines && <DamageRoll name="Urticating Burst" actions="Two Actions" toggleResult preserveDamage showFormula resultOnButton omitDamageLabel
      formulaNote={`DC ${spines.dc} Reflex 15-Foot Cone`} buttonLabel={`DC ${spines.dc} Reflex 15-Foot Cone;`}
      damage={{ label: 'Damage', dice: spines.dice, sides: 8, type: 'piercing', note: `15-foot cone; DC ${spines.dc} Reflex` }} />}
    {base && <span className="focus-tracker" role="group" aria-label={`${remaining} of ${total} ${base} uses remaining`}>
      {Array.from({ length: total }, (_, index) => {
        const spent = !!c.dailyFeatUses?.[key(index + 1)]
        const action = `${spent ? 'Restore' : 'Spend'} ${base} use ${index + 1}`
        return <button key={index} type="button" className="focus-point" aria-label={action} title={action} aria-pressed={!spent}
          onClick={() => save({ dailyFeatUses: { ...c.dailyFeatUses, [key(index + 1)]: !spent } })} />
      })}
    </span>}
  </>
}

export function TattooDaily({ c, entries, save, name }: Pick<SectionProps, 'c' | 'entries' | 'save'> & { name: string }) {
  const entry = entries.find(item => item.name === name && item.kind === 'item' && !item.deleted && item.systems.includes('pf2e'))
  const base = tattooDailyBase(entry)
  const total = tattooDailyUseCount(c, entry)
  if (!base || !total) return null
  const key = (use: number) => `Tattoo ${base} ${use}`
  const remaining = Array.from({ length: total }, (_, index) => !c.dailyFeatUses?.[key(index + 1)]).filter(Boolean).length
  return <span className="focus-tracker" role="group" aria-label={`${remaining} of ${total} ${base} uses remaining`}>
    {Array.from({ length: total }, (_, index) => {
      const spent = !!c.dailyFeatUses?.[key(index + 1)]
      const action = `${spent ? 'Restore' : 'Spend'} ${base} use ${index + 1}`
      return <button key={index} type="button" className="focus-point" aria-label={action} title={action} aria-pressed={!spent}
        onClick={() => save({ dailyFeatUses: { ...c.dailyFeatUses, [key(index + 1)]: !spent } })} />
    })}
  </span>
}

export function DermalPlatingToggle({ c, save, context }: Pick<SectionProps, 'c' | 'save'> & { context: string }) {
  if (!hasDermalPlating(c)) return null
  return <label><input type="checkbox" aria-label={`Raise Dermal Plating ${context}`}
    checked={!!c.dermalPlating?.raised && !c.dermalPlating.damaged} disabled={!!c.dermalPlating?.damaged}
    onChange={event => save({ dermalPlating: { ...c.dermalPlating, raised: event.target.checked } })} />
    {' '}Raise Dermal Plating (+1 AC) <ActionIcon actions="Single Action" /></label>
}

export function AugmentationCapacity({ c }: Pick<SectionProps, 'c'>) {
  if (!c.systems.includes('sf2e')) return null
  const limitSources = augmentationLimitSources(c)
  const limitNoteSources = limitSources.map(item => item.source === 'Adapted Augmentations'
    ? { ...item, source: 'Augmented Adaptations' } : item).sort((a, b) => a.source.localeCompare(b.source))
  return <>
    <small aria-label="Augmentation capacity">{augmentationLimitUsed(c)}/{augmentationLimit(c)}</small>
    {limitSources.length > 0 && <span onClick={event => event.stopPropagation()}>
      <SourceNote source="Augmentation slots" showSourceInNote={false}
        note={limitNoteSources.map(item => `+${item.value} ${item.source}`).join('; ')} />
    </span>}
  </>
}

function grantedAugmentations(c: Character) {
  const dermalGrade = DERMAL_GRADES.find(grade => grade.name === (c.dermalPlating?.grade ?? 'Commercial')) ?? DERMAL_GRADES[0]
  const datajack = testSubjectDatajack(c)
  return [
    ...(hasCyborgHeritage(c) ? [{ name: 'Comm Unit', source: 'Cyborg' }] : []),
    ...(datajack ? [{ name: datajack.name, source: 'Test-Subject Ysoki' }] : []),
    ...(activeFeatsNamed(c, 'Rat Retinal HUD').length ? [{ name: 'Autorecognition Lens', source: 'Rat Retinal HUD' }]
      : getSettings().autorecognitionLens ? [{ name: 'Autorecognition Lens', source: '' }] : []),
    ...(activeFeatsNamed(c, 'Thresher Ko-1 Frame').length ? [{ name: `Dermal Plating (${dermalGrade.name})`, source: 'Thresher Ko-1 Frame' }] : []),
    ...(activeFeatsNamed(c, 'Hardpoint').length ? [{ name: 'Hideaway Limb (Tactical)', source: 'Hardpoint' }] : []),
  ]
}

export function augmentationCount(c: Character) {
  return c.systems.includes('sf2e') ? (c.augmentations?.length ?? 0) + grantedAugmentations(c).length
    : getSettings().autorecognitionLens ? 1 : 0
}

export function Augmentations({ c, entries, save, hideHeading = false }: SectionProps & { hideHeading?: boolean }) {
  const [trait, setTrait] = useState('')
  if (!c.systems.includes('sf2e')) {
    if (!getSettings().autorecognitionLens) return null
    return <section className="equipment-group" aria-label="Augmentations">{!hideHeading && <h4>Augmentations</h4>}
      <ul><li><EntryDescription name="Autorecognition Lens" entries={entries}
        entry={entries.find(entry => entry.kind === 'item' && entry.name === 'Autorecognition Lens' && entry.systems.includes('sf2e'))} /></li></ul>
    </section>
  }
  const installed = c.augmentations ?? []
  const augmentationSpells = installed.some(item => ['Presence Intensifier', 'Regenerative Rune Splice'].includes(item.name)
    || /^(?:Cloaking Skin|Charmed Smile)(?: \(|$)/i.test(item.name))
    ? itemSpells(c, entries) : []
  const worn = ownedArmors(c, entries).find(armor => armor.worn)
  const wornEntry = worn && armorEntry(c, entries, worn.name, worn.id)
  const wingsRestricted = !!wornEntry && !['Light', 'Unarmored'].includes(armorCategory(wornEntry) ?? '')
  const dermalGrade = DERMAL_GRADES.find(grade => grade.name === (c.dermalPlating?.grade ?? 'Commercial')) ?? DERMAL_GRADES[0]
  const granted = grantedAugmentations(c)
  const displayed = [
    ...granted.map(item => ({ kind: 'granted' as const, item })),
    ...installed.filter((item, index) => !/^Bone Blade(?:\s*\([^)]*\))?$/i.test(item.name)
      || !installed.slice(0, index).some(other => other.name === item.name && other.entryId === item.entryId && other.slot === item.slot))
      .map(item => ({ kind: 'installed' as const, item })),
  ].sort((a, b) => a.item.name.localeCompare(b.item.name))
  const limit = augmentationLimit(c)
  const standardUsed = augmentationLimitUsed(c)
  const options = entries.filter(entry => entry.kind === 'item' && !entry.deleted && entry.systems.includes('sf2e')
    && String(entry.data.item_category).toLowerCase() === 'augmentations'
    && !/^homebrew:piloting-interface-(?:tactical|advanced)$/.test(entry.id)
    && !/^Speed Suspension \((?:Commercial|Tactical|Advanced)\)$/i.test(entry.name) && isLowestGrade(entries, entry))
    .sort((a, b) => a.name.localeCompare(b.name) || a.level - b.level)
  const apexInstalled = installedApexAugmentations(c)
  const apexActive = activeApexAugmentation(c)
  const installable = options.filter(entry => canInstallAugmentation(c, entry, 'standard', entries))
  const traits = [...new Map(installable.flatMap(entry => entry.traits.map(value => [value.trim().toLowerCase(), value.trim()] as const))
    .filter(([key]) => key)).entries()].sort((a, b) => a[1].localeCompare(b[1]))
  const shownOptions = installable.filter(entry => !trait || entry.traits.some(value => value.trim().toLowerCase() === trait))
  const choices = shownOptions.flatMap(entry => isDragonGland(entry.name)
    ? DRAGON_GLAND_TYPES.map(type => ({ entry, name: `${entry.name} (${type})`, value: `${entry.id}::${type}` }))
    : [{ entry, name: effectivePilotingInterface(entry, c.level).name, value: entry.id }])
  return <section className="equipment-group" aria-label="Augmentations">
    {!hideHeading && <h4>Augmentations <AugmentationCapacity c={c} /></h4>}
    {standardUsed > limit && <small role="status">Installed augmentations exceed your current implant limit.</small>}
    <ul>{displayed.map(({ kind, item }) => {
      if (kind === 'granted') return <li key={`granted:${item.source}:${item.name}`}><EntryDescription name={item.name}
        entry={entries.find(entry => entry.kind === 'item' && entry.name.toLowerCase() === item.name.toLowerCase() && entry.systems.includes('sf2e'))}
        entries={entries} grantSource={item.source}
        descriptionNote={item.source === 'Cyborg' && item.name === 'Comm Unit'
          ? 'Integrated comm unit operated by thought, including calls and photos without speaking or moving. Does not count as an augmentation.' : undefined} />
      </li>
      const entry = entries.find(candidate => candidate.id === item.entryId)
      const dailyUsed = !!c.augmentationDailyUses?.[item.id]
      const timedFamily = timedAugmentationFamily(item.name)
      const tuned = (!timedFamily || getSettings().timedAugmentationsFinelyTuned)
        && activeFeatsNamed(c, 'Finely Tuned').some(feat => feat.choice === item.name
          || !!feat.choice && !!timedFamily && timedAugmentationFamily(feat.choice) === timedFamily)
      const extraUsed = !!c.augmentationExtraDailyUses?.[item.id]
      const baseUses = entry ? augmentationBaseDailyUses(entry, c.level) : 1
      const additionalUsed = c.augmentationAdditionalDailyUses?.[item.id] ?? []
      const itemSpell = augmentationSpells.find(spell => [presenceIntensifierUsageKey(item.id), cloakingSkinUsageKey(item.id),
        charmedSmileUsageKey(item.id), regenerativeRuneSpliceUsageKey(item.id)].includes(spell.usageKey))
      const spellUses = itemSpell && itemSpellUses(c, itemSpell)
      const count = /^Bone Blade(?:\s*\([^)]*\))?$/i.test(item.name)
        ? installed.filter(other => other.name === item.name && other.entryId === item.entryId && other.slot === item.slot).length : 1
      const shriek = isShriekingModulator(item.name)
      const gland = isDragonGland(item.name)
      const acidSplice = isSwarmAcidSplice(item.name)
      const glandType = gland && dragonGlandType(item.name)
      const glandStats = gland && dragonGlandStats(item.name, c.level)
      const acidSpliceStats = acidSplice && swarmAcidSpliceStats(item.name, c.level)
      const quills = isQuillsAugmentation(item.name) ? quillsStats(item.name, c.level) : undefined
      const mawStats = despoilerMawStats(item.name, c.level)
      const shriekGrade = /\((Tactical|Advanced|Superior)\)$/i.exec(item.name)?.[1].toLowerCase()
      const shriekLevel = Math.max(c.level, shriekGrade === 'superior' ? 19 : shriekGrade === 'advanced' ? 15 : shriekGrade === 'tactical' ? 9 : 3)
      const shriekDc = shriekLevel >= 19 ? 41 : shriekLevel >= 15 ? 34 : shriekLevel >= 9 ? 25 : 17
      const gazeGrade = /\((Advanced|Superior)\)$/i.test(item.name)
      const timedAction = shriek ? 'Shriek' : gland ? 'Exhale' : acidSplice ? 'Acid Spew' : 'Decompressing Stare'
      const cooldown = shriek || gland || acidSplice ? '10-minute' : gazeGrade || c.level >= 14 ? '1-minute' : '1-hour'
      const displayedEntry = entry && effectivePilotingInterface(entry, c.level)
      return <li key={item.id}><div className="rune"><EntryDescription name={displayedEntry?.name ?? item.name} entry={displayedEntry} entries={entries} />
        {shriek && <DamageRoll name="Shriek" actions="Two Actions" showFormula toggleResult resultOnButton omitDamageLabel
          damage={{ label: 'Damage', dice: shriekLevel >= 19 ? 8 : shriekLevel >= 15 ? 5 : shriekLevel >= 9 ? 3 : 1,
            sides: 10, type: 'sonic', note: `15-foot cone; DC ${shriekDc} basic Fortitude` }}
          formulaNote={`DC ${shriekDc} basic Fortitude`} />}
        {gland && !glandType && <select aria-label="Dragon Gland damage type" value="" onChange={event => {
          const type = DRAGON_GLAND_TYPES.find(option => option === event.target.value)
          if (type) save({ augmentations: installed.map(existing => existing.id === item.id
            ? { ...existing, name: `${existing.name} (${type})` } : existing) })
        }}><option value="">Choose damage type</option>{DRAGON_GLAND_TYPES.map(type => <option key={type}>{type}</option>)}</select>}
        {glandType && glandStats && <DamageRoll name="Exhale" actions="Single Action" showFormula toggleResult preserveDamage resultOnButton omitDamageLabel
          damage={{ label: 'Damage', dice: glandStats.dice, sides: 6, type: glandType.toLowerCase(),
            note: `15-foot cone; DC ${glandStats.dc} basic Reflex` }}
          formulaNote={`DC ${glandStats.dc} Reflex 15-Foot Cone`} buttonLabel={`DC ${glandStats.dc} Reflex 15-Foot Cone;`} />}
        {acidSpliceStats && <DamageRoll name="Acid Spew" actions="Single Action" showFormula showNote toggleResult preserveDamage resultOnButton omitDamageLabel
          damage={{ label: 'Damage', dice: acidSpliceStats.dice, sides: 8, type: 'acid',
            note: `15-foot cone; you take ${acidSpliceStats.dice} acid damage and become sickened 1` }}
          formulaNote={`DC ${acidSpliceStats.dc} Reflex 15-Foot Cone`} buttonLabel={`DC ${acidSpliceStats.dc} Reflex 15-Foot Cone;`} />}
        {quills && <DamageRoll name="Prickly Defense" actions="Reaction" showFormula toggleResult resultOnButton omitDamageLabel
          damage={{ label: 'Damage', dice: quills.dice, sides: 6, type: 'piercing' }}
          formulaNote="Trigger: melee hit or Grapple" />}
        {quills && <DamageRoll name="Prickly Defense critical bleed" actions="Reaction" showFormula toggleResult resultOnButton omitDamageLabel
          damage={{ label: 'Damage', dice: quills.persistentBleedDice, sides: 6, type: 'persistent bleed' }}
          formulaNote="On a triggering critical hit" />}
        {count > 1 && <span aria-label={`${count} ${item.name}`}> ×{count}</span>}
        {/^\s*Neural Dampener(?:\s*\((?:Commercial|Tactical|Advanced)\))?\s*$/i.test(item.name) && <label>
          <input type="checkbox" aria-label="Raise Mental Defenses" checked={!!item.mentalDefenseActive}
            onChange={event => save({ augmentations: installed.map(existing => existing.id === item.id
              ? { ...existing, mentalDefenseActive: event.target.checked } : existing) })} /> <ActionIcon actions="Single Action" />
        </label>}
        {isQuickChargeHand(item.name) && <> <ActionIcon actions="Free Action" /></>}
        {mawStats && <DamageRoll name="Spew Acid" actions="Two Actions" toggleResult preserveDamage showFormula resultOnButton omitDamageLabel
          damage={{ label: 'Damage', dice: mawStats.dice, sides: 6, type: 'acid',
            note: `DC ${mawStats.dc} basic Reflex` }}
          formulaNote={`DC ${mawStats.dc} basic Reflex`} />}
        {isQuantumMultitoolAppendage(item.name) && <> <ActionIcon actions="Reaction" /></>}
        {timedFamily ? <span className="focus-tracker" role="group" aria-label={`${timedAction} uses`}>
          <button type="button" className="focus-point" aria-pressed={!dailyUsed}
            aria-label={`${dailyUsed ? 'Restore' : 'Spend'} ${timedAction} ${cooldown} use`}
            title={`${dailyUsed ? 'Restore' : 'Spend'} ${timedAction} ${cooldown} use`}
            onClick={() => save({ augmentationDailyUses: { ...c.augmentationDailyUses, [item.id]: !dailyUsed } })} />
          {tuned && <button type="button" className="focus-point" aria-pressed={!extraUsed}
            aria-label={`${extraUsed ? 'Restore' : 'Spend'} ${timedAction} Finely Tuned daily use`}
            title={`${extraUsed ? 'Restore' : 'Spend'} ${timedAction} Finely Tuned daily use`}
            onClick={() => save({ augmentationExtraDailyUses: { ...c.augmentationExtraDailyUses, [item.id]: !extraUsed } })} />}
        </span> : spellUses && itemSpell ? <span className="focus-tracker" role="group"
          aria-label={`${spellUses.remaining} of ${spellUses.limit} uses remaining`}>
          {Array.from({ length: spellUses.limit }, (_, index) => {
            const spent = spellUses.spent.includes(index)
            const action = `${spent ? 'Restore' : 'Spend'} ${item.name} use ${index + 1}`
            return <button key={index} type="button" className="focus-point" aria-label={action} title={action}
              aria-pressed={!spent} onClick={() => save(itemSpellUsesChange(c, itemSpell,
                spent ? spellUses.spent.filter(value => value !== index) : [...spellUses.spent, index]))} />
          })}
        </span> : entry && hasDailyAugmentationActivation(entry) && <span className="focus-tracker" role="group"
          aria-label={`${Number(!dailyUsed) + Array.from({ length: baseUses - 1 }, (_, index) => !additionalUsed.includes(index + 1)).filter(Boolean).length + Number(tuned && !extraUsed)} of ${baseUses + Number(tuned)} uses remaining`}>
          <button type="button" className="focus-point"
            aria-label={`${dailyUsed ? 'Restore' : 'Spend'} ${item.name} use 1`} title={`${dailyUsed ? 'Restore' : 'Spend'} ${item.name} use 1`}
            aria-pressed={!dailyUsed} onClick={() => save({ augmentationDailyUses: {
              ...c.augmentationDailyUses, [item.id]: !dailyUsed,
            } })} />
          {Array.from({ length: baseUses - 1 }, (_, index) => {
            const use = index + 1
            const spent = additionalUsed.includes(use)
            const action = `${spent ? 'Restore' : 'Spend'} ${item.name} use ${use + 1}`
            return <button key={use} type="button" className="focus-point" aria-label={action} title={action}
              aria-pressed={!spent} onClick={() => save({ augmentationAdditionalDailyUses: {
                ...c.augmentationAdditionalDailyUses,
                [item.id]: spent ? additionalUsed.filter(value => value !== use) : [...additionalUsed, use],
              } })} />
          })}
          {tuned && <button type="button" className="focus-point"
            aria-label={`${extraUsed ? 'Restore' : 'Spend'} ${item.name} use ${baseUses + 1}`} title={`${extraUsed ? 'Restore' : 'Spend'} ${item.name} use ${baseUses + 1}`}
            aria-pressed={!extraUsed} onClick={() => save({ augmentationExtraDailyUses: {
              ...c.augmentationExtraDailyUses, [item.id]: !extraUsed,
            } })} />}
        </span>}
        <button type="button" aria-label={`Remove ${item.name} augmentation`} onClick={() => confirmRemoval(`augmentation "${item.name}"`,
          () => {
            const augmentationDailyUses = { ...c.augmentationDailyUses }
            delete augmentationDailyUses[item.id]
            const augmentationExtraDailyUses = { ...c.augmentationExtraDailyUses }
            delete augmentationExtraDailyUses[item.id]
            const augmentationAdditionalDailyUses = { ...c.augmentationAdditionalDailyUses }
            delete augmentationAdditionalDailyUses[item.id]
            const itemSpellUses = { ...c.itemSpellUses }
            delete itemSpellUses[presenceIntensifierUsageKey(item.id)]
            delete itemSpellUses[cloakingSkinUsageKey(item.id)]
            delete itemSpellUses[charmedSmileUsageKey(item.id)]
            delete itemSpellUses[regenerativeRuneSpliceUsageKey(item.id)]
            const augmentations = installed.filter(existing => existing.id !== item.id)
            const blades = installed.filter(existing => /^Bone Blade(?:\s*\([^)]*\))?$/i.test(existing.name))
            const remainingBlade = blades.find(existing => existing.id !== item.id)
            const bladeWeapons = /^Bone Blade(?:\s*\([^)]*\))?$/i.test(item.name) && blades.length === 2 && remainingBlade
              ? c.weapons?.find(weapon => weapon.id === `sf2e:augmentation:bone-blade-twin-${blades.indexOf(remainingBlade) + 1}`)
              : undefined
            const removingBlade = /^Bone Blade(?:\s*\([^)]*\))?$/i.test(item.name)
            save({ augmentations, augmentationDailyUses, augmentationExtraDailyUses, augmentationAdditionalDailyUses, itemSpellUses,
              ...(removingBlade && c.weapons ? { weapons: [...c.weapons.filter(weapon =>
                !/^sf2e:augmentation:bone-blade(?:-twin-[12])?$/.test(weapon.id)),
              ...(bladeWeapons ? [{ ...bladeWeapons, id: 'sf2e:augmentation:bone-blade', name: 'Bone Blade' }] : [])] } : {}),
              ...(hasDermalPlating(c) && !hasDermalPlating({ ...c, augmentations })
                ? { dermalPlating: { ...c.dermalPlating, raised: false } } : {}) })
          })}>×</button></div>
        {/^Ultralight Wings\b/i.test(item.name) && <label>{' '}<input type="checkbox" aria-label={`Deploy ${item.name}`}
          checked={!!item.deployed} disabled={wingsRestricted && !item.deployed}
          onChange={event => save({ augmentations: installed.map(existing => existing.id === item.id
            ? { ...existing, deployed: event.target.checked } : existing) })} /> Deployed</label>}
        {/^Mobility Enhancer\b/.test(item.name) && <label>{' '}Speed{' '}<select aria-label={`${item.name} speed`} value={item.speed ?? ''}
          onChange={event => save({ augmentations: installed.map(existing => existing.id === item.id
            ? { ...existing, speed: MOBILITY_ENHANCER_SPEEDS.find(mode => mode === event.target.value) } : existing) })}>
          <option value="">Automatic</option>
          {MOBILITY_ENHANCER_SPEEDS.map(mode => <option key={mode}>{mode}</option>)}
        </select></label>}
      </li>
    })}</ul>
    {installable.length > 0 && <div className="augmentation-add"><SearchableSelect aria-label="Add augmentation" value="" primaryDetails
      hasActiveFilters={!!trait}
      optionLevel={value => choices.find(choice => choice.value === value)?.entry.level}
      renderDetails={value => {
        const choice = choices.find(option => option.value === value)
        return choice && <span className="picker-spell-name"><EntryDescription name={choice.name} entry={effectivePilotingInterface(choice.entry, c.level)} entries={entries}
          character={c} buttonSuffix={` (level ${choice.entry.level})`} deferDetails /></span>
      }}
      filters={<>
        <label>Trait{' '}<select aria-label="Filter augmentations by trait" value={trait} onChange={event => setTrait(event.target.value)}>
          <option value="">All traits</option>
          {traits.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select></label>
      </>} onChange={event => {
      const choice = choices.find(option => option.value === event.target.value)
      if (!choice) return
      const chosen = choice.entry
      const singleBlade = /^Bone Blade(?:\s*\([^)]*\))?$/i.test(chosen.name)
        && installed.filter(item => /^Bone Blade(?:\s*\([^)]*\))?$/i.test(item.name)).length === 1
        ? c.weapons?.find(weapon => weapon.id === 'sf2e:augmentation:bone-blade') : undefined
      save({ augmentations: [...installed, { id: newId(), entryId: chosen.id, name: choice.name, slot: augmentationExemption(chosen) ?? 'standard' }],
        ...(singleBlade ? { weapons: [...(c.weapons ?? []).filter(weapon => !/^sf2e:augmentation:bone-blade(?:-twin-[12])?$/.test(weapon.id)),
          { ...singleBlade, id: 'sf2e:augmentation:bone-blade-twin-1', name: 'Bone Blade (1)' }] } : {}) })
    }}>
      <option value="">+</option>
      {choices.map(choice => <option value={choice.value} key={choice.value}>{equipmentDisplayName(choice.name)} (level {choice.entry.level})</option>)}
    </SearchableSelect></div>}
    {!!activeFeatsNamed(c, 'Thresher Ko-1 Frame').length && <>
      <label>Dermal plating grade{' '}<select aria-label="Dermal plating grade" value={dermalGrade.name} onChange={event => {
        const grade = DERMAL_GRADES.find(option => option.name === event.target.value && option.level <= c.level)
        if (grade) save({ dermalPlating: { ...c.dermalPlating, grade: grade.name } })
      }}>
        {DERMAL_GRADES.map(grade => <option key={grade.name} value={grade.name} disabled={grade.level > c.level}>
          {grade.name} (Hardness {grade.hardness})
        </option>)}
      </select><SourceNote inlineSource={false} source="Thresher Ko-1 Frame"
        note="Commercial plating is free. Upgrades require paying the difference in price." /></label>
    </>}
    {hasDermalPlating(c) && <label><input type="checkbox" checked={!!c.dermalPlating?.damaged} onChange={event => save({
        dermalPlating: { ...c.dermalPlating, damaged: event.target.checked, ...(event.target.checked ? { raised: false } : {}) },
      })} /> Dermal plating damaged <SourceNote inlineSource={false} source="Dermal plating"
        note="After Shield Block, plating cannot be used for 24 hours while it repairs." /></label>}
    {apexInstalled.length > 1 && <label>Apex attribute increase{' '}<select aria-label="Apex attribute increase" value={apexActive?.id ?? 'none'}
      onChange={event => save({ apexAugmentationId: event.target.value })}>
      {apexInstalled.map(item => <option key={item.id} value={item.id}>{item.name} ({ABILITY_LABEL[APEX_AUGMENTATIONS[item.name].ability]})</option>)}
      <option value="none">None</option>
    </select></label>}
  </section>
}

export function BulkLimits({ c, entries }: Pick<SectionProps, 'c' | 'entries'>) {
  const limits = bulkLimits(c, entries)
  return <div aria-label="Bulk limits">
    <p>Encumbered above <b>{limits.encumbered}</b> Bulk; maximum <b>{limits.maximum}</b> Bulk.
      <SourceNote source="Bulk limits" note={`Strength ${signed(limits.strength)}; size ${limits.size}${
        limits.sizeMultiplier !== 1 ? ` (limits ×${limits.sizeMultiplier})` : ''}${
        limits.bonuses.map(bonus => `; ${bonus.source} ${bonus.encumbered === bonus.maximum
          ? signed(bonus.encumbered) : `(encumbered ${signed(bonus.encumbered)}, maximum ${signed(bonus.maximum)})`}`).join('')
      }. Worn-item bonuses and temporary size changes are not tracked.`} /></p>
  </div>
}

type Filter = { label: string; values: (e: ContentEntry) => string[]; fixed?: string[] }

const text = (v: unknown) => (v === undefined || v === '' ? [] : [String(v)])
const damageTypes = (e: ContentEntry) => {
  const types = `${e.data.damage ?? ''} ${e.data.damage_type ?? ''}`.toLowerCase()
  return [...new Set([...types.matchAll(/\b(bludgeoning|piercing|slashing|acid|cold|electricity|fire|force|mental|poison|spirit|vitality|void|b|p|s)\b/g)]
    .map(match => ({ b: 'bludgeoning', p: 'piercing', s: 'slashing' }[match[1]] ?? match[1])))]
}
const CATEGORY = /^(light|medium|heavy)( armor)?$/i
const FILTERS: Record<'weapon' | 'armor' | 'shield', Filter[]> = {
  weapon: [
    { label: 'Proficiencies', values: (e) => [weaponCategory(e)], fixed: ['Advanced', 'Martial', 'Simple', 'Unarmed'] },
    { label: 'Rarities', values: (e) => text(e.data.rarity) },
    { label: 'Types', values: (e) => [isRanged(e) ? 'Ranged' : 'Melee'] },
    { label: 'Groups', values: (e) => text(e.data.weapon_group) },
    { label: 'Hands', values: (e) => text(e.data.hands) },
    { label: 'Dice', values: (e) => text(/\d+(d\d+)/.exec(String(e.data.damage ?? ''))?.[1]) },
    { label: 'Damage types', values: damageTypes },
    { label: 'Traits', values: (e) => {
      const traits = e.traits.map(trait => /^unarmed$/i.test(trait.trim()) ? 'Unarmed' : trait)
      return weaponCategory(e) === 'Unarmed' && !traits.includes('Unarmed') ? [...traits, 'Unarmed'] : traits
    } },
  ],
  armor: [
    { label: 'Categories', values: (e) => [armorCategory(e)], fixed: ['Heavy', 'Light', 'Medium', 'Unarmored'] },
    { label: 'Rarities', values: (e) => text(e.data.rarity) },
    { label: 'Groups', values: (e) => text(e.data.armor_group) },
    { label: 'Traits', values: (e) => e.traits.filter((t) => !CATEGORY.test(t)) },
  ],
  shield: [
    { label: 'Rarities', values: (e) => text(e.data.rarity) },
    { label: 'Traits', values: (e) => e.traits },
  ],
}
const TABS = ['Standard', 'Specific', 'All'] as const
const GEAR_SEARCH_PAGE = 100
export const isSpecificGear = (e: ContentEntry) => isMagicItem(e)
  || e.source === 'homebrew' && (e.traits.some(trait => /^magical$/i.test(trait))
    || /specific|magic/i.test(String(e.data.item_subcategory ?? '')))
  || e.kind === 'armor' && e.systems.includes('sf2e') && e.level >= 5
const inTab = (e: ContentEntry, tab: (typeof TABS)[number]) =>
  tab === 'All' || (tab === 'Specific' ? isSpecificGear(e) : !isSpecificGear(e))

function GearAccess({ c, entries, entry, save }: SectionProps & { entry: ContentEntry }) {
  const access = gearAccess(c, entries, entry)
  if (!access || access.automatic || access.approved) return null
  return <div className="col gear-access">
    {!access.approved && <small>Access: {access.requirement} (not met)</small>}
    <label><input type="checkbox" aria-label={`GM approved access to ${entry.name}`} checked={access.approved}
      onChange={event => save({ gearAccessOverrides: event.target.checked
        ? [...new Set([...(c.gearAccessOverrides ?? []), entry.id])]
        : c.gearAccessOverrides?.filter(id => id !== entry.id) })} /> Approve access</label>
  </div>
}

function GearTraitFilter({ options, selected, onChange }: {
  options: string[]; selected: string[]; onChange: (selected: string[]) => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [container, setContainer] = useState<HTMLElement>()
  const traits = [...new Set([...options, ...selected])].sort((a, b) => a.localeCompare(b))
    .filter(trait => trait.toLowerCase().includes(query.trim().toLowerCase()))
  const close = () => { setOpen(false); setQuery('') }
  return <>
    <button type="button" aria-label="Traits" aria-haspopup="dialog" aria-expanded={open}
      onClick={event => {
        setContainer(event.currentTarget.closest('dialog[open]') ?? undefined)
        setOpen(true)
      }}>{selected.length ? `Traits (${selected.length})` : 'All Traits'}</button>
    {open && <PickerDialog label="Traits picker" searchLabel="Search traits" query={query}
      onQuery={setQuery} onClose={close} closeLabel="Done" container={container}>
      <ul className="feat-modal-list gear-trait-options">
        {traits.map(trait => <li key={trait}><label>
          <input type="checkbox" checked={selected.includes(trait)} onChange={event => onChange(event.target.checked
            ? [...selected, trait] : selected.filter(value => value !== trait))} /> {trait}
        </label></li>)}
      </ul>
    </PickerDialog>}
  </>
}

export function Search({ c, entries, save, kind, label, onPick }: SectionProps & {
  entries: ContentEntry[]
  kind: 'weapon' | 'armor' | 'shield'
  label: string
  onPick: (e: ContentEntry) => void
}) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [tab, setTab] = useState<(typeof TABS)[number]>('Standard')
  const [picked, setPicked] = useState<Record<string, string[]>>({})
  const [limit, setLimit] = useState(GEAR_SEARCH_PAGE)
  const [sort, setSort] = useState<PickerSortOrder>('name')
  const [system, setSystem] = useState<GearSystem>('both')
  const pickerEntries = useMemo(() => !open ? entries : entries.filter(entry =>
    matchesGearSystem(entry, 'both', c.systems)
    && (kind !== 'weapon' || entry.kind !== 'weapon' || !['Bayonet', 'Reinforced Stock'].includes(entry.name)
      && !isLockedWeapon(c, entry.name, entries))), [c, entries, kind, open])
  const pool = useMemo(() => open ? [...gearPickerEntries(pickerEntries, kind)]
    .filter(entry => kind !== 'weapon' || !isLockedWeapon(c, entry.name, entries, entry.id)).map(entry => {
    const displayName = equipmentDisplayName(entry.kind === 'item' ? gradedItemBase(entry) : specificMagicItemName(entry))
    return {
      entry,
      displayName,
      searchText: `${entry.name.replace(/[\u2018\u2019]/g, "'")} ${displayName}`.toLowerCase(),
      filterValues: FILTERS[kind].map(filter => filter.values(entry)),
    }
  }).sort((a, b) => a.displayName.localeCompare(b.displayName)) : [], [c, entries, kind, open, pickerEntries])
  const tabPool = useMemo(() => pool.filter(({ entry }) => inTab(entry, tab)), [pool, tab])
  const filters = useMemo(() => FILTERS[kind].map((filter, index) => ({
    ...filter,
    options: filter.fixed ?? [...new Set([...tabPool.flatMap(({ filterValues }) => filterValues[index]),
      ...(kind === 'weapon' && filter.label === 'Traits' ? ['Unarmed'] : [])])].sort((a, b) => a.localeCompare(b)),
  })), [kind, tabPool])
  const query = q.trim().replace(/[\u2018\u2019]/g, "'").toLowerCase()
  const matches = useMemo(() => {
    const unique = new Map<string, ContentEntry>()
    const activeFilters = FILTERS[kind].flatMap((filter, index) => {
      const values = picked[filter.label] ?? []
      return values.length ? [{ index, values }] : []
    })
    for (const { entry, searchText, filterValues } of tabPool) {
      if (query && !searchText.includes(query)) continue
      if (!matchesGearSystem(entry, system, c.systems)) continue
      if (activeFilters.some(({ index, values }) => !values.every(value => filterValues[index].includes(value)))) continue
      const key = entry.kind === 'item' ? gradedItemBase(entry) : kind === 'weapon' ? combinationName(entries, entry.name) : entry.name
      if (!unique.has(key)) unique.set(key, entry)
    }
    return sortPickerOptions([...unique.values()], sort,
      entry => equipmentDisplayName(entry.kind === 'item' ? gradedItemBase(entry) : specificMagicItemName(entry)), entry => entry.level)
  }, [entries, kind, picked, query, tabPool, sort, system, c.systems])
  if (!open) return <button type="button" className="gear-add" onClick={() => setOpen(true)}>{label}</button>
  const close = () => { setOpen(false); setQ(''); setPicked({}); setSystem('both'); setLimit(GEAR_SEARCH_PAGE) }
  return (
    <div className="col gear-picker">
      <div className="gear-tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''}
            onClick={() => { setTab(t); setLimit(GEAR_SEARCH_PAGE) }}>{t}</button>
        ))}
      </div>
      <div className="gear-filters">
        <GearSystemFilter value={system} onChange={value => { setSystem(value); setLimit(GEAR_SEARCH_PAGE) }} />
        {filters.filter((f) => f.options.length > 0 || (picked[f.label]?.length ?? 0) > 0).map((f) => (
          kind !== 'shield' && f.label === 'Traits'
            ? <GearTraitFilter key={f.label} options={f.options} selected={picked[f.label] ?? []}
              onChange={values => { setPicked(previous => ({ ...previous, [f.label]: values })); setLimit(GEAR_SEARCH_PAGE) }} />
            : <SearchableSelect key={f.label} aria-label={f.label} value={picked[f.label]?.[0] ?? ''}
              onChange={event => { setPicked({ ...picked, [f.label]: event.target.value ? [event.target.value] : [] }); setLimit(GEAR_SEARCH_PAGE) }}>
              <option value="">All {f.label}</option>
              {f.options.map(option => <option key={option}>{option}</option>)}
            </SearchableSelect>
        ))}
      </div>
      <div className="row">
        <input type="search" aria-label={`Search ${kind}s`} placeholder={`Search ${kind}s`} value={q}
          onChange={(e) => { setQ(e.target.value); setLimit(GEAR_SEARCH_PAGE) }} />
        <PickerSort label={`Sort ${kind}s by`} value={sort} onChange={value => { setSort(value); setLimit(GEAR_SEARCH_PAGE) }} />
        <button type="button" onClick={close}>Cancel</button>
      </div>
      <ul className="gear-results">
        {matches.slice(0, limit).map((m) => {
          const access = gearAccess(c, entries, m)
          const blocked = !!access && !access.automatic && !access.approved
          return (
          <li key={m.id}>
            <span><b><EntryDescription name={m.kind === 'item' ? gradedItemBase(m) : specificMagicItemName(m, kind === 'weapon' ? combinationName(entries, m.name) : m.name)} entry={m}
              className="equipment-name" /></b>{weaponDamage(m) ? ` (${weaponDamage(m)})` : ''}{m.level ? ` (level ${m.level})` : ''}
              {' '}<small>{m.systems.map(system => system === 'sf2e' ? 'SF2E' : 'PF2E').join(' / ')}</small>
            </span>
            <GearAccess c={c} entries={entries} entry={m} save={save} />
            <button type="button" disabled={blocked} title={blocked ? 'Meet Access or obtain GM approval before adding.' : undefined}
              onClick={() => { if (!blocked) { onPick(m); close() } }}>Add</button>
          </li>
          )
        })}
        {matches.length > limit && <li><button type="button" onClick={() => setLimit(value => value + GEAR_SEARCH_PAGE)}>
          Show more ({matches.length - limit} left)
        </button></li>}
        {matches.length === 0 && <li><small>No {kind}s match.</small></li>}
      </ul>
    </div>
  )
}

function GearTag({ name, entry, onRemove, source = 'Granted by Living Weapon', kind = 'rune', dialogContent, slotFree, deferDetails }: {
  name: string; entry?: ContentEntry; onRemove?: () => void; source?: string; kind?: 'rune' | 'material' | 'upgrade'; dialogContent?: ReactNode; slotFree?: boolean
  deferDetails?: boolean
}) {
  return (
    <div className="rune" title={onRemove ? undefined : source}>
      <EntryDescription name={name} entry={entry} buttonSuffix={slotFree ? ' *' : undefined} dialogContent={dialogContent} deferDetails={deferDetails} />
      {onRemove && <button type="button" aria-label={`Remove ${name} ${kind}`} onClick={() => confirmRemoval(`"${name}" ${kind}`, onRemove)}>×</button>}
    </div>
  )
}

export function WeaponUpgrades({ entries, weapon, upgrades, limit, onChange, effectiveUpgrades, raptorialEdgeUpgrade, crystals }: {
  entries: ContentEntry[]; weapon: ContentEntry; upgrades: string[]; limit: number | undefined; onChange: (ids: string[]) => void
  effectiveUpgrades?: ContentEntry[]; crystals?: boolean
  raptorialEdgeUpgrade?: { checked: boolean; disabled: boolean; onChange: (checked: boolean) => void }
}) {
  const subcategory = crystals ? 'Orbital Crystal' : 'Weapon Upgrades'
  const catalog = entries.filter(entry => entry.kind === 'item' && !entry.deleted && entry.systems.includes('sf2e')
    && entry.data.item_subcategory === subcategory
    && !(crystals && !/\)$/.test(entry.name) && entries.some(other => other.name.startsWith(`${entry.name} (`) && other.data.item_subcategory === subcategory)))
  const installed = upgrades.map(id => catalog.find(entry => entry.id === id))
  const sameUpgrade = (a: ContentEntry, b: ContentEntry) => a.id === b.id || !!a.data.url && a.data.url === b.data.url
    || a.name.replace(/\s*\([^)]*\)$/, '') === b.name.replace(/\s*\([^)]*\)$/, '')
  const granted = effectiveUpgrades?.filter(item => !installed.some(saved => saved && sameUpgrade(item, saved))) ?? []
  const displayed: Array<{ key: string; name: string; entry?: ContentEntry; index?: number; raptorialEdge?: boolean }> = [
    ...upgrades.map((id, index) => {
      const saved = installed[index]
      const entry = effectiveUpgrades?.find(item => saved && sameUpgrade(item, saved)) ?? saved
      return { key: `${id}:${index}`, name: entry?.name ?? id, entry, index }
    }),
    ...granted.map(entry => ({ key: `granted:${entry.id}`, name: entry.name, entry, index: undefined })),
    ...(raptorialEdgeUpgrade ? [{ key: 'improved-raptorial-edge', name: 'Raptorial Edge (Upgraded)', raptorialEdge: true }] : []),
  ].sort((a, b) => a.name.localeCompare(b.name))
  const usage = (entry: ContentEntry) => String(entry.data.usage ?? '').toLowerCase().replace(/\s+/g, ' ')
  const traits = weapon.traits.map(trait => trait.toLowerCase())
  const options = catalog.filter(entry => {
    const text = usage(entry)
    if (installed.some(item => item && sameUpgrade(item, entry)) || granted.some(item => sameUpgrade(item, entry))) return false
    const part = /\((sight|grip)\)/.exec(text)?.[1]
    if (part && installed.some(item => item && usage(item).includes(`(${part})`))) return false
    if (/without a silencer/.test(text) && installed.some(item => item?.name.toLowerCase().startsWith('silencer'))) return false
    if (/without a loudener/.test(text) && installed.some(item => item?.name.toLowerCase().startsWith('loudener'))) return false
    if (/\branged\b/.test(text) && !isRanged(weapon)) return false
    if (['homebrew:grappling-module', 'homebrew:shoving-module'].includes(entry.id) && !supportsMeleeWeaponUpgrade(weapon)) return false
    if (/\bthrown\b/.test(text) && !traits.some(trait => trait.startsWith('thrown'))) return false
    if (/\barea weapon\b/.test(text) && !traits.some(trait => trait.startsWith('area'))) return false
    if (/kickback trait/.test(text) && !traits.some(trait => trait.startsWith('kickback'))) return false
    if (/one-handed/.test(text) && Number(weapon.data.hands) !== 1) return false
    if (/two-handed/.test(text) && !/grenade launcher or/.test(text) && Number(weapon.data.hands) !== 2) return false
    const damage = `${weapon.data.damage ?? ''} ${weapon.data.damage_type ?? ''}`.toLowerCase()
    if (/deals cold damage/.test(text) && !/\b(cold|c)\b/.test(damage)) return false
    if (/deals acid or fire damage/.test(text) && !/\b(acid|fire|a|f)\b/.test(damage)) return false
    if (/deals acid, cold, fire, or void damage/.test(text) && !/\b(acid|cold|fire|void|a|c|f|v)\b/.test(damage)) return false
    const ammo = String(weapon.data.weapon_ammunition ?? '').toLowerCase()
    if (/uses a battery/.test(text) && !/batter|charge/.test(ammo)) return false
    if (/uses projectiles/.test(text) && (!ammo || /batter|charge/.test(ammo))) return false
    if (/grenade launcher or/.test(text) && !/grenade launcher/i.test(weapon.name)) return false
    return true
  }).sort((a, b) => a.name.localeCompare(b.name) || a.level - b.level)
  return <div className="gear-runes">
    {displayed.map(({ key, name, entry, index, raptorialEdge }) => raptorialEdge && raptorialEdgeUpgrade
      ? <span className="rune" key={key}><label><input type="checkbox" aria-label="Improved Raptorial Edge upgrade"
        checked={raptorialEdgeUpgrade.checked} disabled={raptorialEdgeUpgrade.disabled}
        onChange={event => raptorialEdgeUpgrade.onChange(event.target.checked)} /></label>
        <GearTag name={name} kind="upgrade" source="Automatic weapon upgrade" /></span>
      : <GearTag key={key} name={name} entry={entry}
        kind="upgrade" source="Automatic weapon upgrade"
        onRemove={index === undefined ? undefined : () => onChange(upgrades.filter((_, i) => i !== index))} />)}
    {installed.some(item => !item) && <small role="status">Saved upgrade unavailable. Sync official content to restore its effects.</small>}
    {limit === undefined && <small role="status">Weapon upgrade slots unavailable. Sync official content.</small>}
    {limit !== undefined && upgrades.length + granted.length > limit && <small role="status">Installed upgrades exceed available slots.</small>}
    {limit !== undefined && upgrades.length + granted.length < limit && options.length > 0 && <SearchableSelect aria-label={crystals ? 'Add orbital crystal' : 'Add weapon upgrade'} value=""
      searchText={value => options.find(entry => entry.id === value)?.description ?? ''}
      optionLevel={value => options.find(entry => entry.id === value)?.level} onChange={event => {
      if (options.some(entry => entry.id === event.target.value)) onChange([...upgrades, event.target.value])
    }}>
      <option value="">+</option>
      {options.map(entry => <option key={entry.id} value={entry.id}>{entry.name} (Level {entry.level})</option>)}
    </SearchableSelect>}
  </div>
}

export function ArmorUpgrades({ entries, upgrades, limit, worn, activeJetpack, energyShieldingTypes, energizedSpikesEnergy,
  onToggleJetpack, onEnergizedSpikesEnergyChange, onChange,
  automaticUpgrades = [], armorName = 'armor', slotLabel = 'armor upgrade', blockedUpgrades = [] }: {
  entries: ContentEntry[]; upgrades: string[]; limit: number; worn: boolean; activeJetpack?: string
  energyShieldingTypes?: OwnedArmor['energyShieldingTypes']
  energizedSpikesEnergy?: EnergizedSpikesEnergy
  onToggleJetpack: (id: string) => void; onChange: (ids: string[]) => void
  onEnergizedSpikesEnergyChange?: (energy: EnergizedSpikesEnergy | undefined) => void
  automaticUpgrades?: ContentEntry[]; armorName?: string; slotLabel?: string; blockedUpgrades?: ContentEntry[]
}) {
  const catalog = entries.filter(entry => entry.kind === 'item' && !entry.deleted && entry.systems.includes('sf2e')
    && entry.data.item_subcategory === 'Armor Upgrades')
  const installed = upgrades.map(id => armorUpgradeEntry(catalog, id))
  const sameUpgrade = (a: ContentEntry, b: ContentEntry) =>
    a.name.replace(/\s*\([^)]*\)$/, '') === b.name.replace(/\s*\([^)]*\)$/, '')
  const automaticFor = (entry?: ContentEntry) => automaticUpgrades.find(automatic => !!entry
    && !isEnergyShieldingUpgrade(automatic) && sameUpgrade(automatic, entry))
  const automaticName = (entry: ContentEntry) => {
    const type = ENERGY_SHIELDING_TYPES.find(candidate => candidate === entry.data.automatic_energy_type)
    return type ? `${entry.name} (${type[0].toUpperCase()}${type.slice(1)})` : entry.name
  }
  const isDriftDriveRelay = (entry?: ContentEntry) =>
    /^Drift Drive Relay(?:\s*\([^)]*\))?$/i.test(entry?.name ?? '')
  const energizedSpikesControl = (entry?: ContentEntry) => {
    if (!entry || entry.name.replace(/\s*\([^)]*\)$/, '') !== 'Energized Spikes') return null
    return <label>Damage type{' '}<select aria-label="Energized Spikes damage type" value={energizedSpikesEnergy ?? ''}
      onChange={event => onEnergizedSpikesEnergyChange?.(ENERGIZED_SPIKES_ENERGIES.find(type => type === event.target.value))}>
      <option value="">Piercing (uncharged)</option>
      {ENERGIZED_SPIKES_ENERGIES.map(type =>
        <option key={type} value={type}>{type[0].toUpperCase()}{type.slice(1)}</option>)}
    </select></label>
  }
  const energizedSpikesRoll = (entry?: ContentEntry) => {
    if (!entry || entry.name.replace(/\s*\([^)]*\)$/, '') !== 'Energized Spikes') return null
    const dice = entry.name.includes('(Advanced)') ? 8 : entry.name.includes('(Tactical)') ? 5 : 2
    return <DamageRoll name="Energized Spikes" actions="Free Action" toggleResult preserveDamage
      damage={{ label: 'Damage', dice, sides: 4, type: energizedSpikesEnergy ?? 'piercing' }}
      onRoll={() => onEnergizedSpikesEnergyChange?.(undefined)} />
  }
  const kineticGeneratorRoll = (entry: ContentEntry | undefined, disabled: boolean) => {
    const grade = /^Kinetic Generator(?: \((Commercial|Tactical|Advanced|Superior|Elite)\))?$/i.exec(entry?.name ?? '')?.[1]?.toLowerCase()
      ?? (/^Kinetic Generator$/i.test(entry?.name ?? '') ? 'commercial' : undefined)
    const stats = Object.entries({ commercial: [2, 17], tactical: [4, 23], advanced: [6, 28],
      superior: [10, 34], elite: [14, 41] } as const).find(([name]) => name === grade)?.[1]
    if (!stats) return null
    return <DamageRoll name="Short Circuit" actions="Reaction" disabled={disabled} toggleResult preserveDamage showNote
      damage={{ label: 'Damage', dice: stats[0], sides: 6, type: 'electricity',
        note: `DC ${stats[1]} basic Reflex; requires an attached battery with at least 10 charges and consumes all its charges` }} />
  }
  const options = catalog.filter(entry => !isEnergyShieldingUpgrade(entry) && isLowestGrade(entries, entry) && !installed.some(item => item?.id === entry.id)
    && !(isDriftDriveRelay(entry) && installed.some(isDriftDriveRelay))
    && !blockedUpgrades.some(blocked => sameUpgrade(blocked, entry))
    && !automaticUpgrades.some(automatic => sameUpgrade(automatic, entry)
      && !(isEnergyShieldingUpgrade(automatic) && isEnergyShieldingUpgrade(entry))))
    .sort((a, b) => a.name.localeCompare(b.name) || a.level - b.level)
  const automaticOnly = automaticUpgrades.filter(automatic => isEnergyShieldingUpgrade(automatic)
    || !installed.some(item => item && sameUpgrade(automatic, item)))
  const displayUpgrades = [
    ...upgrades.map((id, index) => {
      const entry = installed[index]
      const automatic = automaticFor(entry)
      return { kind: 'installed' as const, id, index, entry, automatic,
        name: automatic ? automaticName(automatic) : entry
          ? automaticName({ ...entry, data: { ...entry.data, automatic_energy_type: entry.data.automatic_energy_type ?? energyShieldingTypes?.[id] } })
          : id }
    }),
    ...automaticOnly.map(entry => ({ kind: 'automatic' as const, entry, name: automaticName(entry) })),
  ].sort((a, b) => a.name.localeCompare(b.name))
  const usedEnergyTypes = new Set<EnergyShieldingType>()
  automaticUpgrades.forEach(entry => {
    const type = ENERGY_SHIELDING_TYPES.find(candidate => candidate === entry.data.automatic_energy_type)
    if (isEnergyShieldingUpgrade(entry) && type) usedEnergyTypes.add(type)
  })
  upgrades.forEach((id, index) => {
    const type = ENERGY_SHIELDING_TYPES.find(candidate =>
      candidate === (installed[index]?.data.automatic_energy_type ?? energyShieldingTypes?.[id]))
    if (installed[index] && isEnergyShieldingUpgrade(installed[index]) && type) usedEnergyTypes.add(type)
  })
  const shieldingOptions = catalog.filter(isEnergyShieldingUpgrade).flatMap(entry =>
    ENERGY_SHIELDING_TYPES.filter(type => !usedEnergyTypes.has(type)).map(type => ({
      id: energyShieldingVariantId(entry.id, type), name: `${entry.name} (${type[0].toUpperCase()}${type.slice(1)})`, level: entry.level,
    })))
  const allOptions = [...options, ...shieldingOptions].sort((a, b) => a.name.localeCompare(b.name) || a.level - b.level)
  return <div className="gear-runes">
    {displayUpgrades.map(item => {
      if (item.kind === 'automatic') return <span className="rune" key={`automatic:${item.entry.id}:${item.entry.data.automatic_energy_type ?? ''}`}>
        <GearTag name={`${automaticName(item.entry)}${automaticArmorUpgradeUsesSlot(armorName, item.entry) ? '' : ' *'}`}
          entry={item.entry} kind="upgrade" source={`Built into ${armorName}`} dialogContent={energizedSpikesControl(item.entry)} />
        {jetpackSpeed(item.entry) > 0 && <button type="button" className={`spell-action-button${activeJetpack === AUTOMATIC_JETPACK_ID && worn ? ' on' : ''}`}
          aria-label={`${activeJetpack === AUTOMATIC_JETPACK_ID && worn ? 'Dismiss' : 'Activate'} ${item.entry.name}`}
          aria-pressed={activeJetpack === AUTOMATIC_JETPACK_ID && worn} disabled={!worn}
          title={`${activeJetpack === AUTOMATIC_JETPACK_ID && worn ? 'Dismiss' : 'Activate'} jetpack (1 minute; cannot lift while encumbered${jetpackSpeed(item.entry) === 20 ? '; off-guard while hovering' : ''})`}
          onClick={() => onToggleJetpack(AUTOMATIC_JETPACK_ID)}><ActionIcon actions="Single Action" /></button>}
        {energizedSpikesRoll(item.entry)}
        {kineticGeneratorRoll(item.entry, !worn)}
      </span>
      const { id, index, entry, automatic } = item
      return <span className="rune" key={`${id}:${index}`}>
        <GearTag name={item.name} entry={automatic ?? entry} kind="upgrade" dialogContent={energizedSpikesControl(automatic ?? entry)}
          onRemove={() => onChange(upgrades.filter((_, i) => i !== index))} />
      {energizedSpikesRoll(automatic ?? entry)}
      {kineticGeneratorRoll(automatic ?? entry, !worn || !automatic && index >= limit)}
      {jetpackSpeed(automatic ?? entry) > 0 && <button type="button" className={`spell-action-button${activeJetpack === id && worn ? ' on' : ''}`}
        aria-label={`${activeJetpack === id && worn ? 'Dismiss' : 'Activate'} ${automatic?.name ?? entry?.name}`}
        aria-pressed={activeJetpack === id && worn} disabled={!worn || index >= limit}
        title={`${activeJetpack === id && worn ? 'Dismiss' : 'Activate'} jetpack (1 minute; cannot lift while encumbered${jetpackSpeed(automatic ?? entry) === 20 ? '; off-guard while hovering' : ''})`}
        onClick={() => onToggleJetpack(id)}><ActionIcon actions="Single Action" /></button>}
    </span>
    })}
    {installed.some(item => !item) && <small role="status">Saved armor upgrade unavailable. Sync official content to restore its effects.</small>}
    {upgrades.length > limit && <small role="status">Installed upgrades exceed available slots.</small>}
    {upgrades.length < limit && allOptions.length > 0 && <SearchableSelect aria-label={`Add ${slotLabel}`} value=""
      searchText={value => armorUpgradeEntry(entries, value)?.description ?? ''}
      optionLevel={value => allOptions.find(entry => entry.id === value)?.level} onChange={event => {
      if (allOptions.some(entry => entry.id === event.target.value)) onChange([...upgrades, event.target.value])
    }}>
      <option value="">Add {slotLabel}...</option>
      {allOptions.map(entry => <option key={entry.id} value={entry.id}>{entry.name} (Level {entry.level})</option>)}
    </SearchableSelect>}
  </div>
}

const gearItemIndex = new WeakMap<ContentEntry[], {
  names: Map<string, ContentEntry>; materials: Map<string, ContentEntry>
}>()
function gearItemEntries(entries: ContentEntry[]) {
  let index = gearItemIndex.get(entries)
  if (!index) {
    index = { names: new Map(), materials: new Map() }
    for (const entry of entries) {
      if (entry.kind !== 'item' || entry.deleted) continue
      if (!index.names.has(entry.name)) index.names.set(entry.name, entry)
      if (entry.data.item_category === 'Materials' && !index.materials.has(entry.name)) index.materials.set(entry.name, entry)
    }
    gearItemIndex.set(entries, index)
  }
  return index
}

function Material({ name, entries, equipment, onRemove, source }: {
  name: string; entries: ContentEntry[]; equipment: 'Weapon' | 'Armor'; onRemove?: () => void; source?: string
}) {
  const base = name.replace(/\s*\([^)]+\)$/, '').replace('Grisantian Hide', 'Grisantian Pelt')
    .replace(/^Cold Siccatite$/, 'Siccatite').replace(/^Dawnsilver$/, 'Silver')
  const grade = /\([^)]+\)$/.exec(name)?.[0]
  const items = gearItemEntries(entries)
  const entry = (grade ? items.names.get(`${base} ${equipment} ${grade}`) : undefined)
    ?? items.names.get(`${base} ${equipment}`)
    ?? items.materials.get(base)
  return <GearTag name={name} entry={entry} onRemove={onRemove} source={source} kind="material" />
}

const propertyRuneIndex = new WeakMap<ContentEntry[], Map<string, ContentEntry>>()
function propertyRuneEntries(entries: ContentEntry[]) {
  let index = propertyRuneIndex.get(entries)
  if (!index) {
    index = new Map()
    for (const entry of entries) {
      if (entry.kind !== 'item' || !/(?:Property Runes|Clan Dagger Filigrees)$/.test(String(entry.data.item_subcategory))) continue
      const key = runeName(entry.name)
      if (!index.has(key)) index.set(key, entry)
    }
    propertyRuneIndex.set(entries, index)
  }
  return index
}

function Runes({ runes, options, entries, limit, freeRunes = [], onChange, source, kind = 'Weapon', level, armament, deferDetails }: {
  kind?: 'Armor' | 'Weapon'
  level?: number
  runes: string[]
  options: { name: string; level?: number }[]
  entries: ContentEntry[]
  limit: number
  freeRunes?: { name: string; source: string; slotFree?: boolean; onRemove?: () => void }[]
  onChange?: (r: string[]) => void
  source?: string
  armament?: { options: string[]; onSelect: (rune: string) => void }
  deferDetails?: boolean
}) {
  const shownName = (rune: string) => (level === undefined ? rune : upgradeRune(entries, kind, rune, level))
    .replace(/\bself-sealing\b/gi, 'Self-Sealing')
  const sortedRunes = [
    ...runes.map(rune => ({ name: shownName(rune), savedName: rune, source, slotFree: undefined, onRemove: undefined as (() => void) | undefined })),
    ...freeRunes.filter((rune, index) => !runes.some(saved => runeBaseName(saved) === runeBaseName(rune.name))
      && freeRunes.findIndex(other => runeBaseName(other.name) === runeBaseName(rune.name)) === index)
      .map(rune => ({ ...rune, savedName: undefined })),
  ].sort((a, b) => a.name.localeCompare(b.name))
  let choices: typeof options = []
  if (onChange && runes.length < limit) {
    choices = lowestRuneGrades(entries, kind, options)
    if (runes.length) {
      const families = new Set(runes.map(runeBaseName))
      choices = choices.filter(option => !families.has(runeBaseName(option.name)))
    }
  }
  const hasFamily = (name: string) => runes.some(rune => runeBaseName(rune) === runeBaseName(name))
  const entryFor = (name: string) => propertyRuneEntries(entries).get(runeName(name).split(':')[0])
  return (
    <div className="gear-runes">
      {sortedRunes.map(rune => <GearTag key={`${rune.savedName === undefined ? 'granted' : 'saved'}:${rune.savedName ?? rune.name}`}
        name={rune.name} entry={entryFor(rune.name)} source={rune.source} slotFree={rune.slotFree} deferDetails={deferDetails}
        onRemove={rune.savedName === undefined ? rune.onRemove : onChange ? () => onChange(runes.filter(name => name !== rune.savedName)) : undefined} />)}
      {armament && armament.options.length > 0 && <SearchableSelect aria-label="Add blessed armament rune" value=""
        searchText={value => entryFor(value)?.description ?? ''} optionLevel={value => entryFor(value)?.level} onChange={e => {
          if (armament.options.includes(e.target.value)) armament.onSelect(e.target.value)
        }}>
        <option value="">+</option>
        {armament.options.map(name => <option key={name} value={name}>{name}</option>)}
      </SearchableSelect>}
      {onChange && runes.length < limit && choices.length > 0 && (
        <SearchableSelect aria-label="Add property rune" value="" searchText={value => entryFor(value)?.description ?? ''} optionLevel={value => choices.find(option => option.name === value)?.level} onChange={(e) => {
          if (choices.some((option) => option.name === e.target.value) && !hasFamily(e.target.value)) {
            onChange([...runes, e.target.value].sort((a, b) => a.localeCompare(b)))
          }
        }}>
          <option value="">+</option>
          {choices.map((o) => (
            <option key={o.name} value={o.name}>{o.name}{o.level !== undefined ? ` (Level ${o.level})` : ''}</option>
          ))}
        </SearchableSelect>
      )}
    </div>
  )
}

function handwrapRuneChange(c: Character, handwraps: NonNullable<Character['handwraps']>, runes: string[]) {
  const saved = { ...(c.handwraps ?? { potency: handwraps.potency, striking: handwraps.striking, runes: [] }) }
  delete saved.material
  return { handwraps: { ...saved, runes } }
}

function handwrapBlessedOptions(c: Character, entries: ContentEntry[], runes: string[]) {
  return blessedArmamentRuneOptions(c, entries).filter(rune => !['Returning', 'Shifting'].includes(rune)
    && !runes.some(existing => runeBaseName(existing) === runeBaseName(rune)))
}

function ShieldRune({ rune, granted, grantedSource = 'Blessed Shield', locked, allowAdd = true, entries, onChange }: {
  rune: OwnedShield['reinforcingRune']; granted?: OwnedShield['reinforcingRune']; grantedSource?: string; locked?: boolean; allowAdd?: boolean; entries: ContentEntry[]; onChange: (rune: OwnedShield['reinforcingRune']) => void
}) {
  const automatic = granted && (!rune || SHIELD_RUNES[granted].level > SHIELD_RUNES[rune].level)
    ? <div className="gear-runes"><span>{grantedSource}</span>
      <GearTag name={`Reinforcing Rune (${granted})`} source={`Granted by ${grantedSource}`}
        entry={entries.find(entry => entry.kind === 'item' && entry.name === `Reinforcing Rune (${granted})`)} />
    </div> : null
  if (rune) {
    const name = `Reinforcing Rune (${rune})`
    return <>{automatic}<div className="gear-runes"><span>Shield rune</span>
      <GearTag name={name} entry={entries.find(entry => entry.kind === 'item' && entry.name === name)}
        source="Protected by Blessed Shield" onRemove={locked ? undefined : () => onChange(undefined)} />
    </div></>
  }
  if (!allowAdd) return automatic
  return <>{automatic}<label>{granted ? 'Installed shield rune' : 'Shield rune'}{' '}<SearchableSelect aria-label="Add shield rune" value=""
    optionLevel={value => Object.entries(SHIELD_RUNES).find(([name]) => name === value)?.[1].level} onChange={event => {
    const choice = (['Minor', 'Lesser', 'Moderate', 'Greater', 'Major', 'Supreme'] as const).find(name => name === event.target.value)
    if (choice) onChange(choice)
  }}>
    <option value="">Add reinforcing rune...</option>
    {Object.entries(SHIELD_RUNES).sort(([a], [b]) => a.localeCompare(b)).map(([name, data]) => <option key={name} value={name}>{name} (Level {data.level})</option>)}
  </SearchableSelect></label></>
}

function Level({ label, value, options, format, onChange, disabled, minimum = 0 }: {
  label: string
  value: number
  options: number[]
  format: (n: number) => string
  onChange: (n: number) => void
  disabled?: boolean
  minimum?: number
}) {
  if (disabled || !options.some(option => option >= minimum && option !== value)) {
    return <span>{label} <b>{format(value)}</b></span>
  }
  return (
    <label>{label}{' '}
      <select value={value} disabled={disabled} onChange={(e) => {
        const next = +e.target.value
        if (!disabled && options.includes(next) && next >= minimum) onChange(next)
      }}>
        {options.map((o) => <option key={o} value={o} disabled={o < minimum}>{format(o)}</option>)}
      </select>
    </label>
  )
}

export function HandwrapsGear({ c, entries, save }: SectionProps) {
  const handwraps = effectiveHandwraps(c, entries)
  const savedHandwraps = c.handwraps ?? (handwraps ? {
    potency: handwraps.potency, striking: handwraps.striking, runes: [],
    ...(handwraps.kind === 'hardlight' ? { kind: 'hardlight' as const, grade: handwraps.grade } : {}),
  } : undefined)
  const updateHandwraps = (patch: Partial<NonNullable<Character['handwraps']>>) => {
    if (!savedHandwraps) return
    const stored = { ...savedHandwraps }
    delete stored.material
    save({ handwraps: { ...stored, ...patch } })
  }
  const automaticKind = classHandwrapKind(c, entries)
  const granted = automaticKind && (handwraps?.kind === 'hardlight' ? 'hardlight' : 'mighty') === automaticKind
  const automatic = automaticWeaponFundamentals(c.level)
  const minimumGrade = automaticHardlightGrade(c.level)
  const item = handwraps?.kind === 'hardlight' ? HARDLIGHT_HANDWRAPS : HANDWRAPS
  const blessedWeapon = handwraps && ownedWeapons(c, entries).find(weapon => isBlessedArmament(c, entries, weapon)
    && weaponCategory(weaponEntry(entries, weapon.name, weapon.id)) === 'Unarmed')
  const blessed = blessedWeapon && handwraps ? blessedArmamentRune(c, entries, { ...blessedWeapon, runes: handwraps.runes }) : undefined
  const limit = handwraps?.kind === 'hardlight' ? HARDLIGHT_GRADES[handwraps.grade ?? 'Commercial'].upgrades
    : maxPropertyRunes(handwraps?.potency ?? 0, handwraps?.material)
  return (
    <div className="col gear-list">
      {handwraps ? <details className="gear-card" aria-label={item.name}>
        <summary><strong><EntryDescription name={item.name} buttonSuffix={investedHandwraps(c, entries) ? ' (Invested)' : undefined}
          entry={entries.find(entry => entry.kind === 'item' && entry.name === item.name) ?? item} className="equipment-name" /></strong></summary>
        {handwraps.kind === 'hardlight' ? <>
          {!!handwraps.runes.length && <small role="status">Saved runes are inactive on hardlight handwraps.</small>}
          <WeaponUpgrades entries={entries} weapon={{ ...HARDLIGHT_HANDWRAPS, kind: 'weapon',
            data: { ...HARDLIGHT_HANDWRAPS.data, weapon_type: 'Melee', weapon_group: 'Brawling', bulk: 0.1 } }}
            upgrades={handwraps.upgrades ?? []} limit={limit} effectiveUpgrades={installedHardlightUpgrades(c, entries)}
            onChange={upgrades => updateHandwraps({ upgrades })} />
        </> : <Runes level={c.level} runes={handwraps.runes} entries={entries}
          options={handwrapRuneOptions(c, entries).filter(rune => !blessed || runeBaseName(rune.name) !== runeBaseName(blessed))} limit={limit}
          freeRunes={blessed ? [{ name: blessed, source: 'Granted by Blessed Armament', slotFree: true,
            onRemove: () => save({ blessedArmament: { weaponId: HANDWRAPS.id, rune: '' } }) }] : []}
          armament={blessedWeapon && !blessed ? { options: handwrapBlessedOptions(c, entries, handwraps.runes),
            onSelect: rune => save({ blessedArmament: { weaponId: HANDWRAPS.id, rune } }) } : undefined}
          onChange={(runes) => updateHandwraps({ runes })} />}
        {!granted && <button type="button" className="spell-remove" aria-label={`Remove ${item.name}`}
          onClick={() => confirmRemoval(`"${item.name}"`, () => save({ handwraps: undefined }))}>×</button>}
      </details> : <div className="row">
        <button type="button" className="gear-add" onClick={() => save({ handwraps: { ...automatic, runes: [] } })}>
        Add {HANDWRAPS.name}
        </button>
        {c.systems.includes('sf2e') && <button type="button" className="gear-add"
          onClick={() => save({ handwraps: { kind: 'hardlight', grade: minimumGrade, ...automatic, runes: [] } })}>
          Add {HARDLIGHT_HANDWRAPS.name}
        </button>}
      </div>}
    </div>
  )
}

export function PoisonWeaponCheckbox({ c, save, label = 'Poison Weapon active' }: Pick<SectionProps, 'c' | 'save'> & { label?: string }) {
  return <input type="checkbox" aria-label={label} checked={!!c.poisonWeaponActive}
    onChange={event => save({ poisonWeaponActive: event.target.checked })} />
}

export function SimplePoisons({ c, save }: SectionProps) {
  if (!activeFeatsNamed(c, 'Poison Weapon').length) return null
  return <div className="row">
    <label><PoisonWeaponCheckbox c={c} save={save} /> <strong>Poison Weapon</strong></label>
  </div>
}

export function Gadgets({ c, entries, save }: SectionProps) {
  const limits = gadgetLimits(c, entries)
  if (!limits) return null
  const prepared = preparedGadgets(c, entries)
  const used = c.gadgetUsed ?? []
  if (!prepared.length) return null
  const entryOf = (name: string) => entries.filter(entry => !entry.deleted && isGadget(entry) && entry.level <= c.level && entry.systems.some(system => c.systems.includes(system))
    && formulaKey(gadgetBaseName(entry.name)) === formulaKey(name)).sort((a, b) => b.level - a.level)[0]
  return <div className="col">
    <h4>Gadgets</h4>
    {prepared.map((name, index) => {
      const entry = entryOf(name)
      return <div className="row" key={index}>
        <EntryDescription name={name} entry={entry} entries={entries} character={c} deferDetails
          buttonSuffix={entry ? ` (Level ${entry.level})` : undefined} className="spell-action-button" />
        <label><input type="checkbox" aria-label={`Prepared gadget ${index + 1} used`} checked={!!used[index]}
          onChange={event => {
            const next = [...used]
            next[index] = event.target.checked
            save({ gadgetUsed: next })
          }} /> Used</label>
      </div>
    })}
  </div>
}

export function GrenadeSpecialist({ c, entries, save }: SectionProps) {
  const limits = grenadeLimits(c, entries)
  if (!limits) return null
  const known = new Set(knownFormulas(c, entries).map(formula => formulaKey(gadgetBaseName(formula.name))))
  const best = new Map<string, ContentEntry>()
  for (const entry of entries.filter(entry => isGrenade(entry) && entry.systems.some(system => c.systems.includes(system))
    && entry.level <= c.level && known.has(formulaKey(gadgetBaseName(entry.name))))) {
    const base = formulaKey(gadgetBaseName(entry.name))
    const current = best.get(base)
    if (!current || entry.level > current.level) best.set(base, entry)
  }
  const candidates = [...best.values()].map(entry => ({ ...entry, name: gadgetBaseName(entry.name) }))
    .sort((a, b) => a.name.localeCompare(b.name))
  const preparations = c.grenadePreparations ?? []
  const used = c.grenadeUsed ?? []
  return <div className="col">
    <h4>Grenade Specialist <small aria-label="Prepared grenades">{preparations.slice(0, limits.prepared).filter(Boolean).length}/{limits.prepared}</small></h4>
    {Array.from({ length: limits.prepared }, (_, index) => {
      const current = gadgetBaseName(preparations[index] ?? '')
      const grenade = candidates.find(entry => entry.name === current)
      const key = `prepared:${index}`
      return <div className="col" key={index}><div className="row">
        <SearchableSelect label={`Grenade ${index + 1}`} aria-label={`Prepared grenade ${index + 1}`} value={current}
          optionLevel={value => candidates.find(entry => entry.name === value)?.level} onChange={event => {
          const value = event.target.value
          if (value && !candidates.some(entry => entry.name === value)) return
          const update = () => {
            const next = [...preparations]
            next[index] = value
            const nextMods = { ...c.mechanicGrenadeMods }
            delete nextMods[key]
            save({ grenadePreparations: next, mechanicGrenadeMods: nextMods, ...clearItemGlitching(c, 'grenade', key),
              ...(c.mechanicEnduringMod?.kind === 'grenade' && c.mechanicEnduringMod.item === key
                ? { mechanicEnduringMod: undefined } : {}) })
          }
          if (current && current !== value) confirmRemoval(`prepared grenade "${current}"`, update)
          else update()
        }}>
          <option value="">Choose grenade</option>
          {current && !candidates.some(entry => entry.name === current) && <option value={current} disabled>{current} (unavailable)</option>}
          {candidates.map(entry => <option key={entry.id} value={entry.name}>{entry.name} (Level {entry.level})</option>)}
        </SearchableSelect>
        <label><input type="checkbox" aria-label={`Prepared grenade ${index + 1} used`} checked={!!used[index]} disabled={!current}
          onChange={event => {
            const next = [...used]
            next[index] = event.target.checked
            save({ grenadeUsed: next })
          }} /> Used</label>
      </div>
      {grenade && <>
        <EntryDescription name={grenade.name} entry={withBreachingGrenades(c, grenade)} />
        <GrenadeMods c={c} grenade={grenade} itemKey={key} save={save} label={`Prepared grenade ${index + 1}`} />
      </>}
      </div>
    })}
  </div>
}

export function GrenadeMods({ c, grenade, itemKey, save, label }: {
  c: Character
  grenade: ContentEntry
  itemKey: string
  save: SectionProps['save']
  label: string
}) {
  if (c.className !== 'Mechanic' || !c.systems.includes('sf2e')) return null
  const mods = c.mechanicGrenadeMods?.[itemKey] ?? {}
  const setMods = (patch: Partial<typeof mods>) => {
    const previous = c.mechanicEnduringMod
    const selected = enduringGrenadeMods.find(mod => mod === previous?.mod)
    save({ mechanicGrenadeMods: { ...c.mechanicGrenadeMods, [itemKey]: { ...mods, ...patch } },
      ...(previous?.kind === 'grenade' && previous.item === itemKey
        && (selected && patch[selected] === false
          || previous.mod === 'damageType' && 'damageType' in patch && patch.damageType === undefined
          || previous.mod === 'transmutativeCasing' && 'transmutativeCasing' in patch && patch.transmutativeCasing === undefined
          || previous.mod === 'exploitiveAssault' && 'exploitiveAssault' in patch && patch.exploitiveAssault === undefined)
        ? { mechanicEnduringMod: undefined } : {}) })
  }
  const description = grenade.description ?? ''
  const radius = Number(/(?:burst\s+)?radius\s*(?:is|of|:)?\s*(\d+)\s*(?:feet|foot|ft)/i.exec(description)?.[1]) || undefined
  const damage = /\b(acid|cold|electricity|fire|sonic|bludgeoning|piercing|slashing)\s+damage\b/i.exec(description)?.[1]?.toLowerCase()
  const physical = ['bludgeoning', 'piercing', 'slashing'].includes(damage ?? '')
  const energy = ['acid', 'cold', 'electricity', 'fire', 'sonic'].includes(damage ?? '')
  const damageTypes = physical ? ['bludgeoning', 'piercing', 'slashing'] as const
    : energy ? ['acid', 'cold', 'electricity', 'fire', 'sonic'] as const : []
  return <div className="col" aria-label={`Modify ${label.toLowerCase()}`}>
    <label><input type="checkbox" checked={!!mods.bigBoom} onChange={event => setMods({ bigBoom: event.target.checked })} /> Big Boom</label>
    <label><input type="checkbox" checked={!!mods.longRange} onChange={event => setMods({ longRange: event.target.checked })} /> Long-range Propulsors</label>
    <label><input type="checkbox" checked={!!mods.incapacitant} onChange={event => setMods({ incapacitant: event.target.checked })} /> Incapacitant</label>
    <label><input type="checkbox" checked={!!mods.bunkerBuster} onChange={event => setMods({ bunkerBuster: event.target.checked })} /> Bunker Buster</label>
    <TransmutativeCasing c={c} value={mods.transmutativeCasing} onChange={value => setMods({ transmutativeCasing: value })} />
    <ExploitiveAssault c={c} value={mods.exploitiveAssault} onChange={value => setMods({ exploitiveAssault: value })} />
    {c.level >= 5 && damageTypes.length > 0 && <label>{physical ? 'Physical' : 'Energy'} Versatility{' '}
      <select aria-label={`${label} damage customization`} value={mods.damageType ?? ''} onChange={event => {
        const type = damageTypes.find(option => option === event.target.value)
        if (!event.target.value || type) setMods({ damageType: type })
      }}>
        <option value="">Normal damage</option>
        {mods.damageType && !damageTypes.some(type => type === mods.damageType)
          && <option value={mods.damageType} disabled>Unavailable damage type</option>}
        {damageTypes.map(type => <option key={type}>{type}</option>)}
      </select>
    </label>}
    <small>Thrown range {mods.longRange ? boostingTheBasics(c) ? 130 : 100 : 70} feet; launchers use their own range.
      {radius && ` Burst radius ${radius + (mods.bigBoom ? boostingTheBasics(c) ? 10 : 5 : 0)} feet.`}
      {mods.bigBoom && !radius && ` Increase burst radius by ${boostingTheBasics(c) ? 10 : 5} feet.`}
      {activeFeatsNamed(c, 'Apocalyptic Explosions').length > 0 && ' Apocalyptic Explosions doubles the grenade area.'}
      {mods.incapacitant && ' Nonlethal.'}
      {mods.incapacitant && boostingTheBasics(c) && ' Creatures critically hit or critically failing their save become frightened 1.'}
      {mods.bunkerBuster && ` +${boostingTheBasics(c) ? 10 : 5} damage to objects, structures, vehicles, and creatures with Hardness.`}
      {c.level >= 5 && mods.damageType && damageTypes.some(type => type === mods.damageType) && ` Damage type: ${mods.damageType}.`}</small>
    <small>{mechanicModDuration(c)}</small>
    {c.level >= 13 && <label>Enduring Mod{' '}
      <select aria-label={`Enduring mod: ${label}`}
        value={c.mechanicEnduringMod?.kind === 'grenade' && c.mechanicEnduringMod.item === itemKey ? c.mechanicEnduringMod.mod : ''}
        onChange={event => {
          const mod = enduringGrenadeMods.find(value => value === event.target.value)
          if (mod) save(setEnduringMod(c, { kind: 'grenade', item: itemKey, mod, label }))
          else if (event.target.value === 'damageType' && mods.damageType && damageTypes.some(type => type === mods.damageType))
            save(setEnduringMod(c, { kind: 'grenade', item: itemKey, mod: 'damageType', value: mods.damageType, label }))
          else if (event.target.value === 'transmutativeCasing' && mods.transmutativeCasing && activeFeatsNamed(c, 'Transmutative Casing').length)
            save(setEnduringMod(c, { kind: 'grenade', item: itemKey, mod: 'transmutativeCasing', value: mods.transmutativeCasing, label }))
          else if (event.target.value === 'exploitiveAssault' && mods.exploitiveAssault && activeFeatsNamed(c, 'Exploitive Assault').length)
            save(setEnduringMod(c, { kind: 'grenade', item: itemKey, mod: 'exploitiveAssault', value: mods.exploitiveAssault, label }))
          else if (!event.target.value && c.mechanicEnduringMod?.kind === 'grenade' && c.mechanicEnduringMod.item === itemKey)
            save(setEnduringMod(c))
        }}>
        <option value="">Not enduring</option>
        <option value="bigBoom">Big Boom</option>
        <option value="bunkerBuster">Bunker Buster</option>
        <option value="incapacitant">Incapacitant</option>
        <option value="longRange">Long-range Propulsors</option>
        {mods.damageType && damageTypes.some(type => type === mods.damageType) && <option value="damageType">Damage Versatility ({mods.damageType})</option>}
        {mods.exploitiveAssault && activeFeatsNamed(c, 'Exploitive Assault').length > 0
          && <option value="exploitiveAssault">Exploitive Assault ({mods.exploitiveAssault})</option>}
        {mods.transmutativeCasing && activeFeatsNamed(c, 'Transmutative Casing').length > 0
          && <option value="transmutativeCasing">Transmutative Casing ({mods.transmutativeCasing})</option>}
      </select>
    </label>}
  </div>
}

export function MechanicWeaponMods({ c, weapon, attack, save, allowUnarmed = false }: {
  c: Character
  weapon: OwnedWeapon
  attack: ReturnType<typeof weaponAttack>
  save: SectionProps['save']
  allowUnarmed?: boolean
}) {
  if (c.className !== 'Mechanic' || !c.systems.includes('sf2e')
    || !attack.entry || !allowUnarmed && weaponCategory(attack.entry) === 'Unarmed') return null
  const mods = c.mechanicWeaponMods?.[weapon.id] ?? {}
  const update = (patch: Partial<typeof mods>) => {
    const previous = c.mechanicEnduringMod
    const selected = enduringWeaponMods.find(mod => mod === previous?.mod)
    save({ mechanicWeaponMods: { ...c.mechanicWeaponMods, [weapon.id]: { ...mods, ...patch } },
      ...(previous?.kind === 'weapon' && previous.item === weapon.id
        && (selected && patch[selected] === false
          || previous.mod === 'damageType' && 'damageType' in patch && patch.damageType === undefined
          || previous.mod === 'transmutativeCasing' && 'transmutativeCasing' in patch && patch.transmutativeCasing === undefined
          || previous.mod === 'exploitiveAssault' && 'exploitiveAssault' in patch && patch.exploitiveAssault === undefined)
        ? { mechanicEnduringMod: undefined } : {}) })
  }
  const originalType = /(\d+)d(\d+)\s*([A-Za-z]+)/.exec(String(attack.entry.data.damage ?? ''))?.[3]?.toLowerCase()
  const physical = ['b', 'p', 's', 'bludgeoning', 'piercing', 'slashing'].includes(originalType ?? '')
  const energy = ['a', 'c', 'e', 'f', 'so', 'acid', 'cold', 'electricity', 'fire', 'sonic'].includes(originalType ?? '')
  const damageTypes = physical ? ['bludgeoning', 'piercing', 'slashing'] as const
    : energy ? ['acid', 'cold', 'electricity', 'fire', 'sonic'] as const : []
  const enduringOptions = [
    { mod: 'bigBoom', label: 'Big Boom', available: attack.entry.traits.some(trait => /^area(?:\s|$)/i.test(trait)) },
    { mod: 'bunkerBuster', label: 'Bunker Buster', available: true },
    { mod: 'explosiveShot', label: 'Explosive Shot', available: activeFeatsNamed(c, 'Explosive Shot').length > 0 },
    { mod: 'glitchPulse', label: 'Glitch Pulse', available: activeFeatsNamed(c, 'Glitch Pulse').length > 0 },
    { mod: 'incapacitant', label: 'Incapacitant', available: true },
    { mod: 'longRange', label: 'Long-range Propulsors', available: attack.range > 0 || attack.thrownRange > 0 },
    { mod: 'pinpointShot', label: 'Pinpoint Shot', available: weapon.id === 'mechanic:turret' && c.subclass === 'Turret' },
    { mod: 'damageType', label: `Damage Versatility (${mods.damageType})`, available: !!mods.damageType && damageTypes.some(type => type === mods.damageType) },
    { mod: 'exploitiveAssault', label: `Exploitive Assault (${mods.exploitiveAssault})`,
      available: !!mods.exploitiveAssault && activeFeatsNamed(c, 'Exploitive Assault').length > 0 },
    { mod: 'transmutativeCasing', label: `Transmutative Casing (${mods.transmutativeCasing})`,
      available: !!mods.transmutativeCasing && activeFeatsNamed(c, 'Transmutative Casing').length > 0 },
  ]
  const currentEnduring = c.mechanicEnduringMod?.kind === 'weapon' && c.mechanicEnduringMod.item === weapon.id
    ? c.mechanicEnduringMod.mod : ''
  return <div className="col" aria-label={`Mechanic mods: ${weapon.name}`}>
    <strong>Modify</strong>
    {attack.entry.traits.some(trait => /^area(?:\s|$)/i.test(trait)) && <label>
      <input type="checkbox" checked={!!mods.bigBoom} onChange={event => update({ bigBoom: event.target.checked })} /> Big Boom
    </label>}
    {mods.bigBoom && attack.entry.traits.some(trait => /^area(?:\s|$)/i.test(trait))
      && <small>Increase burst radius or cone length by {boostingTheBasics(c) ? 10 : 5} feet, or line length by {boostingTheBasics(c) ? 20 : 10} feet.</small>}
    <label><input type="checkbox" checked={!!mods.incapacitant}
      onChange={event => update({ incapacitant: event.target.checked })} /> Incapacitant</label>
    {mods.incapacitant && boostingTheBasics(c) && <small>Creatures critically hit or critically failing their save become frightened 1.</small>}
    {(attack.range > 0 || attack.thrownRange > 0) && <label><input type="checkbox" checked={!!mods.longRange}
      onChange={event => update({ longRange: event.target.checked })} /> Long-range Propulsors</label>}
    <label><input type="checkbox" checked={!!mods.bunkerBuster}
      onChange={event => update({ bunkerBuster: event.target.checked })} /> Bunker Buster</label>
    {mods.bunkerBuster && <small>+{boostingTheBasics(c) ? 10 : 5} damage to objects, structures, vehicles, and creatures with Hardness.</small>}
    <TransmutativeCasing c={c} value={mods.transmutativeCasing} onChange={value => update({ transmutativeCasing: value })} />
    <ExploitiveAssault c={c} value={mods.exploitiveAssault} onChange={value => update({ exploitiveAssault: value })} />
    {activeFeatsNamed(c, 'Glitch Pulse').length > 0 && <>
      <label><input type="checkbox" checked={!!mods.glitchPulse}
        onChange={event => update({ glitchPulse: event.target.checked })} /> Glitch Pulse</label>
      {mods.glitchPulse && <small>On a hit, Fortitude DC {mechanicClassDC(c)}: critical success grants 24-hour immunity;
        failure causes glitching 3 for 1 round to a tech creature or one random tech item, starting with held or wielded items;
        critical failure lasts 1 minute.</small>}
    </>}
    {activeFeatsNamed(c, 'Explosive Shot').length > 0 && <label>
      <input type="checkbox" checked={!!mods.explosiveShot}
        onChange={event => update({ explosiveShot: event.target.checked })} /> Explosive Shot
    </label>}
    {weapon.id === 'mechanic:turret' && c.subclass === 'Turret' && <label>
      <input type="checkbox" checked={!!mods.pinpointShot}
        onChange={event => update({ pinpointShot: event.target.checked })} /> Pinpoint Shot
    </label>}
    {c.level >= 5 && damageTypes.length > 0 && <label>{physical ? 'Physical' : 'Energy'} Versatility{' '}
      <select aria-label={`Damage customization: ${weapon.name}`} value={mods.damageType ?? ''} onChange={event => {
        const type = damageTypes.find(option => option === event.target.value)
        if (!event.target.value || type) update({ damageType: type })
      }}>
        <option value="">Normal damage</option>
        {mods.damageType && !damageTypes.some(type => type === mods.damageType)
          && <option value={mods.damageType} disabled>Unavailable damage type</option>}
        {damageTypes.map(type => <option key={type} value={type}>{type}</option>)}
      </select>
    </label>}
    <small>{mechanicModDuration(c)}</small>
    {c.level >= 13 && <label>Enduring Mod{' '}
      <select aria-label={`Enduring mod: ${weapon.name}`}
        value={currentEnduring}
        onChange={event => {
          const mod = enduringWeaponMods.find(value => value === event.target.value
            && enduringOptions.some(option => option.mod === value && option.available))
          if (mod) save(setEnduringMod(c, { kind: 'weapon', item: weapon.id, mod, label: weapon.name }))
          else if (event.target.value === 'damageType' && mods.damageType && damageTypes.some(type => type === mods.damageType))
            save(setEnduringMod(c, { kind: 'weapon', item: weapon.id, mod: 'damageType', value: mods.damageType, label: weapon.name }))
          else if (event.target.value === 'transmutativeCasing' && mods.transmutativeCasing && activeFeatsNamed(c, 'Transmutative Casing').length)
            save(setEnduringMod(c, { kind: 'weapon', item: weapon.id, mod: 'transmutativeCasing', value: mods.transmutativeCasing, label: weapon.name }))
          else if (event.target.value === 'exploitiveAssault' && mods.exploitiveAssault && activeFeatsNamed(c, 'Exploitive Assault').length)
            save(setEnduringMod(c, { kind: 'weapon', item: weapon.id, mod: 'exploitiveAssault', value: mods.exploitiveAssault, label: weapon.name }))
          else if (!event.target.value && c.mechanicEnduringMod?.kind === 'weapon' && c.mechanicEnduringMod.item === weapon.id)
            save(setEnduringMod(c))
        }}>
        <option value="">Not enduring</option>
        {currentEnduring && !enduringOptions.some(option => option.mod === currentEnduring && option.available)
          && <option value={currentEnduring} disabled>Unavailable mod</option>}
        {enduringOptions.filter(option => option.available).map(option =>
          <option value={option.mod} key={option.mod}>{option.label}</option>)}
      </select>
    </label>}
  </div>
}

function weaponArea(trait: string, range: number) {
  const area = /^area\s*\(\s*([a-z]+)(?:\s+(\d+)(?:\s*(?:ft\.?|feet))?)?\s*\)$/i.exec(trait.trim())
  if (!area) return undefined
  const size = area[2] ?? range
  return `${area[1][0].toUpperCase()}${area[1].slice(1).toLowerCase()}${size ? ` ${size}` : ''}`
}

function WeaponTraits({ attack, entries, boost, tags = [], melee = false }: { attack: ReturnType<typeof weaponAttack>; entries: ContentEntry[]; tags?: string[]; melee?: boolean;
  boost?: { active: boolean; disabled?: boolean; toggle: () => void } }) {
  const visibleTraits = melee ? attack.traits.filter(trait => !/^thrown(?:\s|$)/i.test(trait.trim())) : attack.traits
  const thrown = visibleTraits.some(trait => /^thrown(?:\s|$)/i.test(trait.trim()))
  const range = thrown ? attack.thrownRange || attack.range : 0
  const attackTraits = visibleTraits.map(trait => {
    if (range && /^thrown(?:\s|$)/i.test(trait.trim())) return `Thrown ${range}`
    if (/^reach$/i.test(trait.trim()) && Number(attack.entry?.data.reach) > 10) return `Reach (${attack.reach})`
    const area = weaponArea(trait, attack.range)
    return area ? `Area (${area})` : trait
  })
  const traits = [...attackTraits, ...tags.filter(tag => !attackTraits.some(trait => trait.toLowerCase() === tag.toLowerCase()))]
  const weaponGroup = typeof attack.entry?.data.weapon_group === 'string' ? attack.entry.data.weapon_group : undefined
  if (!traits.length && !weaponGroup) return null
  return <>
    <GearTraits traits={traits} entries={entries} system={boost ? 'sf2e' : attack.entry?.systems[0]} weaponGroup={weaponGroup}
      boost={weaponBoostDamage(attack.entry, traits) ? boost : undefined} />
    {thrown && !range && attack.thrownRangeBonus > 0 && <SourceNote source="Strong Arm" note={`Thrown range increases by ${attack.thrownRangeBonus} feet.`} />}
  </>
}

function hasEquippedGauntlet(c: Character, entries: ContentEntry[], weapons = ownedWeapons(c, entries)) {
  return weapons.some(weapon => !weapon.attachedTo && /\bgauntlets?\b/i.test(weapon.name)
    && weaponEquipped(c, entries, weapon))
}

export function WeaponList({ c, entries, save, displayOnly = false, additionalWeapons = [], showAddWeapon = !displayOnly }:
  SectionProps & { displayOnly?: boolean; additionalWeapons?: OwnedWeapon[]; showAddWeapon?: boolean }) {
  const intensified = intensifiedElementDamage(c, entries)
  if (!displayOnly && activeBattleForm(c, entries)) return <WeaponList
    c={withoutBattleForm(c)} entries={entries} save={save} />
  const savedWeapons = ownedWeapons(c, entries)
  const weapons = [...savedWeapons, ...additionalWeapons]
  const gauntlet = armorGauntlet(c, entries)
  const livingSource = weapons.find((weapon) => weapon.livingWeapon && canBeLivingWeapon(c, entries, weapon))
  const saveWeapons = (next: OwnedWeapon[], extra?: Partial<Character>) => save({
    ...(livingSource ? { livingWeaponEnhancements: livingWeaponEnhancements(c, entries, livingSource) } : {}),
    weapons: [...next.filter(weapon => weapon.id !== UNHOLY_PLATE_HORNS.id && !weapon.attachedTo && !additionalWeapons.some(extraWeapon => extraWeapon.id === weapon.id)
      && !entries.some(entry => entry.kind === 'weapon' && entry.id === weapon.id && entry.data.granted_by_heritage)),
      ...(c.weapons ?? []).filter((weapon) =>
      (isDuplicateVeskAttack(c, entries, weapon) || weapon.id === 'sf2e:soldier:offensive-defense'
        || isAutomaticUnarmed(weapon.name) || isGeneratedClaw(weapon.id) || isSolarianCrystalWeapon(weapon) || isCorpsefolkKnife(weapon.id) || weapon.id === DHAMPIR_FANGS.id
        || entries.some(entry => entry.kind === 'weapon' && entry.id === weapon.id && entry.name === 'Fangs' && entry.data.granted_by_feat === 'Fangs')
        || weapon.id === 'sf2e:pahtra:claw' || weapon.name === HAFT_STRIKER_WEAPON.name || weapon.id === GAUNTLET.id || weapon.id === OVERSIZED_THROW.id)
        && !weapons.some((visible) => visible.id === weapon.id))],
    ...extra,
  })
  const update = (id: string, patch: Partial<OwnedWeapon>) => {
    const weapon = weapons.find((weapon) => weapon.id === id)
    if (patch.stowed || patch.cheekStored) patch = { ...patch, skyriderFlightActive: false }
    if (weapon && patch.runes && osteoArmamentRune(c, entries, weapon)) {
      const enhanced = effectiveWeapon(c, entries, weapon)
      const hidden = weapon.runes.filter(rune => runeBaseName(rune) === 'Decaying' || !enhanced.runes.includes(rune))
      patch = { ...patch, runes: [...new Set([...patch.runes, ...hidden])] }
    }
    const shieldSource = weapon && shieldAttachmentSource(c, weapon)
    if (weapon && patch.runes && (scaleOfIgroonBoss(shieldSource, weapon) || scaleOfIgroonSpikes(shieldSource, weapon))) {
      const active = effectiveWeapon(c, entries, weapon).runes
      const hidden = weapon.runes.filter(rune => !active.some(existing => runeBaseName(existing) === runeBaseName(rune))
        && !scaleOfIgroonWeaponRunes(c, shieldSource, weapon).some(grant => runeBaseName(grant) === runeBaseName(rune)))
      patch = { ...patch, runes: [...new Set([...patch.runes, ...hidden])] }
    }
    if (weapon && shieldSource) {
      const attachedWeapon = { ...(shieldSource.attachedWeapon ?? weapon), ...patch }
      save(shieldChange(c, shieldSource, { attachedWeapon }))
    } else if (weapon && PLAYING_CARD_WEAPONS.some(card => card.id === id)
      && (patch.potency !== undefined || patch.striking !== undefined || patch.runes !== undefined)) {
      const current = effectiveWeapon(c, entries, weapon)
      save({ playingCardEnhancements: { potency: patch.potency ?? current.potency,
        striking: patch.striking ?? current.striking, runes: patch.runes ?? current.runes } })
    } else if (weapon?.livingWeapon && canBeLivingWeapon(c, entries, weapon)
      && (patch.potency !== undefined || patch.striking !== undefined || patch.runes !== undefined)) {
      const shared = livingWeaponEnhancements(c, entries, weapon)
      save({ livingWeaponEnhancements: {
        potency: patch.potency ?? shared.potency, striking: patch.striking ?? shared.striking, runes: patch.runes ?? shared.runes,
      } })
    } else saveWeapons(weapons.map((w) => (w.id === id ? { ...w, ...patch } : w)))
  }
  const sparkFist = weapons.some(weapon => weapon.name === SPARK_FIST.name)
  const equippedGauntlet = hasEquippedGauntlet(c, entries, weapons)
  const sparkGauntlet = sparkFist && weapons.some(weapon =>
    weaponEquipped(c, entries, weapon) && sparkFistAppliesToGauntlet(c, weaponEntry(entries, weapon.name, weapon.id)))
  const crimsonClaw = weapons.some(weapon => /^Crimson Claw$/i.test(weapon.name))
  const tekkoKagi = savedWeapons.some(weapon => {
    const entry = weaponEntry(entries, weapon.name, weapon.id)
    return /^tekko-kagi$/i.test(String(entry?.data.named_weapon_base ?? entry?.name ?? weapon.name).trim())
  })
  const mergedAnimalClaws = tekkoKagi && getSettings().animalFeatureTekkoKagi
    && activeAnimalFeatures(c, entries).includes('Claws')
  const replacedTails = new Set(weapons.flatMap(weapon => tailbladeInheritance(c, entries, weapon).replacedTailIds))
  const sorted = weapons.filter(weapon => !replacedTails.has(weapon.id)
    && !(equippedGauntlet && weapon.name === 'Shield Bash' && !!shieldAttachmentSource(c, weapon))
    && (!sparkFist || ![FIST.name, IRON_FIST.name].includes(weapon.name))
    && (!sparkGauntlet || weapon.name !== SPARK_FIST.name)
    && (!crimsonClaw || weapon.name !== FIST.name && !/^(?:vesk )?claws?$/i.test(weapon.name.trim()))
    && (!tekkoKagi || weapon.name !== FIST.name)
    && !(tekkoKagi && lethalFistTekkoKagi(c, entries) && weapon.name === IRON_FIST.name)
    && !(mergedAnimalClaws && /\bclaws?\b/i.test(weapon.name)
      && weaponCategory(weaponEntry(entries, weapon.name, weapon.id)) === 'Unarmed')
    && !(weapon.attachedTo && ['Bayonet', 'Reinforced Stock'].includes(weapon.name)
      && weapons.some(source => source.id === weapon.attachedTo && source.attachedWeapon === weapon.name))
    && (!weapon.attachedTo || !!shieldAttachmentSource(c, weapon) || weaponEquipped(c, entries, weapon)))
    .sort((x, y) => equipmentDisplayName(x.name === SPARK_FIST.name ? FIST.name : x.name)
      .localeCompare(equipmentDisplayName(y.name === SPARK_FIST.name ? FIST.name : y.name)))
  const grouped = new Map<string, OwnedWeapon[]>()
  const displayed: OwnedWeapon[] = []
  const boneBlades = (c.augmentations ?? []).filter(item => /^Bone Blade(?:\s*\([^)]*\))?$/i.test(item.name))
  const matchingBoneBlades = boneBlades.length === 2 && boneBlades[0].name === boneBlades[1].name
    && boneBlades[0].entryId === boneBlades[1].entryId && boneBlades[0].slot === boneBlades[1].slot
  for (const weapon of sorted) {
    const entry = weaponEntry(entries, weapon.name, weapon.id)
    const boneTwin = matchingBoneBlades && /^sf2e:augmentation:bone-blade-twin-[12]$/.test(weapon.id)
    const thrown = entry?.traits.some(trait => /^thrown(?:\s|$)/i.test(trait.trim()))
    const eligible = !!entry && weaponCategory(entry) !== 'Unarmed'
      && !!c.weapons?.some(saved => saved.id === weapon.id) && !weapon.attachedTo && !weapon.cheekStored
      && !isLockedWeapon(c, weapon.name, entries, weapon.id)
      && (thrown || !weaponEquipped(c, entries, weapon))
    const builtIn = eligible ? namedWeaponEnhancements(entry) : undefined
    const stoneraiser = entry?.data.named_weapon_source === 'Stoneraiser Javelin'
    const effective = stoneraiser && eligible ? effectiveWeapon(c, entries, weapon) : weapon
    const key = boneTwin ? JSON.stringify(Object.entries({ ...weapon, name: 'Bone Blade' })
      .filter(([name, value]) => name !== 'id' && value !== undefined)
      .sort(([a], [b]) => a.localeCompare(b))) : eligible ? JSON.stringify(Object.entries({ ...weapon,
      potency: Math.max(weapon.potency, builtIn?.potency ?? 0), striking: Math.max(weapon.striking, builtIn?.striking ?? 0),
      material: stoneraiser ? effective.material : weapon.material,
      runes: [...(stoneraiser ? effective.runes : weapon.runes)].sort() })
      .filter(([name, value]) => !['id', 'stowed', 'handsHeld', 'handPair', 'quantity', 'thrownSpent', 'stoneraiserUsed', 'stoneraiserSpent', 'sweepingSlashSpent', 'songOfTheBowSpent'].includes(name)
        && value !== undefined && value !== false && !(Array.isArray(value) && value.length === 0))
      .sort(([a], [b]) => a.localeCompare(b))) : undefined
    const group = key && grouped.get(key)
    if (group && (boneTwin || !(weaponEquipped(c, entries, weapon) && group.some(other => weaponEquipped(c, entries, other))))) {
      if (!boneTwin && weaponEquipped(c, entries, weapon)) {
        const previous = group[0]
        group.unshift(weapon)
        displayed[displayed.indexOf(previous)] = weapon
      } else group.push(weapon)
    } else {
      displayed.push(weapon)
      if (key && !group) grouped.set(key, [weapon])
    }
  }
  const memberByLeader = new Map([...grouped.values()].map(group => [group[0].id, group]))
  const displayNames = new Map<string, string>([['mechanic-turret-card', turretName(c)]])
  const handsUsed = equippedHands(c, entries)
  const unknownHands = weapons.some(weapon => !weapon.attachedTo && weapon.name !== HAFT_STRIKER_WEAPON.name
    && weaponEquipped(c, entries, weapon) && weaponHands(entries, weapon, c) === undefined)
  const handLimit = totalHandCapacity(c)
  const handwraps = effectiveHandwraps(c, entries)
  const handwrapItem = handwraps?.kind === 'hardlight' ? HARDLIGHT_HANDWRAPS : HANDWRAPS
  const partialCorpsefolk = c.systems.includes('sf2e') && activeFeatsNamed(c, 'Partial Corpsefolk').length > 0
  const classEntry = entries.find(entry => entry.kind === 'class' && entry.name === c.className && !entry.deleted)
  const classSystem = classEntry?.systems.find(system => c.systems.includes(system))
    ?? (c.systems.includes('sf2e') ? 'sf2e' : c.systems[0])
  const corpsefolkWeaponName = classSystem === 'pf2e' ? CORPSEFOLK_DAGGER_NAME : CORPSEFOLK_KNIFE_NAME
  const corpsefolkWeaponPrefix = classSystem === 'pf2e' ? CORPSEFOLK_DAGGER_PREFIX : CORPSEFOLK_KNIFE_PREFIX
  const corpsefolkWeaponCount = savedWeapons.filter(weapon => isCorpsefolkCreatedWeapon(weapon.id))
    .reduce((count, weapon) => count + weaponStackQuantity(weapon), 0)
  const corpsefolkWeaponLimit = Math.max(0, abilityMod(c.abilities.con))
  return (
    <div className="col gear-list">
      {displayOnly && (unknownHands || handsUsed > handLimit) && <small role="status">
        {unknownHands ? 'Equipped weapon hands unavailable; unequip it or sync weapon content before equipping more.'
          : `Unequip weapons to use at most ${handLimit} hands in total.`}
      </small>}
      {showAddWeapon && <Search c={c} save={save} entries={entries} kind="weapon" label="Add Weapon"
        onPick={(e) => e.kind === 'item' ? save({ equipment: addBombEquipment(c, entries, e) })
          : saveWeapons([...savedWeapons, { id: newId(), name: e.name, potency: 0, striking: 0, runes: [], stowed: true }])} />}
      {!displayOnly && partialCorpsefolk && <div>
        <button type="button" disabled={corpsefolkWeaponCount >= corpsefolkWeaponLimit} onClick={() =>
          saveWeapons([...savedWeapons, { id: `${corpsefolkWeaponPrefix}${newId()}`, name: corpsefolkWeaponName,
            potency: 0, striking: 0, runes: [], stowed: true }])}>Create corpsefolk {classSystem === 'pf2e' ? 'dagger' : 'knife'}</button>
        <small> {corpsefolkWeaponCount}/{corpsefolkWeaponLimit}</small>
      </div>}
      {[...displayed.map((w) => {
        const a = weaponAttack(c, entries, w)
        const boostActive = !!c.boostedWeaponIds?.includes(w.id)
        const boost = c.systems.includes('sf2e') ? { active: boostActive, disabled: !boostActive && !weaponHeld(c, entries, w),
          toggle: () => save(weaponBoostChange(c, w.id, !boostActive)) } : undefined
        const crimsonClawModes = /\bcrimson claw\b/i.test(a.entry?.name ?? '') ? (() => {
          const modes = a.entry?.weaponModes ?? []
          const fire = modes.find(mode => mode.damageType.toLowerCase() === 'fire')
          const slashing = modes.find(mode => mode.damageType.toLowerCase() === 'slashing')
          return fire && slashing ? { fire, slashing,
            selected: modes.find(mode => mode.id === w.weaponMode) ?? modes[0] ?? fire } : undefined
        })() : undefined
        const capacity = a.entry?.data.named_weapon_no_ammunition ? 0 : weaponCapacity(a.entry)
        const savedLoaded = w.capacityLoaded
        const loaded = capacity > 0
          ? Math.max(0, Math.min(capacity, typeof savedLoaded === 'number' && Number.isInteger(savedLoaded) ? savedLoaded : capacity))
          : 0
        const enhanced = effectiveWeapon(c, entries, w)
        const materialGranted = !!enhanced.material && effectiveWeapon(c, entries, { ...w, material: undefined }).material === enhanced.material
        const runeCapacity = hasWeaponRuneCapacity(c, w, a.entry)
        const alloy = alloyedAttackMaterial(c, entries, enhanced)
        const alloyMaterial = alloy && <div className="gear-runes">
          <Material name={alloy} entries={entries} equipment="Weapon" source="Granted by Alloyed Attacks" />
        </div>
        const unarmed = weaponCategory(a.entry) === 'Unarmed'
        const pathfinderTailblade = a.entry?.id === 'homebrew:pathfinder-tailblade'
        const upgradeWeapon = usesWeaponUpgrades(a.entry)
        const family = weaponGradeFamily(a.entry)
        const gradeOptions = upgradeWeapon && family ? entries.filter(entry => entry.kind === 'weapon'
          && !entry.deleted && entry.systems.includes('sf2e') && weaponGradeFamily(entry) === family)
          .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name)) : []
        const baseGradeName = upgradeWeapon ? baseItems(gradeOptions)[0]?.name : undefined
        const corpsefolkCreatedWeapon = isCorpsefolkCreatedWeapon(w.id)
        const plainName = isCorpsefolkDagger(w.id) ? CORPSEFOLK_DAGGER_NAME
          : isCorpsefolkKnife(w.id) ? CORPSEFOLK_KNIFE_NAME
          : w.id === 'sf2e:corpsefolk:claw' ? 'Claws'
          : w.id === 'sf2e:corpsefolk:jaws' ? 'Teeth'
          : w.id === ANIMAL_FEATURE_JAWS.id ? 'Teeth'
          : w.id.startsWith('pf2e:mutagen:bestial-jaws-') ? 'Teeth'
          : w.id.startsWith('pf2e:mutagen:bestial-claws-') ? 'Claws'
          : [FIST.name, SPARK_FIST.name, 'Iron Fist'].includes(enhanced.name) ? 'Fists'
          : enhanced.name === UNTAMED_CLAWS.name ? 'Claws'
            : enhanced.name === 'Untamed Jaws' ? 'Jaws'
            : enhanced.name === CLAN_DAGGER_DEXTERITY.name ? CLAN_DAGGER.name
              : baseGradeName ?? specificMagicItemName(a.entry, combinationName(entries, enhanced.name).replace(/ \(Animal Feature\)$/, ''), true)
        const grantedName = a.entry?.id.startsWith('sf2e:vesk:')
          ? plainName.replace(/\bVesk\b\s*/i, '').replace(/^Claw$/i, 'Claws')
          : a.entry?.id.startsWith('pf2e:graft:') ? plainName.replace(/ \([^()]+\)$/, '') : plainName
        const shieldSource = shieldAttachmentSource(c, w)
        const unifiedBoss = isUnifiedLegionShield(shieldSource?.name)
        const propertyRuneLimit = (potency: number, material?: OwnedWeapon['material']) => unifiedBoss || scaleOfIgroonBoss(shieldSource, w) || scaleOfIgroonSpikes(shieldSource, w)
          ? 4 : a.entry?.data.named_weapon_source === 'Spiral Athame'
          ? Math.min(3, maxPropertyRunes(potency, material, runeCapacity)) : maxPropertyRunes(potency, material, runeCapacity)
        const scaleRunes = scaleOfIgroonWeaponRunes(c, shieldSource, w).map(rune =>
          enhanced.runes.find(existing => runeBaseName(existing) === runeBaseName(rune)) ?? rune)
        const spikesRunes = shieldSpikesWoundingRunes(c, w, shieldSource)
        const sanguineRunes = sanguineKlarWeaponRunes(c, shieldSource, w)
        const unifiedRunes = unifiedLegionWeaponRunes(c, shieldSource, w)
        const sanguineBlade = isSanguineKlar(shieldSource?.name) && w.name === 'Klar Blade'
        const clanRunes = clanPistolRunes(c, w).map(rune =>
          enhanced.runes.find(existing => runeBaseName(existing) === runeBaseName(rune)) ?? rune)
        const dogslicerRunes = explosiveDogslicerRunes(c, w).map(rune =>
          enhanced.runes.find(existing => runeBaseName(existing) === runeBaseName(rune)) ?? rune)
        const earthbreakerGranted = earthbreakerRunes(c, w).map(rune =>
          enhanced.runes.find(existing => runeBaseName(existing) === runeBaseName(rune)) ?? rune)
        const wristLauncherGranted = wristLauncherRunes(c, w).map(rune =>
          enhanced.runes.find(existing => runeBaseName(existing) === runeBaseName(rune)) ?? rune)
        const scimitarGranted = scimitarRunes(c, w).map(rune =>
          enhanced.runes.find(existing => runeBaseName(existing) === runeBaseName(rune)) ?? rune)
        const axeGranted = automaticAxeRunes(c, w).map(rune =>
          enhanced.runes.find(existing => runeBaseName(existing) === runeBaseName(rune)) ?? rune)
        const knuckleRunes = orcKnuckleDaggerRunes(c, w)
        const combinationRunes = combinationWeaponRunes(c, w, entries).map(rune =>
          enhanced.runes.find(existing => runeBaseName(existing) === runeBaseName(rune)) ?? rune)
        const aldoriRunes = aldoriDuelingSwordRunes(c, w)
        const trickyGranted = trickyPickRunes(c, w).map(rune =>
          enhanced.runes.find(existing => runeBaseName(existing) === runeBaseName(rune)) ?? rune)
        const kukriGranted = kukriRunes(c, w)
        const grantedWeaponRunes = [...scaleRunes, ...spikesRunes, ...sanguineRunes, ...unifiedRunes, ...clanRunes, ...dogslicerRunes, ...earthbreakerGranted, ...wristLauncherGranted,
          ...scimitarGranted.filter(name => !namedWeaponEnhancements(a.entry)?.runes.some(rune => runeBaseName(rune) === runeBaseName(name))),
          ...axeGranted, ...knuckleRunes, ...combinationRunes, ...aldoriRunes, ...trickyGranted, ...kukriGranted]
        const sourceWeapon = w.attachedTo ? weapons.find(weapon => weapon.id === w.attachedTo) : undefined
        const attachmentSource = shieldSource ?? sourceWeapon
        const haft = w.name === HAFT_STRIKER_WEAPON.name ? haftStrikerSource(c, entries) : undefined
        const displayName = sanguineBlade ? 'Sanguine Klar' : equipmentDisplayName(adoptedAncestryText(c,
          (memberByLeader.get(w.id)?.length ?? 0) > 1 && /^sf2e:augmentation:bone-blade-twin-[12]$/.test(w.id) ? 'Bone Blade' : haft ? 'Haft' : grantedName))
        displayNames.set(w.id, displayName)
        const forms = combinationForms(entries, w.name)
        const activeCombinationForm = forms.length
          ? w.combinationForm === 'Melee' || w.combinationForm === 'Ranged'
            ? w.combinationForm
            : / \(Ranged\)$/.test(w.name) ? 'Ranged' : 'Melee'
          : undefined
        const card = PLAYING_CARD_WEAPONS.some(option => option.id === w.id)
        const inherited = !!handwraps && (unarmed || corpsefolkCreatedWeapon && weaponHeld(c, entries, w))
        const shieldBash = !!shieldSource && w.name === 'Shield Bash'
        const fixed = w.id === OVERSIZED_THROW.id || w.id === UNHOLY_PLATE_HORNS.id || shieldBash
        const hands = weaponHands(entries, w, c)
        const bowGrip = String(a.entry?.data.hands).trim() === '1+'
        const equipped = weaponEquipped(c, entries, w)
        const linkedSource = shieldSource ? undefined : attachmentSource ?? haft
        const fixedEquipped = hands === 0 || !!linkedSource || !!w.attachedTo && !shieldSource
          || !!shieldSource && (['granted-shield:chitinous', 'granted-shield:solarian'].includes(shieldSource.id)
            || myrmidonPhaseShield(c, shieldSource))
        const legacyPouchWeapon = w.id === `eq-${w.name}` && c.equipment.some(item =>
          item.name === w.name && (item.cheekQty ?? 0) >= item.qty)
        const cannotEquip = !equipped && (shieldSource ? !canEquipShield(c, entries, shieldSource)
          : legacyPouchWeapon || hands === undefined || unknownHands || handsUsed + hands > handLimit)
        const inheritedLivingWeapon = !!haft && !!enhanced.livingWeapon
        const canUseLivingWeapon = !fixed && !attachmentSource && !linkedSource && canBeLivingWeapon(c, entries, w)
        const livingWeapon = canUseLivingWeapon && !!w.livingWeapon
        const shared = livingWeapon ? livingWeaponEnhancements(c, entries, w) : card ? enhanced : w
        const canUseVerdantWeapon = !attachmentSource && canBeVerdantWeapon(c, entries, w)
        const osteoArmament = !!w.osteoArmament && canBeOsteoArmament(c, entries, w)
        const decaying = osteoArmamentRune(c, entries, w)
        const giantWeapon = isGiantWeapon(c, entries, w)
        const canUseInnovation = !attachmentSource && canBeWeaponInnovation(c, entries, w)
        const innovation = canUseInnovation && !!w.inventorInnovation
        const weaponTags = [
          ...(livingWeapon ? ['Living'] : []),
          ...(canUseVerdantWeapon && w.verdantWeapon ? ['Verdant'] : []),
          ...(hasDeityWeaponGrant(c, entries) && isFavoredWeapon(c, entries, w.name) ? ['Favored'] : []),
          ...(osteoArmament ? ['Osteo'] : []),
          ...(innovation ? ['Innovation'] : []),
          ...((giantWeapon || giantRageEnlargesWeapon(c, entries, w)) && enhanced.size ? [enhanced.size] : a.entry?.data.named_weapon_source === 'Mammoth Bow' ? ['Large'] : []),
        ]
        const scorchFavored = a.entry?.data.named_weapon_source === "South Wind's Scorch Song" && weaponTags.includes('Favored')
        const nameTags = scorchFavored ? weaponTags.filter(tag => tag !== 'Favored') : weaponTags
        const annotatedName = `${displayName}${nameTags.length ? ` (${nameTags.join(', ')})` : ''}${scorchFavored ? ' (Favored)' : ''}`
        const plate = w.id === GAUNTLET.id ? gauntlet?.armor : undefined
        const builtIn = namedWeaponEnhancements(a.entry)
        const namedSource = String(a.entry?.data.named_weapon_source ?? '')
        const mammothMaterialChoice = namedSource === 'Mammoth Bow' && !builtIn?.material
          && !w.livingWeapon && !w.verdantWeapon && !w.inventorInnovation && !w.osteoArmament
        const members = memberByLeader.get(w.id) ?? [w]
        const stackable = !!c.weapons?.some(weapon => weapon.id === w.id) && !attachmentSource && !w.cheekStored
          && !isLockedWeapon(c, w.name, entries, w.id)
          && !!a.entry && weaponCategory(a.entry) !== 'Unarmed'
          && a.entry.traits.some(trait => /^thrown(?:\s|$)/i.test(trait.trim()))
        const slots = members.flatMap(weapon => Array.from({ length: weaponStackQuantity(weapon) }, (_, index) => ({ weapon, index })))
        const quantity = slots.length
        const stackCount = !stackable && quantity > 1 && <span aria-label={`${quantity} ${displayName}`}> ×{quantity}</span>
        const stoneraiserSpent = (weapon: OwnedWeapon, index: number) =>
          !!(weapon.thrownSpent?.includes(index) || index === 0 && weapon.stoneraiserUsed || weapon.stoneraiserSpent?.includes(index))
        const updateStoneraiserUse = (weapon: OwnedWeapon, index: number, spent: boolean) => {
          const change = (values: number[] | undefined) => spent
            ? [...new Set([...(values ?? []), index])] : (values ?? []).filter(value => value !== index)
          update(weapon.id, { thrownSpent: change(weapon.thrownSpent), stoneraiserSpent: change(weapon.stoneraiserSpent),
            ...(index === 0 ? { stoneraiserUsed: false } : {}) })
        }
        const thrownPips = stackable && (namedSource === 'Stoneraiser Javelin' || quantity > 1 || slots.some(({ weapon, index }) => weapon.thrownSpent?.includes(index))) && <span className="focus-tracker" role="group"
          aria-label={`${slots.filter(({ weapon, index }) => namedSource === 'Stoneraiser Javelin' ? !stoneraiserSpent(weapon, index) : !weapon.thrownSpent?.includes(index)).length} of ${quantity} ${displayName} available`}
          onClick={event => event.stopPropagation()}>
          {slots.map(({ weapon, index }, position) => {
            const spent = namedSource === 'Stoneraiser Javelin' ? stoneraiserSpent(weapon, index) : weapon.thrownSpent?.includes(index) ?? false
            const label = `${spent ? 'Restore' : 'Spend'} ${displayName} ${position + 1}`
            return <button key={`${weapon.id}:${index}`} type="button" className="focus-point" aria-label={label} title={label}
              aria-pressed={!spent} onClick={() => namedSource === 'Stoneraiser Javelin'
                ? updateStoneraiserUse(weapon, index, !spent) : update(weapon.id, { thrownSpent: spent
                  ? (weapon.thrownSpent ?? []).filter(value => value !== index) : [...(weapon.thrownSpent ?? []), index] })} />
          })}
        </span>
        const automaticFundamentals = hasAutomaticWeaponFundamentals(c, entries, w)
        const solarCrystals = c.systems.includes('sf2e') && isSolarianCrystalWeapon(w)
        const lockFundamentals = corpsefolkCreatedWeapon || unifiedBoss || automaticFundamentals || solarCrystals || !!plate && isGrantedArmor(plate.id)
          && armorEntry(c, entries, plate.name, plate.id)?.data.automatic_fundamentals !== false
        const automaticBase = automaticFundamentals ? automaticWeaponFundamentals(c.level) : { potency: 0, striking: 0 }
        const automatic = { potency: Math.max(automaticBase.potency, builtIn?.potency ?? 0, unifiedBoss ? enhanced.potency : 0),
          striking: Math.max(automaticBase.striking, builtIn?.striking ?? 0, unifiedBoss ? enhanced.striking : 0) }
        const grantedClanWeapon = isGrantedDwarfClanWeapon(c, entries, w)
        const freeShifting = livingWeapon || inheritedLivingWeapon && enhanced.runes.some(rune => runeName(rune) === 'Shifting')
        const blessed = blessedArmamentRune(c, entries, { ...enhanced, runes: unarmed ? handwraps?.runes ?? []
          : livingWeapon ? livingWeaponRunes({ ...w, ...shared }) : haft ? enhanced.runes
            : [...(builtIn?.runes ?? []), ...(namedSource === 'Serithtial' ? [] : w.runes), ...grantedWeaponRunes] })
        const uninheritedRunes = (pathfinderTailblade || getSettings().gauntletHandwrapRunes && isGauntletTypeWeapon(a.entry, enhanced.name))
          ? effectiveWeapon(c, entries, w, false).runes : enhanced.runes
        const gauntletRunes = enhanced.runes.filter(rune => !uninheritedRunes.some(existing => runeBaseName(existing) === runeBaseName(rune)))
        const limitedGauntletRunes = hasLimitedGauntletRunes(enhanced, a.entry)
        const iruxiGranted = unarmed && c.ancestry === 'Lizardfolk' && activeFeatsNamed(c, 'Iruxi Spirit Strike').length > 0
          && !effectiveWeapon({ ...c, feats: c.feats.filter(feat => feat.name !== 'Iruxi Spirit Strike') }, entries, w)
            .runes.some(rune => runeBaseName(rune) === 'Astral')
        const iruxiRune = c.level >= 15 ? 'Astral (Greater)' : 'Astral'
        const ghostWrangler = !!c.raging && /^fist$/i.test(w.name) && isFeatEffectActive(c, 'Ghost Wrangler')
        const freeRunes = [...(builtIn?.runes.map(name => ({ name,
          slotFree: namedSource === "Hunter's Anthem" && runeBaseName(name) === 'Thundering',
          source: namedSource === "Hunter's Anthem" && runeBaseName(name) === 'Thundering'
            ? 'Free while Hunt Prey is active, against your prey only (Hunter\'s Anthem)' : `Built into ${String(a.entry?.data.named_weapon_source)}` })) ?? []),
          ...(pathfinderTailblade ? [] : gauntletRunes.map(name => ({ name, source: `Inherited from ${handwrapItem.name}`, slotFree: !limitedGauntletRunes }))),
          ...scaleRunes.map(name => ({ name, source: 'Granted by Scale of Igroon' })),
          ...spikesRunes.map(name => ({ name, source: 'Granted by Shield Spikes' })),
          ...sanguineRunes.map(name => ({ name, source: 'Built into Sanguine Klar' })),
          ...unifiedRunes.map(name => ({ name, source: `Built into ${UNIFIED_LEGION_SHIELD}` })),
          ...clanRunes.map(name => ({ name, source: 'Granted by Clan Pistol' })),
          ...dogslicerRunes.map(name => ({ name, source: 'Granted by Explosive Dogslicer' })),
          ...earthbreakerGranted.map(name => ({ name, source: 'Granted by Earthbreaker' })),
          ...wristLauncherGranted.map(name => ({ name, source: 'Granted by Wrist Launcher' })),
          ...scimitarGranted.filter(name => !builtIn?.runes.some(rune => runeBaseName(rune) === runeBaseName(name)))
            .map(name => ({ name, source: 'Granted by Scimitar' })),
          ...axeGranted.map(name => ({ name, source: `Granted by ${w.name}` })),
          ...knuckleRunes.map(name => ({ name, source: `Granted by ${w.name}` })),
          ...combinationRunes.map(name => ({ name, source: `Granted by ${w.name}` })),
          ...aldoriRunes.map(name => ({ name, source: `Granted by ${w.name}` })),
          ...trickyGranted.map(name => ({ name, source: 'Granted by Tricky Pick' })),
          ...kukriGranted.map(name => ({ name, source: 'Granted by Kukri' })),
          ...(freeShifting ? [{ name: 'Shifting', source: 'Granted by Living Weapon', slotFree: true }] : []),
          ...(blessed ? [{ name: blessed, source: 'Granted by Blessed Armament', slotFree: true,
            onRemove: () => save({ blessedArmament: { weaponId: unarmed ? HANDWRAPS.id : w.id, rune: '' } }) }] : []),
          ...(iruxiGranted ? [{ name: iruxiRune, source: 'Granted by Iruxi Spirit Strike', slotFree: true }] : []),
          ...(c.raging && c.spiritRage && barbarianInstinct(c, entries) === 'spirit'
            && !enhanced.runes.some(rune => runeName(rune) === 'Ghost Touch')
            ? [{ name: 'Ghost Touch', source: 'Granted by Spirit Rage', slotFree: true }] : []),
          ...(ghostWrangler && !(c.raging && c.spiritRage && barbarianInstinct(c, entries) === 'spirit')
            && !enhanced.runes.some(rune => runeName(rune) === 'Ghost Touch')
            ? [{ name: 'Ghost Touch', source: 'Granted by Ghost Wrangler', slotFree: true }] : []),
          ...(decaying ? [{ name: decaying, source: 'Granted by Osteo Armaments', slotFree: true }] : []),
          ...([CLAN_DAGGER.name, CLAN_DAGGER_DEXTERITY.name].includes(w.name) && c.level >= 5
            ? ["Bolka's Blessing", "Kols's Oath", "Trudd's Strength"].map(name => ({
              name: `${c.level >= 11 ? 'Greater ' : ''}${name}`, source: 'Granted to clan daggers', slotFree: true,
            })) : [])]
        const combinationWeaponForForm = (form: 'Melee' | 'Ranged') => {
          const target = forms.find(entry => entry.name.endsWith(`(${form})`))
          if (!target) return undefined
          const handsHeld = w.handsHeld && weaponCanUseTwoHands(target) ? w.handsHeld : undefined
          return { ...w, name: target.name, combinationForm: form, handsHeld }
        }
        const canUseCombinationForm = (form: 'Melee' | 'Ranged') => {
          const targetWeapon = combinationWeaponForForm(form)
          if (!targetWeapon) return false
          if (!equipped) return true
          const targetHands = weaponHands(entries, targetWeapon, c)
          return !unknownHands && handsUsed - (hands ?? 0) + (targetHands ?? handLimit + 1) <= handLimit
        }
        const untamedPersistent = !a.upgrades.some(upgrade => upgrade.name === 'Merciful')
          && c.level >= 11 && ['Untamed Claws', 'Untamed Jaws'].includes(w.name)
          ? `${c.level >= 19 ? 4 : 2}d6 persistent ${w.name === 'Untamed Claws' ? 'bleed' : 'poison'}` : undefined
        const canThrowMelee = (attack: typeof a) => !attack.range
          && (attack.thrownRange > 0 || attack.traits.some(trait => /^thrown(?:\s|$)/i.test(trait.trim())))
        const oversizedDamage = w.id === OVERSIZED_THROW.id
          ? /^(\d+)d(\d+)([+-]\d+)?\s+(\w+)$/.exec(a.damage) : null
        const oversizedAction = oversizedDamage && <span onClick={event => event.stopPropagation()}>
          <DamageRoll name="Oversized Throw" actions="Two Actions" toggleResult damage={{
            label: 'Damage', dice: Number(oversizedDamage[1]), sides: Number(oversizedDamage[2]),
            bonus: Number(oversizedDamage[3] ?? 0), type: oversizedDamage[4],
          }} />
        </span>
        const dawnJavelin = namedSource === "Hunter's Dawn" ? { ...w, name: "Hunter's Dawn (Javelin)" } : undefined
        const dawnJavelinEntry = dawnJavelin && weaponEntry(entries, dawnJavelin.name, dawnJavelin.id)
        const stabbingWeapon = forms.length ? combinationWeaponForForm('Ranged') : w
        const stabbingEntry = forms.length && stabbingWeapon ? weaponEntry(entries, stabbingWeapon.name, stabbingWeapon.id) : a.entry
        const attached = w.attachedWeapon && weapons.find(weapon => weapon.attachedTo === w.id && weapon.name === w.attachedWeapon)
        const attackSummaries = [...(namedSource === 'Coldstar Pistols' && (!w.coldstarForm || w.coldstarForm === 'Paired')
          ? (['Flame', 'Frost'] as const).map(coldstarForm => {
            const formWeapon = { ...w, coldstarForm }
            return { form: `${coldstarForm} pistol`, weapon: effectiveWeapon(c, entries, formWeapon), attack: weaponAttack(c, entries, formWeapon) }
          })
          : forms.length
          ? (['Melee', 'Ranged'] as const).flatMap(form => {
            const formWeapon = combinationWeaponForForm(form)!
            const formAttack = weaponAttack(c, entries, formWeapon)
            const formEnhanced = effectiveWeapon(c, entries, formWeapon)
            return canThrowMelee(formAttack)
              ? [{ form: 'Melee', weapon: formEnhanced, attack: formAttack },
                { form: 'Thrown', weapon: formEnhanced, attack: weaponAttack(c, entries, formWeapon, { thrown: true }) }]
              : [{ form, weapon: formEnhanced, attack: formAttack }]
          })
          : namedSource === "Hunter's Dawn"
          ? [{ form: undefined, weapon: enhanced, attack: a },
            ...(dawnJavelin && dawnJavelinEntry ? [{ form: 'Ranged', weapon: effectiveWeapon(c, entries, dawnJavelin),
              attack: weaponAttack(c, entries, dawnJavelin) }] : [])]
          : canThrowMelee(a)
          ? [{ form: 'Melee', weapon: enhanced, attack: a },
            { form: 'Ranged', weapon: enhanced, attack: weaponAttack(c, entries, w, { thrown: true }) }]
          : !attached && canUseEmptyQuiver(c, a.entry)
          ? [{ form: 'Ranged', weapon: enhanced, attack: a },
            { form: 'Melee', weapon: enhanced, attack: weaponAttack(c, entries, w, { meleeBow: true }) }]
          : [{ form: undefined, weapon: enhanced, attack: a },
            ...(c.raging && activeFeatsNamed(c, 'Raging Thrower').length && a.thrownRange > 0
              ? [{ form: 'Thrown', weapon: enhanced, attack: weaponAttack(c, entries, w, { thrown: true }) }] : [])]),
          ...(attached ? [{ form: `${attached.name} Melee`, weapon: effectiveWeapon(c, entries, attached),
            attack: weaponAttack(c, entries, attached) }] : []),
          ...(!attached && stabbingWeapon && canUseStabbingShot(c, stabbingEntry)
            ? [{ form: 'Stabbing Shot Melee', weapon: effectiveWeapon(c, entries, stabbingWeapon),
              attack: weaponAttack(c, entries, stabbingWeapon, { stabbingShot: true }) }] : [])]
          .map(summary => {
            const boostDamage = boost && boostActive ? weaponBoostDamage(summary.attack.entry, summary.attack.traits) : undefined
            const damageParts = [
              ...damageRuneSummary(summary.weapon, summary.attack, entries, !!forms.length || card, true)
                .map(part => part.source === 'Pharasma (Moderate Boon)' ? { ...part, value: '1 vitality' } : part),
              ...upgradeDamageSummary(summary.attack),
              ...mechanicDamageSummary(c, w, summary.attack),
              ...(() => {
                const melee = !!summary.form?.endsWith('Melee') || !isRanged(summary.attack.entry)
                const sneak = sneakAttackerDamage(c, summary.attack, melee)
                return sneak.length ? sneak : slyStrikerDamage(c, entries, summary.attack, melee)
              })(),
              ...(boostDamage
                ? [{ source: 'Boost', value: boostDamage,
                  note: "Applies to the next damaging attack until the end of your next turn; don't double this damage on a critical hit." }] : []),
              ...(intensified ? [{ source: 'Intensified Element Stance', value: `${intensified.dice}d6 ${intensified.type} (conditional)`,
                note: `Only against ${intensified.targets}.` }] : []),
            ]
            return { ...summary,
            attackForm: (summary.form?.endsWith('Melee') ? 'Melee' : summary.form) ?? (summary.attack.entry
            ? isRanged(summary.attack.entry) ? 'Ranged' : 'Melee' : undefined),
            fulminatingShot: fulminatingShotDamage(c, summary.attack.entry),
            strikeNote: namedWeaponStrikeNote(summary.attack.entry), damageParts, damageRunes: mergePersistentDamage(damageParts) }
          }).sort((left, right) => Number(left.attackForm !== 'Melee') - Number(right.attackForm !== 'Melee'))
        const inlineRange = (summary: (typeof attackSummaries)[number]) =>
          summary.attack.range > 0 && (summary.attackForm === 'Ranged' || summary.attackForm === 'Thrown')
        const attackKind = (summary: (typeof attackSummaries)[number]) =>
          summary.attackForm === 'Melee' ? 'Melee' : summary.attackForm === 'Thrown'
            || summary.attackForm === 'Ranged' && (summary.attack.entry && !isRanged(summary.attack.entry)
              || summary.attack.traits.some(trait => /^thrown(?:\s|$)/i.test(trait))) ? 'Thrown'
            : summary.attackForm ? 'Ranged' : undefined
        const attackLine = (summary: (typeof attackSummaries)[number]) => {
          const areaTrait = summary.attack.traits.find(trait => /^area(?:\s|$)/i.test(trait.trim()))
          const attackRange = areaTrait && attackKind(summary) === 'Ranged'
            ? weaponArea(areaTrait, summary.attack.range) ?? (inlineRange(summary) ? summary.attack.range : undefined)
            : inlineRange(summary) ? summary.attack.range : undefined
          const criticalRoll = !!summary.attack.entry?.systems.includes('pf2e')
            || !!areaTrait && !!summary.attack.entry?.systems.includes('sf2e')
            || c.systems.includes('sf2e') && (summary.weapon.id.startsWith('sf2e:corpsefolk:') || isCorpsefolkKnife(summary.weapon.id))
          const tekko = /^tekko-kagi$/i.test(String(summary.attack.entry?.data.named_weapon_base ?? summary.attack.entry?.name ?? '').trim())
          const arcaneFists = c.systems.includes('pf2e') && c.level >= 5 && activeFeatsNamed(c, 'Arcane Fists').length > 0
            && String(summary.attack.entry?.data.weapon_group ?? '').trim().toLowerCase() === 'brawling'
          const dc = arcaneFists ? spellDifficultyClass(c, entries) : classDifficultyClass(c, entries)
          const corpsefolkBrawling = c.systems.includes('sf2e') && summary.attack.criticalSpecialization
            && (summary.weapon.id.startsWith('sf2e:corpsefolk:') || summary.attack.entry?.data.granted_by_feat === 'Bone Shards')
          const ownSpecialization = weaponCriticalSpecialization(c, summary.attack)
          const inheritedSpecialization = getSettings().attachedWeaponCriticalSpecialization && !!attached
            && summary.weapon.id === attached.id && !!a.entry && isRanged(a.entry)
            && /^(?:firearm|crossbow)$/i.test(String(a.entry.data.weapon_group ?? '').trim())
            && weaponCriticalSpecialization(c, a)
          const specialization = ownSpecialization || inheritedSpecialization
          const group = String(summary.attack.entry?.data.weapon_group ?? '').trim()
          const huntedSpecialization = !specialization && c.className === 'Ranger' && c.level >= 5
            && !c.huntPreyActive && ['Simple', 'Martial', 'Unarmed'].includes(weaponCategory(summary.attack.entry))
          const dcText = dc === undefined ? `save against your ${arcaneFists ? 'spell' : 'class'} DC` : `DC ${dc}`
          const diceCount = Number(/^(\d+)d/.exec(summary.attack.damage ?? '')?.[1] ?? 1)
          const grievous = summary.weapon.runes.some(rune => runeName(rune) === 'Grievous'
            && weaponRuneActive(entries, summary.weapon, rune))
          const groupEffects: Record<string, string> = {
            brawling: `Fortitude ${dcText}${grievous ? ' with a -4 circumstance penalty' : ''} or slowed 1 until the end of your next turn.`,
            firearm: `Fortitude ${dcText}${grievous ? ' with a -4 circumstance penalty' : ''} or stunned 1.`,
            sling: `Fortitude ${dcText} or stunned 1.`,
            flail: `Target is knocked prone unless it succeeds at a Reflex ${dcText}.`,
            hammer: `Target is knocked prone unless it succeeds at a Fortitude ${dcText}.`,
            axe: "Choose a creature adjacent to the target and within reach. If its AC is lower than your critical hit's attack roll result, it takes damage equal to one weapon damage die rolled (including striking dice); not doubled and no other bonuses or dice apply.",
            bomb: "Increase the bomb's splash radius (if any) to 10 feet.",
            bow: `If the target is adjacent to a surface, it is stuck to it and immobilized until it spends an Interact action to succeed at a DC ${grievous ? 20 : 10} Athletics check. Incorporeal and liquid creatures are unaffected.`,
            club: `Knock the target up to ${grievous ? 15 : 10} feet away from you (forced movement).`,
            pick: `The target takes ${2 * diceCount} additional damage.`,
            polearm: 'Move the target 5 feet in a direction of your choice (forced movement).',
            shield: grievous
              ? 'Knock the target up to 10 feet away (forced movement).'
              : 'Knock the target back 5 feet (forced movement).',
            spear: grievous ? 'The target is clumsy 1 for 2 rounds.' : 'The target is clumsy 1 until the start of your next turn.',
            sword: grievous
              ? 'The target is off-guard until the end of your next turn.'
              : 'The target is off-guard until the start of your next turn.',
          }
          const groupKey = group.toLowerCase()
          let specializationEffect = tekko || corpsefolkBrawling ? groupEffects.brawling : specialization ? groupEffects[groupKey] : undefined
          const avengerCondition = specializationEffect && (ownSpecialization ? avengerCriticalCondition(c, entries, summary.attack)
            : inheritedSpecialization && avengerCriticalCondition(c, entries, a))
          if (avengerCondition) specializationEffect = `If the target is off-guard: ${specializationEffect}`
          const groupEffect = [
            ...(specializationEffect ? [{ source: tekko || corpsefolkBrawling ? 'Brawling' : group, text: specializationEffect }] : []),
            ...(huntedSpecialization && groupEffects[groupKey]
              ? [{ source: group, text: `Against your hunted prey: ${groupEffects[groupKey]}` }] : []),
            ...(huntedSpecialization && /^(?:knife|dart|crossbow)$/i.test(group)
              ? [{ source: group, text: `Against your hunted prey: 1d${groupKey === 'crossbow' ? 8 : 6}${summary.attack.item > 0 ? `+${summary.attack.item}` : ''} persistent bleed damage.` }] : []),
            ...(summary.attack.entry?.id === 'pf2e:graft:venom-glands'
              ? [{ source: 'Venom Glands', text: 'The target is sickened 1.' }] : []),
          ]
          const knifeSpecialization = specialization && /^(?:knife|dart|crossbow)$/i.test(group)
          const criticalParts = [...summary.damageParts, ...(summary.attack.entry?.data.named_weapon_source === 'Bloodletting Kukri'
            ? [{ source: 'Bloodletting Kukri', value: '1d8 persistent bleed', note: 'Critical hit: 1d8 persistent bleed damage.' }]
            : summary.attack.entry?.data.named_weapon_source === "Tiger's Claw"
              ? [{ source: "Tiger's Claw", value: '1d6 persistent bleed', note: 'Critical hit: 1d6 persistent bleed damage.' }] : [])]
          const critical = weaponCriticalDetails(criticalParts, summary.attack.animalStrengthCritical, groupEffect,
            knifeSpecialization ? summary.attack.item : undefined, /^crossbow$/i.test(group) ? 8 : 6,
            summary.attack.entry?.data.named_weapon_source === 'Scalding Gauntlet')
          return <>
          <WeaponAttackBonuses label={`${displayName} ${summary.form ? `${summary.form} ` : ''}attack`} attack={summary.attack}
            kind={attackKind(summary)} range={attackRange}
            critical19={natural19Matters(c, entries, summary.weapon, summary.attack)} />
          {summary.attack.damage && <><br /><WeaponDamage name={`${displayName}${summary.form ? ` ${summary.form}` : ''}`} kind={attackKind(summary)}
            range={attackRange}
            value={summary.attack.damage} minimum={summary.attack.entry?.systems.includes('pf2e') ? 1 : undefined}
            scatter={!!summary.attack.entry?.systems.includes('pf2e') && summary.attack.traits.some(trait => /^scatter(?:\s|$)/i.test(trait))}
            extras={[...summary.damageRunes, ...(summary.fulminatingShot ? [{ source: 'Fulminating Shot', value: summary.fulminatingShot }] : []),
              ...(untamedPersistent ? [{ source: 'Persistent damage', value: untamedPersistent }] : [])]} />{summary.attack.propulsiveShield && <SourceNote
            source="Propulsive Shield" note="+1 damage per weapon damage die while the solar shield is raised." />}{!!summary.attack.telluricDamage && <SourceNote
            source="Telluric Power" note={`Includes +${summary.attack.telluricDamage} circumstance damage while you and your target stand on the same earth or stone surface. Circumstance bonuses do not stack.`} />}{summary.strikeNote && <SourceNote
            source={String(summary.attack.entry?.data.named_weapon_source ?? summary.attack.entry?.data.special_weapon_source)}
            note={summary.strikeNote} />}{summary.damageParts.map((rune, runeIndex) => rune.note
              && !['Riding Drake Support Benefit', 'Pharasma (Moderate Boon)', 'Spiral Athame', 'Astral (Greater)'].includes(rune.source)
              && !/\bcritical hit\b/i.test(rune.note)
              ? <SourceNote key={`${rune.source}:${runeIndex}`} source={rune.source} note={rune.note} inlineSource={rune.source === 'Gravity Weapon' || rune.source === 'Pharasma (Moderate Boon)'} /> : null)}
            {(critical || criticalRoll) && <SourceNote source="Critical"
              note={critical?.text ?? 'Critical damage'} showSourceInNote={false}>
              {criticalRoll ? <>
                <WeaponDamage name={displayName} value={summary.attack.damage} minimum={summary.attack.entry?.systems.includes('pf2e') ? 1 : undefined}
                  extras={[...criticalParts, ...(summary.fulminatingShot ? [{ source: 'Fulminating Shot', value: summary.fulminatingShot }] : []),
                    ...(untamedPersistent ? [{ source: 'Persistent damage', value: untamedPersistent }] : [])]}
                  critical={{ traits: summary.attack.traits, striking: summary.weapon.striking,
                    hands: weaponHands(entries, summary.weapon, c), animalStrength: summary.attack.animalStrengthCritical,
                    knifeBleed: knifeSpecialization ? summary.attack.item : undefined,
                    bleedSides: /^crossbow$/i.test(group) ? 8 : 6, pick: !!specialization && /^pick$/i.test(group) }} />
              </> : critical?.damageText}
              {!!critical?.effects.length && <> <br />Crit Effects:{critical.effects.map((effect, index) =>
                <Fragment key={`${effect.source}:${index}`}><br />{effect.source}: {effect.text}</Fragment>)}</>}
            </SourceNote>}</>}
        </>
        }
        const selectedDamageMode = !!w.weaponMode || modularDamageModes(a.entry).length > 0
        const activeRunes = forms.length ? w.runes : card
          ? enhanced.runes.filter(rune => weaponRuneApplies(entries, enhanced, rune)) : enhanced.runes
        const activeFreeRunes = freeRunes.filter((rune, index) =>
          (!(card || selectedDamageMode) || weaponRuneActive(entries, enhanced, rune.name))
          && freeRunes.findIndex(other => runeName(other.name) === runeName(rune.name)) === index)
        const weaponRuneEditor = !fixed && !upgradeWeapon && !solarCrystals && !(unarmed && handwraps?.kind === 'hardlight' && !iruxiGranted) && <Runes deferDetails={displayOnly}
          level={c.level} runes={displayOnly && inherited && handwraps?.kind !== 'hardlight' && handwraps
            ? handwraps.runes : displayOnly && (unarmed || linkedSource)
            ? activeRunes.filter(rune => !activeFreeRunes.some(free => runeBaseName(free.name) === runeBaseName(rune)))
            : livingWeapon ? shared.runes.filter((rune) => runeName(rune) !== 'Shifting').slice(0, maxPropertyRunes(shared.potency))
              : (forms.length ? w.runes : enhanced.runes).filter((rune) => rune !== blessed && (!freeShifting || rune !== 'Shifting')
                && (!displayOnly || !selectedDamageMode || weaponRuneActive(entries, enhanced, rune))
                && (!iruxiGranted || runeBaseName(rune) !== 'Astral')
                && (!decaying || runeBaseName(rune) !== 'Decaying')
                && (pathfinderTailblade || !gauntletRunes.some(grant => runeBaseName(grant) === runeBaseName(rune)))
                && !grantedWeaponRunes.some(grant => runeBaseName(grant) === runeBaseName(rune))
                && !builtIn?.runes.includes(rune))}
          entries={entries} options={unifiedBoss ? [] : displayOnly && inherited && handwraps?.kind !== 'hardlight'
            ? handwrapRuneOptions(c, entries).filter(rune => !blessed || runeBaseName(rune.name) !== runeBaseName(blessed))
            : unarmed || pathfinderTailblade || corpsefolkCreatedWeapon || linkedSource ? [] : eligibleWeaponRunes(entries, { ...w, runes: [...shared.runes, ...enhanced.runes] }).filter((rune) => (!freeShifting || rune.name !== 'Shifting')
            && !gauntletRunes.some(grant => runeBaseName(grant) === runeBaseName(rune.name)))}
          limit={unifiedBoss || sanguineBlade ? 0 : displayOnly && inherited && handwraps?.kind !== 'hardlight' && handwraps ? maxPropertyRunes(handwraps.potency, handwraps.material)
            : Math.max(0, (limitedGauntletRunes || namedSource === 'Serithtial' ? Math.min(4, propertyRuneLimit(enhanced.potency, enhanced.material))
            : propertyRuneLimit(enhanced.potency, enhanced.material))
            - (builtIn?.runes.length ?? 0) - grantedWeaponRunes.length - (limitedGauntletRunes ? gauntletRunes.length : 0))}
          freeRunes={displayOnly ? activeFreeRunes : freeRunes}
          armament={sanguineBlade || pathfinderTailblade ? undefined : !blessed && isBlessedArmament(c, entries, w) && displayOnly && inherited && handwraps?.kind !== 'hardlight' && handwraps ? {
            options: handwrapBlessedOptions(c, entries, handwraps.runes),
            onSelect: rune => save({ blessedArmament: { weaponId: HANDWRAPS.id, rune } }) }
            : !blessed && !unarmed && !corpsefolkCreatedWeapon && isBlessedArmament(c, entries, w) ? {
            options: blessedArmamentRuneOptions(c, entries).filter(rune => !enhanced.runes.some(existing => runeBaseName(existing) === runeBaseName(rune))
              && weaponRuneApplies(entries, enhanced, rune)),
            onSelect: rune => save({ blessedArmament: { weaponId: w.id, rune } }) } : undefined}
          source={linkedSource ? `Inherited from ${linkedSource.name}` : inherited ? `Inherited from ${handwrapItem.name}` : undefined}
          onChange={unifiedBoss ? undefined : displayOnly && inherited && handwraps?.kind !== 'hardlight' && handwraps
            ? runes => save(handwrapRuneChange(c, handwraps, runes))
            : unarmed || pathfinderTailblade || corpsefolkCreatedWeapon || linkedSource ? undefined : (runes) => update(w.id, { runes: [
            ...runes, ...w.runes.filter(rune => grantedWeaponRunes.some(grant => runeBaseName(grant) === runeBaseName(rune))),
            ...w.runes.filter(rune => namedSource === 'Shadowpiercer' && runeBaseName(rune) === 'Astral'
              && builtIn?.runes.some(built => runeBaseName(built) === 'Astral')),
            ...w.runes.filter(rune => (namedSource === 'Faultline Hammer' || namedSource === 'Stoneraiser Javelin')
              && builtIn?.runes.some(built => runeBaseName(built) === runeBaseName(rune))),
          ] })} />
        const combinationControl = activeCombinationForm && <label title="Changing combination forms uses an Interact action."
          onClick={event => event.stopPropagation()}>
          <ActionIcon actions="Single Action" />
          <select aria-label={`Combination form: ${displayName}`} value={activeCombinationForm} onChange={event => {
            const form = event.target.value
            const nextWeapon = form === 'Melee' || form === 'Ranged' ? combinationWeaponForForm(form) : undefined
            if ((form !== 'Melee' && form !== 'Ranged') || form === activeCombinationForm
              || !nextWeapon || !canUseCombinationForm(form)) return
            update(w.id, { combinationForm: form, handsHeld: nextWeapon.handsHeld })
          }}>
            {(['Melee', 'Ranged'] as const).map(form => <option key={form} value={form}
              disabled={form !== activeCombinationForm && !canUseCombinationForm(form)}>{form}</option>)}
          </select>
        </label>
        const modularModes = modularDamageModes(a.entry)
        const modularMode = modularModes.find(mode => mode.id === w.weaponMode) ?? modularModes[0]
        const modularControl = modularMode && <label title="Changing modular configurations uses an Interact action."
          onClick={event => event.stopPropagation()}>
          <ActionIcon actions="Single Action" />
          <select aria-label={`Modular damage: ${displayName}`} value={modularMode.id} onChange={event => {
            if (modularModes.some(mode => mode.id === event.target.value)) update(w.id, { weaponMode: event.target.value })
          }}>
            {modularModes.map(mode => <option key={mode.id} value={mode.id}>
              {mode.damageType[0].toUpperCase() + mode.damageType.slice(1)}
            </option>)}
          </select>
        </label>
        const equippedControl = !fixedEquipped && <label onClick={event => event.stopPropagation()} title={legacyPouchWeapon
          ? 'Retrieve this weapon from your cheek pouch first.' : cannotEquip
          ? hands === undefined || unknownHands ? 'Weapon hands unavailable; sync weapon content or unequip the unknown weapon.' : undefined
          : undefined}>
          <input type="checkbox" aria-label={`Equipped ${displayName}`} checked={equipped}
            disabled={cannotEquip}
            onChange={event => {
              if (event.target.checked && cannotEquip) return
              if (shieldSource) save(shieldEquipChange(c, shieldSource, event.target.checked))
              else update(w.id, { stowed: !event.target.checked, ...(event.target.checked ? { cheekStored: false, cheekHolstered: false } : {}) })
            }} /> Equipped
        </label>
        const earthbreaker = /^earthbreaker$/i.test(String(a.entry?.data.named_weapon_base ?? a.entry?.name ?? ''))
        const handsControl = !linkedSource && !shieldSource && hands !== 0 && a.entry && weaponCanUseTwoHands(a.entry)
          && (hands === 2 || unknownHands || handsUsed - (equipped ? hands ?? 0 : 0) + 2 <= handLimit) && <label onClick={event => event.stopPropagation()}>Hands{' '}
            <select aria-label={`Hands: ${displayName}`} value={hands ?? 1}
              onChange={event => {
                const next = Number(event.target.value) as 1 | 2
                if (next !== 1 && next !== 2
                  || equipped && next > (hands ?? 0) && (unknownHands || handsUsed - (hands ?? 0) + next > handLimit)) return
                update(w.id, { handsHeld: next })
              }}>
              <option value={1}>{bowGrip ? '1 (hold)' : '1'}</option>
              <option value={2} disabled={equipped && (unknownHands || handsUsed - (hands ?? 0) + 2 > handLimit)}>{bowGrip ? '2 (shoot)' : '2'}</option>
            </select>
          </label>
        const livingWeaponControl = canUseLivingWeapon && <label onClick={event => event.stopPropagation()}>
          <input type="checkbox" aria-label="Living Weapon: grant Shifting rune" checked={!!w.livingWeapon}
            onChange={event => update(w.id, { livingWeapon: event.target.checked })} /> Living Weapon
        </label>
        const equipControls = <>
            {namedSource === 'Briar' && !getSettings().briarMaxSharpness && <label>Sharpness Points{' '}
              <input aria-label="Briar Sharpness Points" type="number" min={0} max={BRIAR_MAX_SHARPNESS} step={1} value={briarSharpnessPoints(w.briarSharpness)}
                onChange={event => {
                  const points = event.target.valueAsNumber
                  if (Number.isSafeInteger(points) && points >= 0) update(w.id, { briarSharpness: briarSharpnessPoints(points) })
                }} />
            </label>}
            {namedSource === 'Azlanti Diamond' && <label>Bond duration{' '}
              <select aria-label="Azlanti Diamond bond duration" value={w.azlantiBond ?? 0}
                onChange={event => {
                  const value = Number(event.target.value)
                  if (value === 0 || value === 1 || value === 2) update(w.id, { azlantiBond: value })
                }}>
                <option value={0}>Less than 1 year</option><option value={1}>1 year</option><option value={2}>2+ years</option>
              </select>
            </label>}
            {namedSource === 'Coldstar Pistols' && <label>Form{' '}<ActionIcon actions="Single Action" />
              <select aria-label="Coldstar Pistols form" value={w.coldstarForm ?? 'Paired'} onChange={event => {
                const form = event.target.value
                if (form !== 'Paired' && form !== 'Flame' && form !== 'Frost' && form !== 'Merged') return
                if (equipped && (unknownHands || handsUsed - (hands ?? 0) + (form === 'Paired' ? 2 : 1) > handLimit)) return
                update(w.id, { coldstarForm: form, handsHeld: undefined })
              }}>
                <option value="Paired" disabled={equipped && (unknownHands || handsUsed - (hands ?? 0) + 2 > handLimit)}>Paired pistols (2 hands)</option>
                <option value="Flame">Flame pistol</option><option value="Frost">Frost pistol</option><option value="Merged">Merged (120 ft.)</option>
              </select>
            </label>}
            {a.entry?.weaponModes && a.entry.weaponModes.length > 1
              && !(crimsonClawModes && crimsonClawUsesVersatileSlashing(c, entries, w)) && (crimsonClawModes
              ? <label><input type="checkbox" aria-label={`Crimson Claw mode: ${displayName}`}
                checked={crimsonClawModes.selected.id === crimsonClawModes.fire.id}
                onChange={event => update(w.id, { weaponMode: event.target.checked
                  ? crimsonClawModes.fire.id : crimsonClawModes.slashing.id })} />
                {' '}{crimsonClawModes.selected.id === crimsonClawModes.fire.id ? 'Fire' : 'Slashing'}{' '}
                <ActionIcon actions="Single Action" />
              </label>
              : <label title="Changing modes uses an Interact action. Powered attacks still require ammunition or charges.">Mode{' '}
                <ActionIcon actions="Single Action" />
                <select aria-label={`Mode: ${displayName}`} value={w.weaponMode ?? a.entry.weaponModes[0].id} onChange={event => {
                  if (a.entry?.weaponModes?.some(mode => mode.id === event.target.value)) update(w.id, { weaponMode: event.target.value })
                }}>
                  {w.weaponMode && !a.entry.weaponModes.some(mode => mode.id === w.weaponMode)
                    && <option value={w.weaponMode} disabled>Saved mode unavailable; showing first mode</option>}
                  {a.entry.weaponModes.map(mode => <option key={mode.id} value={mode.id}>
                    {mode.damageType[0].toUpperCase() + mode.damageType.slice(1)}{mode.traits.some(trait => /^powered$/i.test(trait)) ? ' (powered)'
                      : mode.traits.some(trait => /^analog$/i.test(trait)) ? ' (analog)' : ''}
                  </option>)}
                </select>
              </label>)}
            {!earthbreaker && handsControl}
        </>
        const abilities = namedWeaponAbilities(a.entry)
        const dailyActivation = namedSource === "Shadow's Heart"
          ? { name: 'Shadow Duplicate', field: 'shadowDuplicateSpent' as const }
          : namedSource === "Hunter's Anthem" ? { name: 'Song of the Bow', field: 'songOfTheBowSpent' as const }
          : namedSource === "Ugly Cute's Gift" ? { name: "Ugly Cute's Favor", field: 'uglyCuteFavorSpent' as const }
          : namedSource === 'Skeletal Claw' ? { name: 'Bolster Undead', field: 'skeletalClawSpent' as const }
          : namedSource === 'Bloody Fang' ? { name: 'Sweeping Slash', field: 'sweepingSlashSpent' as const }
          : namedSource === "Clear Cutter's Hatchet" ? { name: 'Mow Down', field: 'mowDownSpent' as const } : undefined
        const dawnMatch = /^(\d+)d(\d+)([+-]\d+)?/.exec(a.damage)
        const dawnDamage = dawnMatch ? { dice: Number(dawnMatch[1]), sides: Number(dawnMatch[2]), bonus: Number(dawnMatch[3] ?? 0) } : undefined
        const ashenParts = attackSummaries.flatMap(summary => summary.damageParts)
          .filter(part => part.source === 'Ashen' || part.source === 'Ashen (Greater)')
        const ashenInfo = ashenParts.length > 0 && <details>
          <summary>Ashen</summary>
          <p>{ashenEffect(ashenParts.some(part => part.source === 'Ashen (Greater)'))}</p>
        </details>
        const namedWeaponNotes = <>
          {namedSource === 'Serithtial' && w.stowed && <small>Stowed form: Bastard Sword. Selected blade form resumes when wielded.</small>}
          {namedSource === 'Debilitating Dart' && <details>
            <summary>Debilitating</summary>
            <p>{DEBILITATING_DART_EFFECT}</p>
          </details>}
          {namedSource === 'Calamity' && <SourceNote source="Calamity" note="Gains Sweep against creatures larger than you." />}
          {namedSource === 'Lamentation of the Faithless' && <DamageRoll name="Lamentation of the Faithless healing" toggleResult
            damage={{ label: 'Healing', dice: 1, sides: 12, type: 'HP' }} />}
          {namedSource === 'Cinderclaw Gauntlet' && <DamageRoll name="Cinderclaw critical hit" actions="Reaction" showFormula toggleResult resultOnButton omitDamageLabel
            damage={{ label: 'Fire', dice: 1, sides: 6, type: 'fire' }} />}
          {/^Skyrider Sword(?: \(Greater\))?$/.test(namedSource) && w.skyriderFlightActive && canRideSkyrider(c, entries) && weaponHeld(c, entries, w)
            && <SourceNote source="Skyrider Sword" note="While riding, Strike with this weapon only through its Flying Strike activation." />}
          {a.entry?.data.named_weapon_rules_missing && <small role="status">Named weapon enhancement details unavailable. Configure its runes and consult the item rules.</small>}
          {String(a.entry?.data.named_weapon_source ?? '').startsWith('Wintershot') && abilities.every(ability => ability.name === 'Summary' || ability.name === 'Senses')
            && <small role="status">Wintershot activation details unavailable. Sync content or open its item description.</small>}
          {abilities.filter(ability => ability.name !== 'Summary' || ['Spiral Athame', 'Bloodstride Blade', 'Crimson Bluff', 'Fleshrender'].includes(namedSource))
            .sort((a, b) => a.name.localeCompare(b.name)).map(ability => <details key={ability.name}>
            <summary>{namedSource === 'Stoneraiser Javelin' && ability.name === 'Raise Stalagmites'
              ? <span className="named-weapon-activation-heading">{ability.name} <ActionIcon actions={ability.actions} />
                <span className="focus-tracker" role="group" aria-label={`${slots.filter(({ weapon, index }) =>
                  !stoneraiserSpent(weapon, index)).length} of ${quantity} uses remaining`}
                  onClick={event => event.stopPropagation()}>
                  {slots.map(({ weapon, index }, position) => {
                    const spent = stoneraiserSpent(weapon, index)
                    return <button key={`${weapon.id}:${index}`} type="button" className="focus-point" aria-pressed={!spent}
                      aria-label={`${spent ? 'Restore' : 'Spend'} Stoneraiser Javelin use ${position + 1}`}
                      onClick={() => updateStoneraiserUse(weapon, index, !spent)} />
                  })}
                </span>
              </span> : dailyActivation && ability.name === dailyActivation.name
                ? <span className="named-weapon-activation-heading">{ability.name} <ActionIcon actions={ability.actions} />
                  <span className="focus-tracker" role="group"
                    aria-label={`${slots.filter(({ weapon, index }) => !weapon[dailyActivation.field]?.includes(index)).length} of ${quantity} ${dailyActivation.name} uses remaining`}
                    onClick={event => event.stopPropagation()}>
                    {slots.map(({ weapon, index }, position) => {
                      const spent = weapon[dailyActivation.field]?.includes(index) ?? false
                      return <button key={`${weapon.id}:${index}`} type="button" className="focus-point" aria-pressed={!spent}
                        aria-label={`${spent ? 'Restore' : 'Spend'} ${dailyActivation.name} use ${position + 1}`}
                        onClick={() => update(weapon.id, { [dailyActivation.field]: spent
                          ? (weapon[dailyActivation.field] ?? []).filter(value => value !== index) : [...(weapon[dailyActivation.field] ?? []), index] })} />
                    })}
                  </span>
                </span> : <>{ability.name} <ActionIcon actions={ability.actions} /></>}
              {namedSource === "Shadow's Heart" && ability.name === 'Shadow Duplicate'
                && <span onClick={event => event.stopPropagation()}>
                  <AttackRollButton label="Shadow Duplicate attack" bonus={28} penalties={[0]} kind="Melee" />
                  <DamageRoll name="Shadow Duplicate" toggleResult resultOnButton omitDamageLabel
                    damage={{ label: 'Damage', dice: 3, sides: 6, bonus: 16, type: 'slashing' }} />
                </span>}
              {namedSource === "Hunter's Anthem" && ability.name === 'Song of the Bow'
                && <span onClick={event => event.stopPropagation()}>
                  <DamageRoll name="Song of the Bow" toggleResult resultOnButton omitDamageLabel
                    damage={{ label: 'Damage', dice: 5, sides: 10, type: 'sonic' }} />
                </span>}
              {namedSource === "Hunter's Dawn" && ability.name === 'Activation 1' && dawnDamage
                && <span onClick={event => event.stopPropagation()}><MultipleDamageRoll name="Hunter's Dawn javelin"
                  actions={ability.actions ?? 'Single Action'} damages={[
                    { label: 'Javelin', dice: dawnDamage.dice, sides: 6, bonus: dawnDamage.bonus, type: 'piercing' },
                    { label: 'Gazelle', dice: 2, sides: 6, bonus: dawnDamage.bonus, type: 'piercing' }]} /></span>}
              {namedSource === "Hunter's Dawn" && ability.name === 'Activation 3'
                && <span onClick={event => event.stopPropagation()}><DamageRoll name="Hunter's Dawn fire" actions={ability.actions ?? 'Single Action'}
                  toggleResult damage={{ label: 'Fire', dice: 6, sides: 6, type: 'fire' }} /></span>}
              {namedSource === 'Stoneraiser Javelin' && ability.name === 'Raise Stalagmites' && <span onClick={event => event.stopPropagation()}>
                <DamageRoll name="Stoneraiser Javelin stalagmites" toggleResult resultOnButton omitDamageLabel
                  damage={{ label: 'Damage', dice: 4, sides: 4, type: 'piercing' }} />
              </span>}
              {namedSource === "Clear Cutter's Hatchet" && ['Mow Down', 'Slash and Burn'].includes(ability.name)
                && <span onClick={event => event.stopPropagation()}><DamageRoll name={ability.name} toggleResult resultOnButton omitDamageLabel
                  damage={ability.name === 'Mow Down'
                    ? { label: 'Damage', dice: 5, sides: 6, type: 'slashing' }
                    : { label: 'Damage', dice: 1, sides: 10, type: 'persistent fire' }} /></span>}
              {namedSource === 'Bloody Fang' && ability.name === 'Sweeping Slash'
                && <span onClick={event => event.stopPropagation()}>
                  <DamageRoll name="Sweeping Slash" toggleResult resultOnButton omitDamageLabel showFormula
                    damage={{ label: 'Damage', dice: 15, sides: 6, type: 'slashing',
                      additional: { dice: 1, sides: 6, type: 'persistent bleed' }, note: 'Persistent bleed on a failed save' }} />
                </span>}
              {namedSource === 'Blade of the Black Sovereign' && ability.name === 'Electric Arc'
                && <span onClick={event => event.stopPropagation()}><DamageRoll name="Electric Arc" toggleResult resultOnButton omitDamageLabel
                  damage={spellDamage('Electric Arc', 8)[0]} /></span>}
              {namedSource === 'Calamity' && ability.name === 'Shatter Legions' && <span onClick={event => event.stopPropagation()}>
                <DamageRoll name="Calamity Shatter Legions" actions="Two Actions" toggleResult
                  damage={{ label: 'Piercing', dice: 4, sides: 12, type: 'piercing' }} />
              </span>}
              {namedSource === 'Blood-Drinker' && ability.name === 'Wall of Sabers' && <span onClick={event => event.stopPropagation()}>
                <MultipleDamageRoll name="Wall of Sabers" actions="Two Actions" damages={[
                  { label: 'Slashing', dice: 10, sides: 6, type: 'slashing' },
                  { label: 'Persistent bleed', dice: 4, sides: 6, type: 'persistent bleed' }]} />
              </span>}
              {namedSource === 'Gearblade' && ability.name === 'Grinding Disarm' && <span onClick={event => event.stopPropagation()}>
                <DamageRoll name="Gearblade failure" actions="Reaction" toggleResult
                  damage={{ label: 'Failure', dice: 3, sides: 12, type: 'bludgeoning' }} />
                <DamageRoll name="Gearblade critical failure" actions="Reaction" toggleResult
                  damage={{ label: 'Critical failure', dice: 6, sides: 12, type: 'bludgeoning' }} />
              </span>}
              {namedSource === 'Thundering Fury Dadao' && ability.name === 'Thunder Dance' && <label onClick={event => event.stopPropagation()}>
                {' '}<input type="checkbox" aria-label="Thunder Dance active" checked={!!w.thunderDanceActive}
                  disabled={!w.thunderDanceActive && !weaponHeld(c, entries, w)}
                  onChange={event => update(w.id, { thunderDanceActive: event.target.checked })} /> Active
              </label>}
              {namedSource === "Ugly Cute's Gift" && ability.name === "Ugly Cute's Favor" && <label onClick={event => event.stopPropagation()}>
                {' '}<input type="checkbox" aria-label="Ugly Cute's Favor active" checked={!!w.uglyCuteFavorActive}
                  disabled={!w.uglyCuteFavorActive && (!!w.uglyCuteFavorSpent?.includes(0) || !weaponHeld(c, entries, w))}
                  onChange={event => update(w.id, { uglyCuteFavorActive: event.target.checked,
                    ...(event.target.checked ? { uglyCuteFavorSpent: [...new Set([...(w.uglyCuteFavorSpent ?? []), 0])] } : {}) })} /> Active
              </label>}
              {/^Skyrider Sword(?: \(Greater\))?$/.test(namedSource) && ability.name === 'Flight' && <label onClick={event => event.stopPropagation()}>
                {' '}<input type="checkbox" aria-label="Skyrider flight active" checked={!!w.skyriderFlightActive}
                  disabled={!w.skyriderFlightActive && (!weaponHeld(c, entries, w) || !canRideSkyrider(c, entries))}
                  onChange={event => update(w.id, { skyriderFlightActive: event.target.checked })} /> Active
              </label>}
              {namedSource === 'Briar' && ability.name === 'Oaken Resilience' && <label onClick={event => event.stopPropagation()}>
                {' '}<input type="checkbox" aria-label="Briar Oaken Resilience active" checked={!!w.briarOakenResilienceActive}
                  onChange={event => update(w.id, { briarOakenResilienceActive: event.target.checked })} /> Active
              </label>}
              {namedSource === "South Wind's Scorch Song" && ability.name === 'Warming Zephyr' && <label onClick={event => event.stopPropagation()}>
                {' '}<input type="checkbox" aria-label="Warming Zephyr active" checked={!!w.warmingZephyrActive}
                  disabled={!w.warmingZephyrActive && !weaponHeld(c, entries, w)}
                  onChange={event => update(w.id, { warmingZephyrActive: event.target.checked })} /> Active
              </label>}
              {namedSource === 'Faultline Hammer' && ability.name === 'Create Faultline' && <>
                <span className="focus-tracker" role="group" aria-label={`${w.faultlineUsed ? 0 : 1} of 1 Create Faultline uses remaining`}
                  onClick={event => event.stopPropagation()}>
                  <button type="button" className="focus-point" aria-pressed={!w.faultlineUsed}
                    aria-label={`${w.faultlineUsed ? 'Restore' : 'Spend'} Create Faultline use`}
                    onClick={() => update(w.id, { faultlineUsed: !w.faultlineUsed })} />
                </span>
                <label onClick={event => event.stopPropagation()}>{' '}
                  <input type="checkbox" aria-label="Create Faultline active" checked={!!w.faultlineActive}
                    disabled={!w.faultlineActive && !weaponHeld(c, entries, w)}
                    onChange={event => update(w.id, { faultlineActive: event.target.checked })} /> Active
                </label>
              </>}
            </summary>
            {ability.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </details>)}
        </>
        const removeWeapon = !attachmentSource && !additionalWeapons.some(extraWeapon => extraWeapon.id === w.id)
          && !isLockedWeapon(c, w.name, entries, w.id) && <button type="button" className="spell-remove"
            aria-label={`Remove ${displayName}`} title="Remove"
            onClick={() => confirmRemoval(`weapon "${displayName}"`, () => {
              const last = members[members.length - 1]
              const count = weaponStackQuantity(last)
              if (count > 1) update(last.id, { quantity: count - 1,
                thrownSpent: (last.thrownSpent ?? []).filter(index => index < count - 1),
                stoneraiserSpent: (last.stoneraiserSpent ?? []).filter(index => index < count - 1),
                ...(last.songOfTheBowSpent ? { songOfTheBowSpent: last.songOfTheBowSpent.filter(index => index < count - 1) } : {}),
                ...(last.mowDownSpent ? { mowDownSpent: last.mowDownSpent.filter(index => index < count - 1) } : {}),
                ...(last.sweepingSlashSpent ? { sweepingSlashSpent: last.sweepingSlashSpent.filter(index => index < count - 1) } : {}),
                ...(last.shadowDuplicateSpent ? { shadowDuplicateSpent: last.shadowDuplicateSpent.filter(index => index < count - 1) } : {}),
                ...(last.skeletalClawSpent ? { skeletalClawSpent: last.skeletalClawSpent.filter(index => index < count - 1) } : {}),
                ...(last.uglyCuteFavorSpent ? { uglyCuteFavorSpent: last.uglyCuteFavorSpent.filter(index => index < count - 1) } : {}) })
              else saveWeapons(weapons.filter(x => x.id !== last.id),
                { ...(c.mechanicEnduringMod?.kind === 'weapon' && c.mechanicEnduringMod.item === last.id ? setEnduringMod(c) : {}),
                  ...clearItemGlitching(c, 'weapon', last.id) })
            })}>×</button>
        const upgradesEditor = upgradeWeapon && a.entry && !linkedSource ? (
          <WeaponUpgrades entries={entries} weapon={a.entry} upgrades={w.upgrades ?? []}
                effectiveUpgrades={a.upgrades}
                limit={augmentationUpgradeSlots(c, a.entry) !== undefined
                  ? augmentationUpgradeSlots(c, a.entry)! + (/^(?:Predator Teeth|Vampiric Teeth|Venom Spur|Bone Blade(?: twin \d)?)$/.test(String(a.entry.data.augmentation)) ? [] : a.upgrades).filter(upgrade => !(w.upgrades ?? []).includes(upgrade.id)
                    && /^(?:Grappling Module|Protection Grid|Shoving Module)$/.test(upgrade.name.replace(/\s*\([^)]*\)$/, ''))).length
                  : (typeof a.entry.data.upgrade_slots === 'number' ? Math.max(0, a.entry.data.upgrade_slots - (a.entry.data.raptorial_edge ? 1 : 0)) : undefined)}
                raptorialEdgeUpgrade={a.entry.data.raptorial_edge ? {
                  checked: raptorialEdgeImproved(c, w),
                  disabled: getSettings().automaticSfWeaponUpgrades && c.level >= 15,
                  onChange: improved => update(w.id, { raptorialImproved: improved }),
                } : undefined}
                onChange={upgrades => update(w.id, { upgrades })} />
        ) : null
        if (displayOnly) return <div key={w.id} className="gear-card">
          <div className="weapon-offense-header">
            <strong><EntryDescription name={annotatedName} entry={witchAttackEntry(c, entries, w.id, a.entry)} deferDetails
              buttonSuffix={weaponEquipped(c, entries, w) && hasInvestedTrait(c, a.entry) ? ' (Invested)' : undefined} className="equipment-name" /></strong>
            {thrownPips}{stackCount}{combinationControl}{modularControl}{equippedControl}{livingWeaponControl}{earthbreaker && handsControl}
            {w.id === OVERSIZED_THROW.id ? oversizedAction : a.entry?.id === OFFENSIVE_DEFENSE_WEAPON_ID && <> <ActionIcon entry={a.entry} /></>}
            {c.hardpointWeaponId === w.id && hardpointWeaponEligible(c, entries, w) && weaponHeld(c, entries, w)
              && <SourceNote inlineSource={false} source="Hardpoint" note="Integrated weapon: cannot be disarmed, dropped, or stolen until stowed." />}
            {equipControls}
            {removeWeapon}
          </div>
          {cannotEquip && (legacyPouchWeapon || hands === undefined || unknownHands)
            && <small>{legacyPouchWeapon ? 'Retrieve this weapon from your cheek pouch first.' : 'Weapon hands unavailable.'}</small>}
          {attackSummaries.map(summary => <div key={summary.form ?? 'weapon'}>
            <small>{attackLine(summary)}</small>
            <WeaponTraits attack={summary.attack} entries={entries} boost={boost} tags={weaponTags} melee={summary.attackForm === 'Melee'} />
          </div>)}
          {(a.criticalNote || typeof a.entry?.data.form_effect === 'string' && a.entry.data.form_effect) && <small>
            {a.criticalNote && a.criticalNoteSource && <SourceNote source={a.criticalNoteSource} note={a.criticalNote} inlineSource={false} />}
            {typeof a.entry?.data.form_effect === 'string' && a.entry.data.form_effect && <SourceNote source="Untamed Form" note={a.entry.data.form_effect} inlineSource={false} />}
          </small>}
          {a.areaAttacks.map(area => <small key={area.name}>{area.name}: DC {area.dc} Reflex, {area.shape}
            <SourceNote source={a.entry?.id === OFFENSIVE_DEFENSE_WEAPON_ID ? 'Offensive Defense' : 'Suppressing Fire / Primary Target'} note={area.note} /></small>)}
          {capacity > 0 && <small>{loaded}/{capacity} loaded</small>}
          {weaponRuneEditor || !upgradeWeapon && !fixed && <Runes
            runes={activeRunes.filter(rune => !activeFreeRunes.some(free => runeBaseName(free.name) === runeBaseName(rune)))}
            entries={entries} options={[]} limit={0} freeRunes={activeFreeRunes} level={c.level} deferDetails
            source={linkedSource ? `Inherited from ${linkedSource.name}` : unarmed ? `Inherited from ${handwrapItem.name}` : undefined} />}
          {!solarCrystals && upgradesEditor || <AttackUpgrades attack={a} />}
          {ashenInfo}
          {namedSource !== 'Serithtial' && namedWeaponNotes}
          {attackSummaries.map(summary => summary.attack.range > 0 && !inlineRange(summary) && !summary.attack.traits.some(trait => /^thrown(?:\s|$)/i.test(trait.trim()))
            && <small key={`${summary.form ?? 'weapon'}-range`}>{summary.form ? `${summary.form} range` : 'Range'} {summary.attack.range} feet</small>)}
        </div>
        return (
          <details key={w.id} className="gear-card" aria-label={displayName} open={!c.collapsedWeaponIds?.includes(w.id)} onToggle={event => {
            if (event.target !== event.currentTarget) return
            const collapsed = c.collapsedWeaponIds ?? []
            if (event.currentTarget.open === !collapsed.includes(w.id)) return
            save({ collapsedWeaponIds: event.currentTarget.open ? collapsed.filter(id => id !== w.id) : [...collapsed, w.id] })
          }}>
            <summary><strong><EntryDescription name={annotatedName} entry={witchAttackEntry(c, entries, w.id, a.entry)}
              buttonSuffix={weaponEquipped(c, entries, w) && hasInvestedTrait(c, a.entry) ? ' (Invested)' : undefined} className="equipment-name" /></strong>{thrownPips}{stackCount}{combinationControl}{modularControl}{equippedControl}{livingWeaponControl}{earthbreaker && handsControl}{oversizedAction}
              {attackSummaries.length > 1 ? <div className="weapon-form-summaries">
                {attackSummaries.map(summary => <div key={summary.form ?? 'weapon'}>
                  <small>{attackLine(summary)}</small>
                  <div onClick={event => event.stopPropagation()}>
                    <WeaponTraits attack={summary.attack} entries={entries} boost={boost} tags={weaponTags} melee={summary.attackForm === 'Melee'} />
                  </div>
                </div>)}
              </div> : <small>{attackLine(attackSummaries[0])}</small>}
              {(a.criticalNote || typeof a.entry?.data.form_effect === 'string' && a.entry.data.form_effect) && <small>
                {a.criticalNote && a.criticalNoteSource && <SourceNote source={a.criticalNoteSource} note={a.criticalNote} inlineSource={false} />}
                {typeof a.entry?.data.form_effect === 'string' && a.entry.data.form_effect && <SourceNote source="Untamed Form" note={a.entry.data.form_effect} inlineSource={false} />}
              </small>}{capacity > 0 && <small> · {loaded}/{capacity} loaded</small>}</summary>
            <div className="row">{equipControls}</div>
            {isCorpsefolkKnife(w.id) && activeFeatsNamed(c, 'Creative Combat').length > 0 && <label>
              <input type="checkbox" aria-label={`Creative Combat: ${displayName}`} checked={!!w.creativeCombat}
                onChange={event => update(w.id, { creativeCombat: event.target.checked })} /> Apply Creative Combat
            </label>}
            {!attachmentSource && !hasBuiltInReinforcedStock(w) && (canAttachWeapon(entries, w) || w.attachedWeapon)
              && <select aria-label={`Attached weapon: ${displayName}`} value={w.attachedWeapon ?? ''}
                onChange={event => {
                  const value = event.target.value
                  if (value !== '' && value !== 'Bayonet' && value !== 'Reinforced Stock') return
                  const apply = () => update(w.id, { attachedWeapon: value || undefined })
                  if (w.attachedWeapon && value !== w.attachedWeapon) confirmRemoval(`attached weapon "${w.attachedWeapon}"`, apply)
                  else apply()
                }}>
                <option value="">None</option>
                {!canAttachWeapon(entries, w) && w.attachedWeapon && <option value={w.attachedWeapon} disabled>{w.attachedWeapon} (unavailable)</option>}
                {canAttachWeapon(entries, w) && <><option value="Bayonet">Bayonet</option>
                  <option value="Reinforced Stock">Reinforced Stock</option></>}
              </select>}
            {capacity > 0 && <div className="row" role="group" aria-label={`${displayName} ammunition`}>
              <button type="button" aria-label={`Decrease ${displayName} loaded ammunition`} disabled={loaded === 0}
                onClick={() => update(w.id, { capacityLoaded: loaded - 1 })}>−</button>
              <span>Loaded {loaded} / {capacity}</span>
              <button type="button" aria-label={`Increase ${displayName} loaded ammunition`} disabled={loaded === capacity}
                onClick={() => update(w.id, { capacityLoaded: loaded + 1 })}>+</button>
            </div>}
              {gauntlet && !gauntlet.locked && w.id === GAUNTLET.id && <label>Armor gauntlet{' '}
              <select aria-label="Armor gauntlet" value={gauntlet.name} onChange={(e) => {
                const choice = ARMOR_GAUNTLETS.find((name) => name === e.target.value)
                if (choice) save({ armors: ownedArmors(c, entries).map((armor) => armor.id === gauntlet.armor.id ? { ...armor, gauntlet: choice } : armor) })
              }}>
                {[...ARMOR_GAUNTLETS].sort((a, b) => a.localeCompare(b)).map((name) => <option key={name}>{name}</option>)}
              </select>
            </label>}
            {a.entry && !grantedClanWeapon && <GearAccess c={c} entries={entries} entry={a.entry} save={save} />}
            {attackSummaries.filter(summary => summary.attack.areaAttacks.length > 0 || attackSummaries.length === 1).map(summary =>
              <div key={summary.form ?? 'weapon'} className="col">
                {summary.form && summary.attack.areaAttacks.length > 0 && <strong>{summary.form}</strong>}
                {summary.attack.areaAttacks.map(area => <small key={area.name}>{area.name}: DC {area.dc} Reflex, {area.shape}
                  <SourceNote source={summary.attack.entry?.id === OFFENSIVE_DEFENSE_WEAPON_ID ? 'Offensive Defense' : 'Suppressing Fire / Primary Target'} note={area.note} /></small>)}
                {attackSummaries.length === 1 && <WeaponTraits attack={summary.attack} entries={entries} boost={boost} tags={weaponTags} melee={summary.attackForm === 'Melee'} />}
              </div>)}
            {!solarCrystals && !(upgradeWeapon && a.entry && !linkedSource) && <AttackUpgrades attack={a} />}
            {ashenInfo}{namedWeaponNotes}
            {haft && <>
              {canBeLivingWeapon(c, entries, haft) && <label>
                <input type="checkbox" aria-label={`Living Weapon: inherited from ${haft.name}`}
                  checked={inheritedLivingWeapon} disabled /> Living Weapon
              </label>}
              {haftStrikerWeapons(c, entries).length > 1 && <span>Haft weapon{' '}
                <SearchableSelect aria-label="Haft weapon" value={haft.id} onChange={(e) => save({ haftStrikerWeaponId: e.target.value })}>
                  {haftStrikerWeapons(c, entries).sort((a, b) => a.name.localeCompare(b.name)).map((weapon) => <option key={weapon.id} value={weapon.id}>{weapon.name}</option>)}
                </SearchableSelect>
              </span>}
            </>}
            {automaticAxeScaling(c, w) && (/^orc necksplitter$/i.test(w.name)
              || c.level >= 18 && enhanced.material === 'Orichalcum') ? null
              : shieldSource ? null : fixed ? enhanced.material && !/^Orichalcum/.test(enhanced.material) && !["Hunter's Dawn", "Hunter's Anthem"].includes(namedSource) ? <div className="gear-runes">
              <Material name={enhanced.material} entries={entries} equipment="Weapon"
                source={`Built into ${namedSource || w.name.split(' (')[0]}`} />
            </div> : null : haft ? null : linkedSource ? enhanced.material === 'Orichalcum' ? null
              : <small>{enhanced.material ?? 'Standard'} (from {linkedSource.name})</small>
              : ["Hunter's Dawn", "Hunter's Anthem"].includes(namedSource) ? null
            : corpsefolkCreatedWeapon ? null : unarmed ? alloyMaterial : <div className="row">
              {osteoArmament || namedSource === 'Blade of the Black Sovereign' && a.entry?.data.named_weapon_base === 'Bastard Sword'
                ? null : card ? <small>playing cards</small> : <>
              {grantedClanWeapon ? (enhanced.material ?? 'Orichalcum') === 'Orichalcum' ? null : <div className="gear-runes">
                <Material name={enhanced.material ?? 'Orichalcum'} entries={entries} equipment="Weapon" source="Granted Dwarf clan weapon" />
              </div>               : enhanced.material && !(mammothMaterialChoice && !w.material && enhanced.material === 'Orichalcum') ? enhanced.material === 'Orichalcum' && !mammothMaterialChoice && (livingWeapon || plate || innovation || giantWeapon
                || materialGranted
                || namedSource === "South Wind's Scorch Song"
                || w.verdantWeapon && canUseVerdantWeapon
                || builtIn?.material === enhanced.material) ? null : <div className="gear-runes">
                <Material name={enhanced.material} entries={entries} equipment={plate ? 'Armor' : 'Weapon'}
                  source={mammothMaterialChoice && w.material ? undefined : plate ? `Inherited from ${plate.name}` : giantWeapon ? 'Granted by Giant Instinct' : innovation ? 'Granted by Weapon Innovation' : livingWeapon ? 'Granted by Living Weapon'
                    : builtIn?.material === enhanced.material ? `Built into ${namedSource}` : materialGranted ? `Granted by ${w.name}` : 'Granted by Verdant Weapon'}
                  onRemove={!mammothMaterialChoice && (materialGranted || livingWeapon || plate || innovation || giantWeapon || w.verdantWeapon && canUseVerdantWeapon || builtIn?.material === enhanced.material) ? undefined : () =>
                    update(w.id, { material: undefined, ...(upgradeWeapon ? {} : { runes: w.runes.slice(0, propertyRuneLimit(enhanced.potency)) }) })} />
              </div> : plate ? <small>Standard (from {plate.name})</small> : a.entry?.systems.includes('sf2e') || /^spraysling$/i.test(w.name) ? null : <span>Material{' '}
                <SearchableSelect aria-label="Weapon material" value="" onChange={(e) => {
                  const material = WEAPON_MATERIALS.find((name) => name === e.target.value)
                  if (!material) return
                  update(w.id, { material, ...(upgradeWeapon ? {} : { runes: w.runes.slice(0, propertyRuneLimit(enhanced.potency, material)) }) })
                }}>
                  <option value="">Add material...</option>
                  {[...WEAPON_MATERIALS].sort((a, b) => a.localeCompare(b)).map((name) => <option key={name}>{name}</option>)}
                </SearchableSelect>
              </span>}
              </>}
              {!upgradeWeapon && !lockFundamentals && <Level label="Potency" value={enhanced.potency} options={POTENCY} disabled={!!plate} minimum={plate ? 0 : automatic.potency} format={(n) => (n ? `+${n}` : 'None')}
                onChange={(potency) => update(w.id, { potency, runes: shared.runes
                  .filter(rune => !decaying || runeBaseName(rune) !== 'Decaying' && enhanced.runes.includes(rune))
                  .slice(0, propertyRuneLimit(potency, enhanced.material)) })} />
              }
              {!upgradeWeapon && !lockFundamentals && <Level label="Striking" value={enhanced.striking} options={POTENCY} disabled={!!plate} minimum={plate ? 0 : automatic.striking} format={(n) => STRIKING_LABEL[n] || 'None'}
                onChange={(striking) => update(w.id, { striking })} />}
            </div>}
            {solarCrystals && a.entry && <div className="gear-runes">
              <WeaponUpgrades crystals entries={entries} weapon={a.entry} upgrades={solarianOrbitalCrystals(c, w)} effectiveUpgrades={a.upgrades}
                limit={solarianCoreCrystals(c.level).potency} onChange={upgrades => save({ solarianOrbitalCrystals: upgrades })} />
            </div>}
            {upgradeWeapon && a.entry && !linkedSource && <>
              {(w.runes.length > 0 || w.potency > 0 || w.striking > 0) && <small role="status">Saved runes are inactive on this weapon.</small>}
              {upgradesEditor}
            </>}
            {weaponRuneEditor}
            <div className="row">
              {removeWeapon}
            </div>
            {innovation && <WeaponModifications c={c} weapon={w} entry={a.entry} entries={entries} weaponForms={forms} save={patch => update(w.id, patch)} />}
          </details>
        )
      }), <TurretWeapon key="mechanic-turret-card" c={c} entries={entries} save={save} displayOnly={displayOnly} />]
        .sort((x, y) => (displayNames.get(String(x?.key)) ?? '').localeCompare(displayNames.get(String(y?.key)) ?? ''))}
    </div>
  )
}

export function EnergyMutagenActions({ c, entries, save, name }: SectionProps & { name: string }) {
  const mutagen = activeEnergyMutagen(c, entries)
  if (!mutagen || mutagen.name !== name || mutagen.grade < 2) return null
  const dice = mutagen.grade === 2 ? 8 : 12
  return <span>
    <DamageRoll name="Unleash Energy" buttonText={`${dice}d6 ${mutagen.type}`} toggleResult preserveDamage resultOnButton omitDamageLabel
      damage={{ label: 'Damage', dice, sides: 6, type: mutagen.type.toLowerCase() }}
      onRoll={() => save({ energyMutagenBenefitsEnded: true })} />
  </span>
}

export function BatchStepper({ c, entries, save, entry, prepared }: SectionProps & { entry: ContentEntry; prepared: ReturnType<typeof preparedByCategory> }) {
  if (!prepared) return null
  const base = gradedItemBase(entry)
  const batchKey = gadgetBaseName(base).trim().toLowerCase()
  const count = c.dailyCrafting?.[batchKey] ?? 0
  const ammunition = isMunitionsAmmunition(entry)
  const unit = ammunition ? 'batches' : 'items'
  const change = (next: number) => save({ dailyCrafting: { ...c.dailyCrafting, [batchKey]: next },
    equipment: ammunition ? munitionEquipment(c, entries, entry, next) : setBombEquipmentQty(c, entries, entry, next) })
  return <span className="formula-batches">
    <button type="button" aria-label={`Decrease ${base} ${unit}`} disabled={!count} onClick={() => change(count - 1)}>-</button>
    <span aria-label={`Daily ${base} ${unit}`}>{count * (ammunition ? 4 : 1)}</span>
    <button type="button" aria-label={`Increase ${base} ${unit}`} disabled={prepared.used >= prepared.limit || base === 'Energy Mutagen'} onClick={() => change(count + 1)}>+</button>
  </span>
}

export function BombCards({ c, entries, save, prepared }: SectionProps & { prepared?: ReturnType<typeof preparedByCategory> }) {
  const bombPrepared = prepared ?? preparedByCategory(c, entries, 'Bombs')
  const handsUsed = equippedHands(c, entries)
  const weapons = ownedWeapons(c, entries)
  const unknownHands = weapons.some(weapon => !weapon.attachedTo && weapon.name !== HAFT_STRIKER_WEAPON.name
    && weaponEquipped(c, entries, weapon) && weaponHands(entries, weapon, c) === undefined)
  const handLimit = totalHandCapacity(c)
  return <>{alchemicalBombAttacks(c, entries).map(bomb => {
        const name = gradedItemBase(bomb.item)
        const item = c.equipment[bomb.index]
        const inPouch = (item.cheekQty ?? 0) >= item.qty
        const equipped = !!item.equipped && !inPouch
        const cannotEquip = !equipped && (inPouch || unknownHands || handsUsed + 1 > handLimit)
        return <div key={bomb.id} className="gear-card">
          <div className="weapon-offense-header">
            <strong><EntryDescription name={name} entry={bomb.item} className="equipment-name" /></strong>
             <BatchStepper c={c} entries={entries} save={save} entry={bomb.item} prepared={bombPrepared} />
            <label title={inPouch ? 'Retrieve this weapon from your cheek pouch first.'
              : unknownHands ? 'Weapon hands unavailable; sync weapon content or unequip the unknown weapon.' : undefined}>
              <input type="checkbox" aria-label={`Equipped ${name}`} checked={equipped} disabled={cannotEquip}
                onChange={event => {
                  if (event.target.checked && cannotEquip) return
                  save({ equipment: c.equipment.map((owned, index) => index === bomb.index
                    ? { ...owned, equipped: event.target.checked } : owned) })
                }} /> Equipped
            </label>
          </div>
          {cannotEquip && (inPouch || unknownHands) && <small>{inPouch
            ? 'Retrieve this weapon from your cheek pouch first.' : 'Weapon hands unavailable.'}</small>}
          <div><small>{bomb.attack && <WeaponAttackBonuses label={`${name} attack`} attack={bomb.attack} kind="Ranged" range={bomb.attack.range}
            critical19={natural19Matters(c, entries, undefined, bomb.attack)} />}
            {bomb.damage && <>{bomb.attack && <br />}
              <BombDamage name={name} damage={bomb.damage} splash={bomb.splash} splashType={bomb.type} persistentDamage={bomb.persistent} range={bomb.attack?.range} /></>}
            {bomb.splash !== undefined && !bomb.damage && <>{bomb.attack ? ', ' : ''}{bomb.splash} {bomb.type} (Splash)
              {bomb.calculated && <SourceNote source="Calculated Splash" note="Uses the higher of the normal splash damage and your Intelligence modifier." />}</>}
            {bomb.persistent && !bomb.damage && <><br /><BombDamage name={name} damage={bomb.persistent} persistent range={bomb.attack?.range} /></>}
          </small>
          {bomb.attack && <WeaponTraits attack={bomb.attack} entries={entries} />}
          </div>
        </div>
      })}</>
}

export function TurretWeapon({ c, entries, save }: SectionProps & { displayOnly?: boolean }) {
  const turret = turretWeapon(c, entries)
  if (!turret) return null
  const { entry, weapon, attack } = turret
  const damageUpgrades = [...upgradeDamageSummary(attack), ...mechanicDamageSummary(c, weapon, attack), ...attack.additionalDamage]
  return <div className="gear-card col" aria-label={entry.name}>
    <strong>{entry.name}</strong>
    <small>
      <WeaponAttackBonuses label={`${entry.name} attack`} attack={attack} kind="Ranged" range={attack.range} />
      {attack.damage && <><br /><WeaponDamage name={entry.name} kind="Ranged" range={attack.range} value={attack.damage}
        minimum={entry.systems.includes('pf2e') ? 1 : undefined} extras={damageUpgrades} />
        {damageUpgrades.map(upgrade => upgrade.note ? <SourceNote key={upgrade.source} source={upgrade.source} note={upgrade.note} inlineSource={false} /> : null)}</>}
    </small>
    <WeaponTraits attack={attack} entries={entries} />
    <WeaponUpgrades entries={entries} weapon={entry} upgrades={c.mechanicTurretUpgrades ?? []}
      effectiveUpgrades={attack.upgrades} limit={Number(entry.data.upgrade_slots)}
      onChange={upgrades => save({ mechanicTurretUpgrades: upgrades })} />
  </div>
}

function sortModificationSlots<T>(slots: T[], choice: (slot: T) => string | undefined) {
  return [...slots].sort((a, b) => {
    const first = choice(a)
    const second = choice(b)
    return first && second ? first.localeCompare(second) : first ? -1 : second ? 1 : 0
  })
}

function WeaponModifications({ c, weapon, entry, entries, weaponForms = [], save }: {
  c: Character
  weapon: OwnedWeapon
  entry?: ContentEntry
  entries: ContentEntry[]
  weaponForms?: ContentEntry[]
  save: (patch: Partial<OwnedWeapon>) => void
}) {
  const slots = weaponModificationSlots(c, weapon, weaponForms[0] ?? entry)
  const optionsForSlot = (slot: WeaponModificationSlot) => {
    const forms = weaponForms.length ? weaponForms : entry ? [entry] : []
    return [...new Map(forms.flatMap(form => weaponModificationOptions(c, weapon, form, slot))
      .map(option => [option.name, option])).values()]
  }
  const settings = weapon.inventorModifications ?? {}
  const set = (patch: Partial<NonNullable<OwnedWeapon['inventorModifications']>>) =>
    save({ inventorModifications: { ...settings, ...patch } })
  const labels: Record<WeaponModificationSlot, string> = {
    initial: 'Initial', breakthrough: 'Breakthrough', revolutionary: 'Revolutionary', manifold: 'Manifold', basic: 'Basic',
  }
  const chosen = slots.flatMap(slot => {
    const name = settings[slot]
    return name ? optionsForSlot(slot).filter(option => option.name === name) : []
  })
  return <div className="col">
    {sortModificationSlots(slots, slot => settings[slot]).map(slot => {
      const options = optionsForSlot(slot)
      const choice = settings[slot] ?? ''
      return <div key={slot} className="row">
        {choice ? <>
          <EntryDescription name={weaponModificationLabel(choice)} entry={weaponModificationDescription(choice, entries)}
            className="feat-name" buttonSuffix={options.some(option => option.name === choice) ? undefined : ' (unavailable)'} deferDetails />
          <button type="button" className="searchable-select-clear" aria-label={`Clear ${labels[slot]} weapon modification`}
            title="Clear selection" onClick={() => confirmRemoval(`${choice} weapon modification`, () => set({ [slot]: undefined }))}>×</button>
        </> : <SearchableSelect aria-label={`${labels[slot]} weapon modification`} value="" alwaysSearchable
          onChange={event => {
            if (!options.some(option => option.name === event.target.value)) return
            set({ [slot]: event.target.value })
          }}>
          <option value="" disabled>Choose modification</option>
          {[...options].sort((a, b) => a.name.localeCompare(b.name)).map(option =>
            <option key={option.name} value={option.name}>{weaponModificationLabel(option.name)}</option>)}
        </SearchableSelect>}
      </div>
    })}
    {chosen.some(option => option.name === 'Complex Simplicity')
      && Array.from({ length: 2 }, (_, index) => {
        const traits = settings.complexSimplicityTraits ?? []
        const choices = complexSimplicityTraits()
        const current = traits[index] ?? ''
        return <label key={index}>Complex Simplicity trait {index + 1}{' '}
          <select aria-label={`Complex Simplicity trait ${index + 1}`} value={current} onChange={event => {
            const next = [...traits]
            next[index] = event.target.value
            set({ complexSimplicityTraits: next })
          }}>
            <option value="">Choose trait</option>
            {choices.filter(trait => trait === current || !traits.includes(trait)).sort((a, b) => a.localeCompare(b)).map(trait => <option key={trait}>{trait}</option>)}
          </select>
        </label>
      })}
  </div>
}

function ShieldEquipped({ c, entries, save, shield, context = '' }: SectionProps & { shield: OwnedShield; context?: string }) {
  const equipped = equippedOtherShield(c)?.id === shield.id
  const blocked = !equipped && !canEquipShield(c, entries, shield)
  return <label title={blocked ? 'No free hand to equip this shield.' : undefined}>
    <input type="checkbox" aria-label={`Equipped ${shield.name}${context}`} checked={equipped} disabled={blocked}
      onChange={event => {
        if (!event.target.checked || !blocked) save(shieldEquipChange(c, shield, event.target.checked))
      }} /> Equipped
  </label>
}

export function ShieldSummary({ c, entries, save }: SectionProps) {
  const equipped = equippedShield(c)
  const shield = equipped ?? ownedShields(c)[0]
  const entry = shield && shieldEntry(entries, shield.name)
  const alwaysRaised = shieldAlwaysRaisedSource(c)
  return <summary className="character-section-summary">
    <strong>Shield</strong>
    {shield ? <>
      <span onClick={event => {
        if (event.target instanceof Element && event.target.closest('button')) event.stopPropagation()
      }}>
        <EntryDescription name={specificMagicItemName(entry, shield.name, true)} entry={entry} deferDetails
          buttonSuffix={equipped?.id === shield.id && hasInvestedTrait(c, entry) ? ' (Invested)' : undefined}
          className="equipment-name" /> <ShieldHitPoints c={c} entries={entries} save={save} shield={shield} compact />
      </span>
      <span className="combat-summary-toggles" onClick={event => event.stopPropagation()}>
        {!myrmidonPhaseShield(c, shield) && !['granted-shield:chitinous', 'granted-shield:solarian'].includes(shield.id)
          && <ShieldEquipped c={c} entries={entries} save={save} shield={shield} context=" (header)" />}
        <label title={alwaysRaised ? `Always raised by ${alwaysRaised}` : undefined}>
          <input type="checkbox" aria-label={`Raise ${shield.name} (header)`}
            checked={equipped?.id === shield.id && shieldRaised(c)}
            disabled={(shield.id === 'granted-shield:solarian' ? !shield.equipped : equippedOtherShield(c)?.id !== shield.id)
              || !!alwaysRaised && equipped?.id === shield.id || !shield.raised && !canRaiseShield(c, entries, shield)}
            onChange={event => { if (!alwaysRaised) save(shieldRaisedChange(c, event.target.checked, entries, shield)) }} />
          {shield.id === 'granted-shield:chitinous' ? 'Raise Chitinous Shield'
            : isBucklerShield(shield.name) ? 'Raise Buckler' : 'Raised'} (+{shieldAcBonus(c, entries)} AC)
        </label>
      </span>
    </> : <span>None</span>}
  </summary>
}

export function ShieldEquipment({ c, entries, save }: SectionProps) {
  const shields = ownedShields(c)
  if (!shields.length) return null
  return <div className="col">
    {shields.map(shield => <div className="row" key={shield.id}>
      <strong><EntryDescription name={specificMagicItemName(shieldEntry(entries, shield.name), shield.name, true)} entry={shieldEntry(entries, shield.name)}
        buttonSuffix={equippedShield(c)?.id === shield.id && hasInvestedTrait(c, shieldEntry(entries, shield.name)) ? ' (Invested)' : undefined}
        className="equipment-name" /> <ShieldHitPoints c={c} entries={entries} save={save} shield={shield} compact /></strong>
      {shield.id !== 'granted-shield:solarian' && <ShieldEquipped c={c} entries={entries} save={save} shield={shield} />}
    </div>)}
  </div>
}

export function ShieldAttachment({ c, entries, save, shield }: SectionProps & { shield: OwnedShield }) {
  const current = shield.attachedWeapon
  const options = shieldAttachmentOptions(shield).filter(name =>
    weaponEntry(entries, name)?.systems.some(system => c.systems.includes(system)))
  const equippedGauntlet = hasEquippedGauntlet(c, entries)
  return <select aria-label={`Attached weapon: ${shield.name}`} value={current?.name ?? ''} onChange={event => {
      const name = options.find(name => name === event.target.value)
      if (event.target.value && !name) return
      if (name === current?.name) return
      const apply = () => {
        const attachedWeapon = name ? { id: newId(), name, potency: 0, striking: 0, runes: [] } : undefined
        save(shieldChange(c, shield, { attachedWeapon }))
      }
      if (current) confirmRemoval(`attached weapon "${current.name}"`, apply)
      else apply()
    }}>
      {isScaleOfIgroonShield(shield.name)
        ? <option value="" disabled hidden>Select weapon</option>
        : <option value="">{equippedGauntlet ? 'None' : 'Shield Bash (default)'}</option>}
      {current && !options.some(name => name === current.name) && <option value={current.name} disabled>{current.name} (unavailable)</option>}
      {options.map(name => <option key={name}>{name}</option>)}
    </select>
}

function ShieldDurability({ c, entries, shield }: Pick<SectionProps, 'c' | 'entries'> & { shield: OwnedShield }) {
  const stats = shieldStats(shield, c, entries)
  const blessing = !isUnifiedLegionShield(shield.name) && blessedShieldBenefit(c, shield, entries)
  return <small>Hardness {stats.hardness}; Broken Threshold {Math.floor(stats.hp / 2)}.
    {blessing && <>{' '}<SourceNote source="Blessed Shield" note={blessing.rune
      ? `Grants ${blessing.rune} reinforcing rune while this shield is wielded; stronger installed reinforcement remains effective.`
      : 'Matching reinforcing rune or sturdy shield grants +1 Hardness instead.'} /></>}
  </small>
}

export function UnifiedLegionAbilities({ c, entries, save, shield }: SectionProps & { shield: OwnedShield }) {
  const boss = ownedWeapons(c, entries).find(weapon => weapon.attachedTo === shield.id && weapon.name === 'Shield Boss')
  const attack = boss && weaponAttack(c, entries, boss)
  const enhanced = boss && effectiveWeapon(c, entries, boss)
  const area = shield.unifiedLegionArea ?? 'Line'
  const available = equippedShield(c)?.id === shield.id && shield.damage < shieldStats(shield, c, entries).hp / 2
  const label = `${EPHEMERAL_SHIELD_BASH} (${area === 'Line' ? '90-foot line' : '60-foot cone'})`
  const forceDamage = (damage: string) => damage.replace(/\b(?:bludgeoning|piercing|slashing|b|p|s)\b/gi, 'force')
  return <NamedArmorAbilities entry={shieldEntry(entries, shield.name)}
    activations={{ [EPHEMERAL_SHIELD_BASH]: {
      label: `Activate ${EPHEMERAL_SHIELD_BASH}`, active: !!shield.unifiedLegionUsed,
      disabled: !available || !!shield.unifiedLegionUsed,
      toggle: () => save(shieldChange(c, shield, { unifiedLegionUsed: true })),
    } }}
    uses={{ [EPHEMERAL_SHIELD_BASH]: <span onClick={event => event.stopPropagation()}>
      {' '}<button type="button" className="focus-point" aria-pressed={!shield.unifiedLegionUsed}
        aria-label={`${shield.unifiedLegionUsed ? 'Restore' : 'Spend'} ${EPHEMERAL_SHIELD_BASH} use`}
        title={shield.unifiedLegionUsed ? 'Restore after 1 minute' : 'Once per minute'}
        onClick={event => { event.preventDefault(); save(shieldChange(c, shield, { unifiedLegionUsed: !shield.unifiedLegionUsed })) }} />
      {' '}<select aria-label={`${EPHEMERAL_SHIELD_BASH} area`} value={area} disabled={!available}
        onChange={event => {
          if (event.target.value === 'Line' || event.target.value === 'Cone')
            save(shieldChange(c, shield, { unifiedLegionArea: event.target.value }))
        }}>
        <option value="Line">90-foot line</option><option value="Cone">60-foot cone</option>
      </select>
      {available && attack && enhanced && <>
        {' '}<AttackRollButton label={label} bonus={attack.attack} penalties={attack.multipleAttackPenalties} />
        {' '}<WeaponDamage name={label} value={forceDamage(attack.damage)} minimum={1}
          extras={damageRuneSummary(enhanced, attack, entries, false).map(extra => ({ ...extra, value: forceDamage(extra.value) }))} />
      </>}
    </span> }} />
}

function ShieldHitPoints({ c, entries, save, shield, compact = false }: SectionProps & { shield: OwnedShield; compact?: boolean }) {
  const maximum = shieldStats(shield, c, entries).hp
  const current = Math.max(0, Math.min(maximum, maximum - shield.damage))
  if (compact) return <>{current}/{maximum}</>
  const temporary = shieldTemporaryHp(c, shield)
  return <div className="row" role="group" aria-label={`${shield.name} hit points`}>
    <span>Hit Points {current}{temporary?.value ? `+${temporary.value}` : ''} / {maximum}</span>
    <button type="button" aria-label={`Decrease ${shield.name} HP`} disabled={current <= 0 && !temporary?.value}
      onClick={() => save(shieldDamageChange(c, shield, 1))}>−</button>
    <button type="button" aria-label={`Increase ${shield.name} HP`} disabled={current >= maximum}
      onClick={() => save(shieldChange(c, shield, { damage: maximum - current - 1 }))}>+</button>
  </div>
}

export function WarmaskGear({ c, entries }: SectionProps) {
  if (!c.systems.includes('pf2e') || !activeFeatsNamed(c, 'Orc Warmask').length) return null
  const source = warmaskSource(c)
  const feat = activeFeatsNamed(c, 'Orc Warmask')[0]
  const entry = selectedFeatEntry(c, entries, feat.name, feat.sourceId)
  const chosen = source ? `Power source: ${feat.choice} (${source.tradition}). +${warmaskItemBonus(c)} item bonus to ${source.skill} checks.` : undefined
  return <EntryDescription character={c} name="Orc Warmask" choice={feat.choice}
    entry={entry && chosen ? { ...entry, description: `${chosen}\n\n${entry.description}` } : entry}
    descriptionNote={!entry ? chosen : undefined} entries={entries} className="equipment-name" />
}

export function PersonalUpgradeSlot({ c, entries, save }: SectionProps) {
  if (!hasPersonalUpgradeSlot(c)) return null
  return <ArmorUpgrades entries={entries} upgrades={c.personalUpgrades ?? []} limit={1}
    worn={ownedArmors(c, entries).some(armor => armor.worn)} armorName="your body" slotLabel="personal upgrade"
    blockedUpgrades={ownedArmors(c, entries).filter(armor => armor.worn).flatMap(armor =>
      armorUpgradeEntries({ ...c, personalUpgrades: [] }, entries, armor))}
    onToggleJetpack={() => undefined} onChange={personalUpgrades => save({ personalUpgrades })} />
}

export function ArmorList({ c, entries, save, part = 'all', hideSummaryShieldHeader = false }: SectionProps & {
  part?: 'armor' | 'shield' | 'all'; hideSummaryShieldHeader?: boolean
}) {
  const armors = ownedArmors(c, entries)
  const attached = armors.map(armor => armorEntry(c, entries, armor.name, armor.id)).find(entry => entry?.data.attached)
  const saveArmors = (next: OwnedArmor[], extra?: Partial<Character>) => save({ armors: [
    ...(c.armors ?? []).filter(armor => isGrantedArmor(armor.id) && !armors.some(current => current.id === armor.id)),
    ...next.map(armor => {
      const saved = c.armors?.find(saved => saved.id === armor.id)
      const automaticRunes = armor.id === ARMIGER_ARMOR_ID || armor.id === INVENTOR_ARMOR_ID
        ? automaticArmorPropertyRunes(armorEntry(c, entries, armor.name, armor.id)) : []
      const isAutomaticFamily = (rune: string) => automaticRunes.some(automatic => runeBaseName(automatic) === runeBaseName(rune))
      const isInheritorFamily = (rune: string) => scalingBastionRuneFamilies(armor.name).some(family => family === runeBaseName(rune))
      const savedOtherRunes = saved?.runes.filter(rune => !isInheritorFamily(rune)) ?? []
      const visibleOtherRunes = armors.find(current => current.id === armor.id)?.runes.filter(rune => !isInheritorFamily(rune)) ?? []
      const isSlithermawFixedRune = (rune: string) => isInheritorFamily(rune) || runeBaseName(rune) === 'Fortification'
      const runes = armor.id === BONY_PLATES_ID
        ? saved?.runes ?? []
        : armor.id === INVENTOR_ARMOR_ID && getSettings().inventorArmorScaling
        ? [...armor.runes.filter(rune => !isAutomaticFamily(rune)),
          ...savedOtherRunes.filter(isAutomaticFamily),
          ...savedOtherRunes.filter(rune => !isAutomaticFamily(rune)).slice(visibleOtherRunes.filter(rune => !isAutomaticFamily(rune)).length)]
        : armor.id === ARMIGER_ARMOR_ID
          ? [...armor.runes.filter(rune => !isAutomaticFamily(rune)), ...(saved?.runes.filter(isAutomaticFamily) ?? [])]
          : isSlithermawBane(armor.name)
            ? [...new Set([...armor.runes.filter(rune => !isSlithermawFixedRune(rune)),
              ...(saved?.runes.filter(rune => isSlithermawFixedRune(rune) || !visibleOtherRunes.includes(rune)) ?? [])])]
          : scalingBastionRuneFamilies(armor.name).length > 0
            ? [...armor.runes.filter(rune => !isInheritorFamily(rune)),
              ...savedOtherRunes.slice(visibleOtherRunes.length), ...(saved?.runes.filter(isInheritorFamily) ?? [])]
          : isAncestralEmbrace(armor.name) && c.level >= 12
            ? [...new Set([...armor.runes.filter(rune => runeBaseName(rune) !== 'Fortification'), ...(saved?.runes ?? [])])]
          : armorEntry(c, entries, armor.name, armor.id)?.systems.includes('sf2e')
            ? saved?.runes ?? armor.runes
          : armor.runes
      return { ...armor, ...(saved && !isGrantedArmor(armor.id)
        && armorEntry(c, entries, saved.name, saved.id)?.systems.includes('sf2e') ? { name: saved.name } : {}),
        ...(armor.id === INVENTOR_ARMOR_ID && getSettings().inventorArmorScaling && c.level >= 18
          ? { material: saved?.material } : {}),
        ...(automaticArmorOrichalcum(c, armorEntry(c, entries, armor.name, armor.id))
          ? { material: saved?.material } : {}),
        ...(saved && armorEntry(c, entries, saved.name, saved.id)?.data.named_armor
          && armorEntry(c, entries, saved.name, saved.id)?.data.automatic_fundamentals === true
          ? { potency: saved.potency, resilient: saved.resilient, material: saved.material } : {}),
        runes, ...(!armor.worn ? { activeJetpack: undefined, activeForceField: false, entrenchMeleeActive: false, inheritorCloakRed: false, immortalSurvivalActive: false,
          ...(armor.namedArmorActive?.length ? { namedArmorActive: armor.namedArmorActive.filter(name => name === 'Welded') } : {}) } : {}),
        ...(!canWearWithAttachedArmor(armor, attached) ? { worn: saved?.worn ?? armor.worn } : {}) }
    }),
  ], ...(c.activeSpells?.includes(ANCESTRAL_AVATAR) && !next.some(armor => armor.worn && isAncestralEmbrace(armor.name))
    ? spellActiveChange(c, ANCESTRAL_AVATAR, false) : {}), ...extra })
  const update = (id: string, patch: Partial<OwnedArmor>) => saveArmors(armors.map((a) => (a.id === id ? { ...a, ...patch } : a)))
  const shield = ownedShields(c).find(item => item.id === c.shield?.id)
  const shieldUpgrades = !shield || shieldAllowsUpgrades(shield)
  const grantedShields = ownedShields(c).filter(shield => shield.id !== c.shield?.id)
  const equipped = equippedShield(c)
  const summaryShieldId = hideSummaryShieldHeader ? (equipped ?? ownedShields(c)[0])?.id : undefined
  const materialOptions = part !== 'armor' && shield && !shield.material ? shieldMaterialOptions(entries, shield, c.systems) : []
  const automaticShieldRune = championBlessings(c).includes('Blessed Shield')
  return (
    <div className="col gear-list">
      {part !== 'shield' && <><Search c={c} save={save} entries={entries} kind="armor" label={armors.length ? 'Change Armor' : 'Add Armor'}
        onPick={(e) => {
          const existing = armors.find(armor => armor.name === e.name)
          const selected = existing ?? { id: newId(), name: e.name, potency: 0, resilient: 0, runes: [], worn: false }
          const next = existing ? armors : [...armors, selected]
          saveArmors(next.map(armor => ({ ...armor, worn: armor.id === selected.id
            ? canWearWithAttachedArmor(armor, attached) : armor.id === attached?.id && armor.worn,
            ...(armor.id === selected.id && canWearWithAttachedArmor(armor, attached) && armor.strongholdWallActive
              ? { strongholdWallActive: false } : {}) })))
        }} />
      {[...armors].sort((x, y) => x.name.localeCompare(y.name)).map((a) => {
        const entry = armorEntry(c, entries, a.name, a.id)
        const hasShieldBrace = !!entry?.traits.some(trait => trait.toLowerCase() === 'shield brace')
          && !/^(?:(?:Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon) )?Myrmidon Siegebreaker Plate$/i.test(entry.name)
        const braceShields = hasShieldBrace
          ? ownedShields(c).filter(shield => shieldBraceEligible(entries, entry, shield)) : []
        const sf2eArmor = !!entry?.systems.includes('sf2e')
        const originalDisplayEntry = entry?.data.automatic_fundamentals === true && entry.data.named_armor
          ? { ...entry, description: scaledNamedArmorDescription(entry, a) } : entry
        const displayEntry = originalDisplayEntry && sf2eArmor && originalDisplayEntry.data.armor_grade
          ? { ...originalDisplayEntry, description: originalDisplayEntry.description
            .replace(/\bResilient\s*\+\d+\b/gi, '')
            .replace(/\bImprovements\b[\s\S]*?(?=\bArmor Specialization Effects\b|$)/i, '').trim() }
          : originalDisplayEntry
        const displayEntryWithUnit = displayEntry?.name.replace(/^(?:Advanced|Superior|Elite|Ultimate|Paragon) /i, '') === "Drifter's Jacket"
          ? { ...displayEntry, description: [displayEntry.description,
              'Includes a Drift Drive Relay and Maneuvering Unit at no extra cost; neither uses an upgrade slot.'].filter(Boolean).join('\n\n') }
          : displayEntry
        const bonyPlates = a.id === BONY_PLATES_ID
        const slithermawBane = isSlithermawBane(a.name)
        const body = !!entry?.data.attached
        const armorTraits = [...new Set((entry?.traits ?? []).filter(trait => !sf2eArmor || !/^resilient\b/i.test(trait)))]
        const displayName = armorDisplayName({ ...a, name: specificMagicItemName(entry, a.name, true) }, entry)
        const labelName = armorDisplayName({ name: a.name }, entry)
        const upgradeSlots = Math.max(0, armorUpgradeSlots(entry)
          - automaticArmorUpgradeSlotsUsed(entry, c, entries))
        const automaticUpgrades = sf2eArmor && entry ? automaticSpecificArmorUpgrades(c, entries, entry) : []
        const runesAllowed = !sf2eArmor && entry?.data.runes_allowed !== false
        const granted = isGrantedArmor(a.id)
        const automaticFundamentals = granted && entry?.data.automatic_fundamentals !== false
          || !!entry?.data.named_armor && entry.data.automatic_fundamentals === true
        const modifications = a.id === INVENTOR_ARMOR_ID ? armorModifications(c) : []
        const capacity = modifications.some(mod => mod.name === 'Rune Capacity') ? 1 : 0
        const namedRuneLimit = namedArmorRuneLimit(entry)
        const runeLimit = (potency: number, material: OwnedArmor['material']) => {
          const limit = maxPropertyRunes(potency, material, capacity > 0)
          return namedRuneLimit === undefined ? limit : Math.min(limit, namedRuneLimit)
        }
        const starfinder = granted && sf2eArmor ? entry : undefined
        const gradeSaveBonus = Number(entry?.data.grade_save_bonus ?? 0)
        const named = namedArmorEnhancements(entry)
        const runePotency = starfinder ? Number(starfinder.data.grade_ac_bonus)
          : automaticFundamentals ? a.potency
          : namedRuneLimit !== undefined ? Math.max(a.potency, named?.potency ?? 0) : a.potency
        const automaticRunes = automaticArmorPropertyRunes(entry)
        const fixedRunes = [...(named?.runes ?? []), ...automaticRunes]
        const automatic = named ?? (granted ? automaticArmorFundamentals(c.level, entry) : { potency: 0, resilient: 0 })
        const strengthRequirement = Number(entry?.data.strength)
        const hasStrengthRequirement = entry?.data.strength !== undefined && entry.data.strength !== null
          && entry.data.strength !== '' && Number.isFinite(strengthRequirement) && strengthRequirement > 0
        const strengthMet = !!entry && armorStrengthMet(c, entry)
        const checkPenalty = parseFloat(String(entry?.data.check_penalty ?? 0)) || 0
        const effectiveCheckPenalty = strengthMet ? 0 : checkPenalty
        const speedPenalty = parseFloat(String(entry?.data.speed_penalty ?? 0)) || 0
        const heavyConstruction = modifications.some(mod => mod.name === 'Heavy Construction')
        const mobility = activeFeatsNamed(c, 'Hellknight Mobility').length > 0 && entry && armorCategory(entry) === 'Heavy'
        const iron = activeFeatsNamed(c, 'Unburdened Iron').length ? 5 : 0
        const isMobilityEnhancer = (item?: ContentEntry) =>
          item?.name.replace(/\s*\([^)]*\)$/, '') === 'Mobility Enhancer'
        const enhancer = sf2eArmor && a.worn && (automaticUpgrades.some(isMobilityEnhancer)
          || upgradeSlots > 0 && (a.upgrades ?? []).slice(0, upgradeSlots)
            .some(id => isMobilityEnhancer(entries.find(item => item.id === id)))) ? 5 : 0
        const effectiveSpeedPenalty = strengthMet && heavyConstruction ? 0
          : Math.min(0, speedPenalty + iron + enhancer + (strengthMet ? mobility ? 10 : 5 : 0))
        const penalty = (value: number) => value === 0 ? '0' : String(value)
        const acRank = entry ? armorProficiencyRank(c, entries, entry) : 0
        const wall = isHighhelmPlate(a.name)
        const inheritor = isInheritorPlate(a.name)
        const immortal = isImmortalBastion(a.name)
        const avatarUsageKey = entry && isAncestralEmbrace(entry.name) ? ancestralAvatarUsageKey(entry.id) : undefined
        const avatarSpent = avatarUsageKey ? (c.itemSpellUses?.[avatarUsageKey] ?? []).includes(0) : false
        const activations: Record<string, { label: string; active?: boolean; disabled?: boolean; toggle: () => void }> | undefined = wall ? {
          'Activation 1': { label: `${a.strongholdWallActive ? 'Dismiss' : 'Activate'} Highhelm wall`,
            active: a.strongholdWallActive, disabled: !a.strongholdWallActive && (!a.worn || !!a.strongholdWallUsed),
            toggle: () => saveArmors(armors.map(armor => armor.id === a.id
              ? { ...armor, worn: !!a.strongholdWallActive, strongholdWallActive: !a.strongholdWallActive, strongholdWallUsed: true }
              : a.strongholdWallActive ? { ...armor, worn: false } : armor)) },
        } : inheritor ? {
          [RED_CLOAK_OF_THE_INHERITOR]: { label: `${a.inheritorCloakRed ? 'End' : 'Activate'} ${RED_CLOAK_OF_THE_INHERITOR}`,
            active: a.inheritorCloakRed, disabled: !a.worn,
            toggle: () => update(a.id, { inheritorCloakRed: !a.inheritorCloakRed, entrenchMeleeActive: false }) },
        } : immortal ? {
          'Activation 1': { label: `${a.immortalSurvivalActive ? 'End' : 'Use'} ${a.name} survival`,
            active: a.immortalSurvivalActive, disabled: !a.worn || !!a.immortalSurvivalUsed && !a.immortalSurvivalActive,
            toggle: () => update(a.id, { immortalSurvivalUsed: true, immortalSurvivalActive: !a.immortalSurvivalActive }) },
          'Activation 2': { label: `Use ${a.name} condition protection`,
            disabled: !a.worn || !!a.immortalConditionUsed,
            toggle: () => update(a.id, { immortalConditionUsed: true }) },
        } : isMountainArmor(a.name) ? {
          'Activation 2': { label: `${a.mountainPoisonImmunityActive ? 'End' : 'Activate'} ${a.name} poison immunity`,
            active: a.mountainPoisonImmunityActive,
            disabled: !a.mountainPoisonImmunityActive && (!a.worn || !!a.mountainPoisonImmunityUsed),
            toggle: () => update(a.id, { mountainPoisonImmunityActive: !a.mountainPoisonImmunityActive,
              ...(!a.mountainPoisonImmunityActive ? { mountainPoisonImmunityUsed: true } : {}) }) },
        } : undefined
        return (
          <article key={a.id} className="gear-card">
            <header className="row">
              <strong><EntryDescription name={displayName} entry={displayEntryWithUnit}
                buttonSuffix={a.id === INVENTOR_ARMOR_ID ? ' (Innovation, Invested)'
                  : investedArmor(c, entries, a) ? ' (Invested)' : undefined} className="equipment-name" /></strong>
              {!a.worn && !a.strongholdWallActive && <button type="button" disabled={!canWearWithAttachedArmor(a, attached)}
                onClick={() => saveArmors(armors.map(armor => ({ ...armor,
                  worn: armor.id === a.id || armor.id === attached?.id && armor.worn })))}>
                Wear
              </button>}
            </header>
            {a.id === INVENTOR_ARMOR_ID && <SearchableSelect aria-label="Inventor armor suit" value={a.name}
              onChange={event => {
                const suit = INVENTOR_SUITS.find(name => name === event.target.value)
                if (suit) save({ inventorArmorSuit: suit })
              }}>
              {[...INVENTOR_SUITS].sort((a, b) => a.localeCompare(b)).map(name => <option key={name}>{name}</option>)}
            </SearchableSelect>}
            {a.id === INVENTOR_ARMOR_ID && <ArmorModifications c={c} entries={entries} save={save} />}
            {a.id !== INVENTOR_ARMOR_ID && displayEntryWithUnit?.description && !entry?.data.named_armor && <small>{displayEntryWithUnit.description}</small>}
            {displayEntryWithUnit?.data.named_armor_source
              ? <SpecificArmorAbilities entry={displayEntryWithUnit} armor={a} c={c} entries={entries}
                save={save} update={patch => update(a.id, patch)} />
              : <NamedArmorAbilities entry={displayEntryWithUnit} inlineSummary={!slithermawBane} activations={activations}
              uses={avatarUsageKey ? {
                'Ancestry Feat': <span className="focus-tracker" role="group" aria-label={`${a.ancestralFeatUsed ? 0 : 1} of 1 Ancestry Feat uses remaining`}
                  onClick={event => event.stopPropagation()}>
                  <button type="button" className="focus-point" aria-pressed={!a.ancestralFeatUsed}
                    aria-label={`${a.ancestralFeatUsed ? 'Restore' : 'Spend'} Ancestry Feat use`}
                    onClick={() => update(a.id, { ancestralFeatUsed: !a.ancestralFeatUsed })} />
                </span>,
                Avatar: <span className="focus-tracker" role="group" aria-label={`${avatarSpent ? 0 : 1} of 1 Avatar uses remaining`}
                  onClick={event => event.stopPropagation()}>
                  <button type="button" className="focus-point" aria-pressed={!avatarSpent}
                    aria-label={`${avatarSpent ? 'Restore' : 'Spend'} Ancestral Embrace Avatar use`}
                    onClick={() => save({ itemSpellUses: { ...c.itemSpellUses,
                      [avatarUsageKey]: avatarSpent ? [] : [0] } })} />
                </span>,
              } : undefined}
              damageRolls={['Rebounding Breastplate', 'Rebounding Full Plate', 'Rebounding Bastion Plate'].includes(a.name) ? {
                'Kinetic Pulse': { name: 'Kinetic Pulse', damage: { label: 'Damage', dice: 12, sides: 6, type: 'force' },
                  disabled: !a.worn, toggleResult: true },
              } : isIncendiaryArmor(a.name) ? {
                'Living Flame': { name: 'Living Flame', damage: { label: 'Damage', dice: 10, sides: 6, type: 'fire',
                  note: 'DC 40 basic Reflex save' }, disabled: !a.worn && !a.livingFlameActive, toggleResult: true },
              } : ["Slithermaw's Bane", "Slithermaw's Bane (Artifact)"].includes(a.name) ? {
                'Calistria’s Sting': { name: 'Calistria’s Sting', damage: { label: 'Persistent poison', dice: 7, sides: 6,
                  type: 'persistent poison', ...(a.name === "Slithermaw's Bane" ? { note: 'DC 34 basic Fortitude save' } : {}) },
                  disabled: !a.worn, toggleResult: true, showNote: true },
              } : undefined} avatar={isAncestralEmbrace(entry?.name) ? {
              active: !!c.activeSpells?.includes(ANCESTRAL_AVATAR) && a.worn,
              disabled: !a.worn,
              toggle: () => save(spellActiveChange(c, ANCESTRAL_AVATAR, !c.activeSpells?.includes(ANCESTRAL_AVATAR))),
            } : undefined} />}
            {hasArmorEntrenchMelee(a.name) && <div className="row">
              <button type="button" className={`spell-action-button${a.entrenchMeleeActive ? ' on' : ''}`}
                aria-label={`${a.entrenchMeleeActive ? 'End' : 'Activate'} Entrench Melee: ${labelName}`}
                aria-pressed={!!a.entrenchMeleeActive} disabled={!a.worn || !acRank || !!a.inheritorCloakRed}
                onClick={() => update(a.id, { entrenchMeleeActive: !a.entrenchMeleeActive })}><ActionIcon actions="Single Action" /></button>
              <span>Entrench Melee</span>
              {immortal && a.entrenchMeleeActive && <span>10 temporary HP until your next turn</span>}
              {immortal && a.immortalSurvivalActive && <span>1 HP; 100 temporary HP until your next turn</span>}
            </div>}
            {entry?.data.upgrades_allowed === false && <small>Armor upgrades cannot be installed on this armor.</small>}
            {entry && <GearAccess c={c} entries={entries} entry={entry} save={save} />}
            {entry && armorTraits.length > 0 && <GearTraits traits={armorTraits} entries={entries} system={entry.systems[0]} />}
            {hasShieldBrace && <div className="row">
              <label>Shield Brace
                <select aria-label={`Shield Brace: ${labelName}`} value={braceShields.some(shield => shield.id === a.shieldBraceShieldId)
                  ? a.shieldBraceShieldId : ''} onChange={event => {
                    const selected = braceShields.find(shield => shield.id === event.target.value)
                    saveArmors(armors.map(armor => armor.id === a.id
                      ? { ...armor, shieldBraceShieldId: selected?.id } : armor),
                    selected ? shieldEquipChange(c, selected, true) : {})
                  }}>
                  <option value="">No shield installed</option>
                  {braceShields.map(shield => <option key={shield.id} value={shield.id}>{shield.name}</option>)}
                </select>
              </label>
              <small>Install or remove takes 10 minutes. Installed Compact or Retractable shield uses no hand; raising it requires a free hand or one holding a light object.</small>
            </div>}
            {entry && (
              <div className="gear-stats">
                <span><small>Armor Class</small><b>{String(entry.data.ac ?? '—')}</b></span>
                <span><small>Dexterity cap</small>{String(entry.data.dex_cap ?? '—')}</span>
                <span><small>AC proficiency</small>{RANKS[acRank]} ({signed(proficiencyBonus(acRank, c.level))})</span>
                <span><small>Check</small>{hasStrengthRequirement
                  ? `${penalty(checkPenalty)} (${penalty(effectiveCheckPenalty)})`
                  : penalty(checkPenalty)}</span>
                <span><small>Strength</small>{hasStrengthRequirement
                  ? `${signed(strengthRequirement)} (${strengthMet ? 'met' : 'not met'})` : '—'}</span>
                <span><small>Category</small>{String(entry.data.armor_category ?? armorCategory(entry))}</span>
                <span><small>Bulk</small>{String(armorBulk(c, entry, a.worn) ?? '—')}
                  {armorBulk(c, entry, a.worn) !== entry.data.bulk
                    && (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Solar Rampart').length
                      ? <SourceNote source="Solar Rampart" note="Worn armor Bulk reduced by 1, minimum 1." />
                      : <SourceNote source="Walking Armory" note="Armor Bulk reduced by 1, minimum 1, because your Strength meets its requirement." />)}</span>
                <span><small>Group</small>{String(entry.data.armor_group || '—')}</span>
                {!slithermawBane && <span><small>Speed</small>{hasStrengthRequirement
                  ? `${penalty(speedPenalty)} ft (${penalty(effectiveSpeedPenalty)} ft)`
                  : `${penalty(speedPenalty)} ft`}</span>}
                {starfinder && <span><small>AC increase</small>+{Number(entry.data.grade_ac_bonus)}</span>}
                {sf2eArmor && entry?.data.armor_grade && Number.isFinite(gradeSaveBonus) && gradeSaveBonus > 0
                  && <span><small>Resilient</small>+{gradeSaveBonus}</span>}
              </div>
            )}
            <div className="row">
              {!slithermawBane && entry?.data.named_armor_source !== 'Dragonplate' && !isScalingHideArmor(a.name) && (automaticArmorOrichalcum(c, entry) ? <div className="gear-runes">
                <Material name="Orichalcum" entries={entries} equipment="Armor" source="Automatic upgrade" />
              </div> : entry?.data.named_armor_material === 'Keep Stone' ? <div className="gear-runes">
                <Material name="Keep Stone" entries={entries} equipment="Armor" source="Built into armor" />
              </div> : isAncestralEmbrace(a.name) && a.material?.startsWith('Grisantian Hide') ? <div className="gear-runes">
                <Material name={a.material} entries={entries} equipment="Armor" source="Built into armor" />
              </div> : isHighhelmPlate(a.name) || isLibraryRobes(a.name) || entry?.data.named_armor_material === 'Orichalcum' ? null
                : entry?.data.named_armor_material ? <span>{String(entry.data.named_armor_material)}</span>
                : a.material === 'Orichalcum' && (body || !!entry?.data.fixed_material || isWoodArmor(entries, a)) ? null
                : a.material ? <div className="gear-runes">
                <Material name={a.material} entries={entries} equipment="Armor" source={a.id === INVENTOR_ARMOR_ID && getSettings().inventorArmorScaling && c.level >= 18 ? 'Armor innovation'
                  : body ? 'Attached to character'
                  : typeof entry?.data.granted_by === 'string' ? entry.data.granted_by : 'Locked by Wood armor group'}
                  onRemove={body || !!entry?.data.fixed_material || isWoodArmor(entries, a)
                    || a.id === INVENTOR_ARMOR_ID && getSettings().inventorArmorScaling && c.level >= 18 ? undefined : () =>
                    update(a.id, { material: undefined, runes: a.runes.slice(0, runeLimit(a.potency, undefined)) })} />
              </div> : body || sf2eArmor ? null : <span>Material{' '}
                <SearchableSelect aria-label="Armor material" value="" onChange={(e) => {
                  if (isWoodArmor(entries, a)) return
                  const material = ARMOR_MATERIALS.find((name) => name === e.target.value)
                  if (!material) return
                  update(a.id, { material, runes: a.runes.slice(0, runeLimit(a.potency, material)) })
                }}>
                  <option value="">Add material...</option>
                  {[...ARMOR_MATERIALS].sort((a, b) => a.localeCompare(b)).map((name) => <option key={name}>{name}</option>)}
                </SearchableSelect>
              </span>)}
              {sf2eArmor && entry && (upgradeSlots > 0 || !!a.upgrades?.length || automaticUpgrades.length > 0)
                  && entry.data.upgrades_allowed !== false
                && <ArmorUpgrades entries={entries} upgrades={a.upgrades ?? []}
                  limit={upgradeSlots} worn={a.worn} activeJetpack={a.activeJetpack}
                    energyShieldingTypes={a.energyShieldingTypes}
                    energizedSpikesEnergy={a.energizedSpikesEnergy}
                    automaticUpgrades={automaticUpgrades} armorName={a.name}
                    blockedUpgrades={(c.personalUpgrades ?? []).flatMap(id => armorUpgradeEntry(entries, id) ?? [])}
                  onToggleJetpack={id => update(a.id, { activeJetpack: a.activeJetpack === id ? undefined : id })}
                    onEnergizedSpikesEnergyChange={energy => update(a.id, { energizedSpikesEnergy: energy })}
                    onChange={upgrades => {
                      const energyShieldingTypes = { ...(a.energyShieldingTypes ?? {}) }
                      for (const id of Object.keys(energyShieldingTypes))
                        if (!upgrades.includes(id)) delete energyShieldingTypes[id]
                      const automatic = automaticSpecificArmorUpgrades(c, entries, entry)
                      const hasEnergizedSpikes = upgrades.some(id => entries.find(candidate => candidate.id === id)?.name
                        .replace(/\s*\([^)]*\)$/, '') === 'Energized Spikes')
                        || automatic.some(item => item.name.replace(/\s*\([^)]*\)$/, '') === 'Energized Spikes')
                      update(a.id, { upgrades, energyShieldingTypes,
                      energizedSpikesEnergy: hasEnergizedSpikes ? a.energizedSpikesEnergy : undefined,
                      ...(!upgrades.includes(a.activeJetpack ?? '') && a.activeJetpack !== AUTOMATIC_JETPACK_ID
                        ? { activeJetpack: undefined } : {}),
                      ...(a.activeForceField && !armorUpgradeEntries(c, entries, { ...a, upgrades })
                          .some(upgrade => forceFieldStats(upgrade)) ? { activeForceField: false } : {}) })
                    }} />}
              {runesAllowed && !starfinder && !automaticFundamentals && !slithermawBane && !isAncestralEmbrace(a.name) && <Level label="Potency" value={a.potency} options={automatic.potency > 3 ? [...POTENCY, automatic.potency] : POTENCY} minimum={automatic.potency} format={(n) => (n ? `+${n}` : 'None')}
                onChange={(potency) => update(a.id, { potency, runes: a.runes.slice(0, runeLimit(potency, a.material)) })} />}
              {runesAllowed && !starfinder && !automaticFundamentals && !slithermawBane && !isAncestralEmbrace(a.name) && <Level label="Resilient" value={a.resilient} options={POTENCY} minimum={automatic.resilient} format={(n) => ['None', 'Resilient', 'Greater', 'Major'][n]}
                onChange={(resilient) => update(a.id, { resilient })} />}
            </div>
            {runesAllowed ? <><Runes kind="Armor" level={c.level} runes={bonyPlates ? [] : a.runes.filter(rune => !fixedRunes.includes(rune)
              && (a.id !== ARMIGER_ARMOR_ID && a.id !== INVENTOR_ARMOR_ID || !automaticRunes.some(fixed => runeBaseName(fixed) === runeBaseName(rune)))
              && !scalingBastionRuneFamilies(a.name).some(family => family === runeBaseName(rune)))} entries={entries}
              freeRunes={[...(named?.runes.map(name => ({ name, source: `Built into ${a.name}` })) ?? []),
                ...automaticRunes.map(name => ({ name, source: bonyPlates ? 'Granted by Bony Plates'
                  : `Granted by ${String(entry?.data.granted_by ?? a.name)}`, slotFree: a.id !== INVENTOR_ARMOR_ID && !scalingBastionRuneFamilies(a.name).length }))]}
              options={bonyPlates ? [] : propertyRunes(entries, 'Armor').filter(rune => !fixedRunes.includes(rune.name)
                && (a.id !== ARMIGER_ARMOR_ID && a.id !== INVENTOR_ARMOR_ID || !automaticRunes.some(fixed => runeBaseName(fixed) === runeBaseName(rune.name)))
                && !scalingBastionRuneFamilies(a.name).some(family => family === runeBaseName(rune.name))
                && (a.id !== BONY_PLATES_ID || !BONY_PLATE_RUNE_FAMILIES.some(base => base === runeBaseName(rune.name))))}
              limit={bonyPlates ? 0 : Math.max(0, runeLimit(runePotency, a.material) - (named?.runes.length ?? 0)
                - (scalingBastionRuneFamilies(a.name).length || a.id === INVENTOR_ARMOR_ID ? automaticRunes.length : 0))}
              onChange={bonyPlates ? undefined : (runes) => update(a.id, { runes: [...(named?.runes ?? []), ...runes] })} /></>
              : !sf2eArmor && <small>Armor runes cannot be etched onto this shell.</small>}
            {!granted && <button type="button" className="spell-remove" aria-label={`Remove ${labelName}`} title="Remove"
              onClick={() => confirmRemoval(`armor "${labelName}"`, () => saveArmors(armors.filter((x) => x.id !== a.id),
                { ...(c.mechanicEnduringMod?.kind === 'armor' && c.mechanicEnduringMod.item === a.id ? setEnduringMod(c) : {}),
                  ...clearItemGlitching(c, 'armor', a.id), ...armorContentsRemovalChange(c, a) }))}>×</button>}
          </article>
        )
      })}</>}
      {part !== 'armor' && <>
        <Search c={c} save={save} entries={entries} kind="shield" label={shield || grantedShields.length ? 'Change Shield' : 'Add Shield'}
          onPick={(e) => {
            const change = () => {
              const next = { ...c, shield: undefined }
              const added: OwnedShield = {
                id: newId(), name: e.name, raised: false, damage: 0,
                hardness: parseFloat(String(e.data.hardness)) || 0, hp: parseFloat(String(e.data.hp)) || 0,
              }
              save(shieldEquipChange(next, added, canEquipShield(next, entries, added)))
            }
            if (shield) confirmRemoval(`shield "${shield.name}"`, change)
            else change()
          }} />
      {shield && (
        <article className="gear-card">
          {summaryShieldId !== shield.id && <header className="row">
            <strong><EntryDescription name={specificMagicItemName(shieldEntry(entries, shield.name), shield.name, true)} entry={shieldEntry(entries, shield.name)}
              buttonSuffix={equipped?.id === shield.id && hasInvestedTrait(c, shieldEntry(entries, shield.name)) ? ' (Invested)' : undefined}
              className="equipment-name" /> <ShieldHitPoints c={c} entries={entries} save={save} shield={shield} compact /></strong>
            {!myrmidonPhaseShield(c, shield) && <ShieldEquipped c={c} entries={entries} save={save} shield={shield} />}
            <label title={shieldAlwaysRaisedSource(c) ? `Always raised by ${shieldAlwaysRaisedSource(c)}` : undefined}>
              <input type="checkbox" checked={equipped?.id === shield.id && shieldRaised(c)}
                disabled={equippedOtherShield(c)?.id !== shield.id || !!shieldAlwaysRaisedSource(c)
                  || !shield.raised && !canRaiseShield(c, entries, shield)}
                onChange={(e) => { if (!shieldAlwaysRaisedSource(c)) save(shieldRaisedChange(c, e.target.checked, entries, shield)) }} />
              {isBucklerShield(shield.name) ? 'Raise Buckler' : 'Raised'} (+{shieldAcBonus(c, entries)} AC)</label>
          </header>}
          {shieldAllowsAttachments(shield) && !isKlarShield(shield.name) && !isUnifiedLegionShield(shield.name)
            && <ShieldAttachment c={c} entries={entries} save={save} shield={shield} />}
          {isUnifiedLegionShield(shield.name) && <div className="gear-runes">
            <GearTag name={unifiedLegionMaterial()} kind="material" />
          </div>}
          {shieldUpgrades && <div className="row">
            {!isSanguineKlar(shield.name) && (shield.material ? <div className="gear-runes">
              <GearTag name={shield.material.name} kind="material"
                entry={entries.find(entry => entry.kind === 'item' && entry.name === shield.material?.name)}
                onRemove={() => save({ shield: { ...shield, material: undefined } })} />
            </div> : <SearchableSelect label="Material" aria-label="Shield material" value=""
              optionLevel={value => materialOptions.find(option => option.id === value)?.level} onChange={event => {
              const entry = materialOptions.find(option => option.id === event.target.value)
              if (entry) save({ shield: { ...shield, material: shieldMaterial(entry) } })
            }}>
              <option value="">Add material...</option>
              {materialOptions.map(entry => <option value={entry.id} key={entry.id}>{entry.name} (Level {entry.level})</option>)}
            </SearchableSelect>)}
            {!automaticShieldRune && !(isSanguineKlar(shield.name) && getSettings().sanguineKlarReinforcing) && <ShieldRune rune={shield.reinforcingRune} entries={entries}
              allowAdd={!isSanguineKlar(shield.name)}
              onChange={reinforcingRune => save({ shield: { ...shield, reinforcingRune } })} />}
          </div>}
          {shieldUpgrades && !isSanguineKlar(shield.name) && !shield.material && !materialOptions.length && <small>No matching materials available. Sync Archives of Nethys content if needed.</small>}
          {shieldUpgrades && !isSanguineKlar(shield.name) && shield.material && (shield.material.hardness === undefined || shield.material.hp === undefined)
            && <small>Material durability unavailable; base shield durability is used.</small>}
          {shieldUpgrades && !isSanguineKlar(shield.name) && shield.material && <SourceNote source="Shield material"
            note="Material special effects are not applied automatically." />}
          <div className="row">
            <ShieldHitPoints c={c} entries={entries} save={save} shield={shield} />
          </div>
          {scaleOfIgroonName(shield.name) === SCALE_OF_IGROON_FORTRESS && !activeFeatsNamed(c, 'Great Shield Mastery').length && <label>
            <input type="checkbox" aria-label="Taking Cover behind Fortress Shield"
              checked={equipped?.id === shield.id && !!shield.takingCover}
              disabled={equipped?.id !== shield.id || !shieldRaised(c)}
              onChange={event => save(shieldChange(c, shield, { takingCover: event.target.checked }))} />
            Take Cover (+1 AC)
          </label>}
          <ShieldDurability c={c} entries={entries} shield={shield} />
          {isUnifiedLegionShield(shield.name) ? <UnifiedLegionAbilities c={c} entries={entries} save={save} shield={shield} />
            : <NamedArmorAbilities entry={shieldEntry(entries, shield.name)} />}
          <button type="button" className="spell-remove" aria-label={`Remove ${shield.name}`} title="Remove"
            onClick={() => confirmRemoval(`shield "${shield.name}"`, () => save({ shield: undefined }))}>×</button>
        </article>
      )}
      {grantedShields.map(grantedShield => <article className="gear-card" key={grantedShield.id}>
        {summaryShieldId !== grantedShield.id && <header className="row"><strong><EntryDescription name={grantedShield.name}
          entry={entries.find(entry => entry.kind === 'shield' && entry.name === grantedShield.name)} className="equipment-name" />{' '}
          <ShieldHitPoints c={c} entries={entries} save={save} shield={grantedShield} compact /></strong>
          {grantedShield.id !== 'granted-shield:chitinous' && grantedShield.id !== 'granted-shield:solarian'
            && <ShieldEquipped c={c} entries={entries} save={save} shield={grantedShield} />}
          <label><input type="checkbox" checked={equipped?.id === grantedShield.id && shieldRaised(c)}
            disabled={(grantedShield.id === 'granted-shield:solarian' ? !grantedShield.equipped : equippedOtherShield(c)?.id !== grantedShield.id)
              || !!shieldAlwaysRaisedSource(c) && equipped?.id === grantedShield.id || !grantedShield.raised && !canRaiseShield(c, entries, grantedShield)}
            onChange={event => { if (!shieldAlwaysRaisedSource(c)) save(shieldRaisedChange(c, event.target.checked, entries, grantedShield)) }} />
            {grantedShield.id === 'granted-shield:chitinous' ? 'Raise Chitinous Shield'
              : isBucklerShield(grantedShield.name) ? 'Raise Buckler' : 'Raised'} (+{shieldAcBonus(c, entries)} AC)</label>
        </header>}
        {grantedShield.id !== 'granted-shield:chitinous' && grantedShield.id !== 'granted-shield:solarian'
          && <ShieldAttachment c={c} entries={entries} save={save} shield={grantedShield} />}
        <ShieldDurability c={c} entries={entries} shield={grantedShield} />
        {!automaticShieldRune && !['granted-shield:chitinous', 'granted-shield:inventor'].includes(grantedShield.id) && shieldAllowsUpgrades(grantedShield) && <ShieldRune rune={grantedShield.reinforcingRune} entries={entries}
          onChange={reinforcingRune => save(shieldChange(c, grantedShield, { reinforcingRune }))} />}
        <ShieldHitPoints c={c} entries={entries} save={save} shield={grantedShield} />
      </article>)}</>}
    </div>
  )
}

function ArmorModifications({ c, entries, save }: SectionProps) {
  const slots = armorModificationSlots(c)
  const settings = c.inventorArmorModifications ?? {}
  const selected = armorModifications(c)
  const has = (name: string) => selected.some(mod => mod.name === name)
  const set = (patch: Partial<NonNullable<Character['inventorArmorModifications']>>) =>
    save({ inventorArmorModifications: { ...settings, ...patch } })
  const initialResistance = selected.filter(mod => ['Harmonic Oscillator', 'Metallic Reactance', 'Phlogistonic Regulator', 'Otherworldly Protection'].includes(mod.name))
  const physicalResistance = selected.filter(mod => ['Dense Plating', 'Layered Mesh', 'Tensile Absorption'].includes(mod.name))
  const target = (label: string, field: 'enhanced' | 'incredible', options: typeof selected) => options.length > 1
    ? <label>{label}{' '}<select aria-label={label} value={settings[field] ?? ''} onChange={event => {
      if (event.target.value && !options.some(mod => mod.name === event.target.value)) return
      set({ [field]: event.target.value || undefined })
    }}><option value="">Choose modification</option>{[...options].sort((a, b) => a.name.localeCompare(b.name)).map(mod => <option key={mod.name}>{mod.name}</option>)}</select></label> : null
  const labels: Record<ArmorModificationSlot, string> = {
    initial: 'Initial', breakthrough: 'Breakthrough', revolutionary: 'Revolutionary', manifold: 'Manifold', basic: 'Basic',
  }
  return <div className="col">
    {sortModificationSlots(slots, slot => settings[slot]).map(slot => {
      const options = armorModificationOptions(c, slot)
      const choice = settings[slot] ?? ''
      return <div key={slot} className="row">
        {choice ? <>
          <EntryDescription name={choice} entry={armorModificationDescription(choice, entries)} className="feat-name"
            buttonSuffix={options.some(option => option.name === choice) ? undefined : ' (unavailable)'} deferDetails />
          <button type="button" className="searchable-select-clear" aria-label={`Clear ${labels[slot]} armor modification`}
            title="Clear selection" onClick={() => confirmRemoval(`${choice} armor modification`, () => set({ [slot]: undefined }))}>×</button>
        </> : <SearchableSelect aria-label={`${labels[slot]} armor modification`} value="" alwaysSearchable
          onChange={event => {
            if (!options.some(option => option.name === event.target.value)) return
            set({ [slot]: event.target.value })
          }}>
          <option value="" disabled>Choose modification</option>
          {[...options].sort((a, b) => a.name.localeCompare(b.name)).map(mod => <option key={mod.name}>{mod.name}</option>)}
        </SearchableSelect>}
      </div>
    })}
    {has('Enhanced Resistance') && target('Enhanced resistance', 'enhanced', initialResistance)}
    {has('Incredible Resistance') && target('Incredible resistance', 'incredible', physicalResistance)}
    {has('Otherworldly Protection') && <label><input type="checkbox" checked={!!settings.voidHealing}
      onChange={event => set({ voidHealing: event.target.checked })} /> Void healing</label>}
    {c.className === 'Inventor' && <label><input type="checkbox" checked={!!settings.overdrive}
      onChange={event => set({ overdrive: event.target.checked })} /> Overdrive active</label>}
  </div>
}

const WITCH_ATTACK_FEATS: Record<string, { choice?: string; names: string[] }> = {
  nails: { choice: 'Eldritch Nails', names: ["Wild Witch's Armaments"] },
  jaws: { choice: 'Iron Teeth', names: ["Wild Witch's Armaments"] },
  hair: { choice: 'Living Hair', names: ["Syu Tak-Nwa's Deadly Hair", "Syu Tak-Nwa's Hexed Locks", "Demon's Hair"] },
  quills: { names: ["Wild Witch's Armaments"] },
}

function witchAttackFeats(c: Character, id: string) {
  const rule = id.startsWith('witch:') ? WITCH_ATTACK_FEATS[id.split(':')[1]] : undefined
  if (!rule) return []
  return [
    ...(rule.choice ? activeFeatsNamed(c, "Witch's Armaments").filter(feat => feat.choice === rule.choice) : []),
    ...rule.names.flatMap(name => activeFeatsNamed(c, name)),
  ]
}

function witchAttackEntry(c: Character, entries: ContentEntry[], id: string, entry?: ContentEntry) {
  if (!entry) return entry
  const sources = witchAttackFeats(c, id).map(feat => selectedFeatEntry(c, entries, feat.name, feat.sourceId))
    .filter((source): source is ContentEntry => !!source?.description)
  if (!sources.length) return entry
  return { ...entry, description: sources.map(source => `**${source.name}**\n\n${source.description}`).join('\n\n---\n\n') }
}
