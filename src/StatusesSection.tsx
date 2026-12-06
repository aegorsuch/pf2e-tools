import { activeFeatsNamed, activeStance, activeUntamedShiftEffects, armorEntry, armorProficiencyRank, boneShieldActive, conditionValue, crimsonClawUsesVersatileSlashing, dailySpellRank, explorationSpellLocked, equippedShield, featEffectChange, hasHuntPrey, hasParryWeapon, isFeatEffectActive, isSpellActive, knowsSpell, ownedArmors, ownedWeapons, parryValue, selectedFeatEntry, shieldAcBonus, shieldAlwaysRaisedSource, shieldRaised, shieldRaisedChange, shieldRaiseLabel, showParryControl, spellActiveChange, twinnedDefenseActive, warriorLegendWeakness, weaponAttack, weaponEntry, weaponHeld, whirlwindStanceActive, wornArmor, type SectionProps } from './builder'
import { activeCatAlly, grantedFeatSpells } from './featSpells'
import { FavoredTerrainSelector, HardenFleshToggle, RageToggle } from './SkillsSection'
import { StancesContent } from './StancesSection'
import { ActiveSpellActions, automatedSpellStatusControls, ProtectCompanionOptions, SpiritOfTheBeastOptions, SpellEffectActions, ZealousConvictionToggle } from './SpellsSection'
import { EntryDescription } from './EntryDescription'
import { DermalPlatingToggle, EnergyMutagenActions, SimplePoisons } from './GearSection'
import { hasDermalPlating } from './builder'
import { hasArmorEntrenchMelee, isAncestralEmbrace, isImmortalBastion, isIncendiaryArmor, isInheritorPlate, isMountainArmor, mountainPoisonImmunities, namedArmorAbilities, RED_CLOAK_OF_THE_INHERITOR } from './namedArmor'
import { ABLATIVE_PLATINGS, activeMutagens, activePlatings, canUseTwoMutagens, mutagenChange, ownedMutagens, ownedPlatings } from './mutagens'
import { DamageRoll } from './SpellDamage'
import { ANCESTRAL_AVATAR } from './battleForms'
import { FULMINATING_SHOT_ELEMENTS, fulminatingShotBonus } from './fulminatingShot'
import { confirmRemoval } from './confirmRemoval'
import { PURIFY_AIR_DESCRIPTION, purifyAirActive, purifyAirAvailable } from './familiarAbilities'
import { summonSpellName } from './summonedFiends'
import { Fragment, useState } from 'react'
import type { ContentEntry } from './types'
import { companionAdvancementFor, companionStats, constructCompanionAdvancement, CONSTRUCT_COMPANION_NAME, effectiveSpiritAspect,
  hasCompanionMountOption, isBadgerCompanion } from './companions'
import { ActionIcon } from './ActionIcon'
import { AUTOMATIC_JETPACK_ID, armorUpgradeEntries, automaticSpecificArmorUpgrades, forceFieldAlwaysActive, forceFieldStats, jetpackSpeed } from './builder'
import type { OwnedArmor } from './types'
import { weaponBoostChange, weaponBoostDamage } from './weaponBoost'
import { inventiveOffensiveOptions, isRanged, ranksAt, weaponCategory } from './builder'
import { namedWeaponAbilities } from './namedWeapons'
import { ablativePlatingChange, shieldAllowsPlating } from './builder'
import { activePotionEffects, availablePotionEffects, potionChange } from './potions'
import { PotionRolls } from './DailyCraftingSection'

const statusActionIndexes = new WeakMap<ContentEntry[], Map<string, ContentEntry[]>>()
function statusActionEntry(c: SectionProps['c'], entries: ContentEntry[], name: string) {
  let index = statusActionIndexes.get(entries)
  if (!index) {
    index = new Map()
    for (const entry of entries) {
      if (!['feat', 'classFeature'].includes(entry.kind) || entry.deleted || typeof entry.data.actions !== 'string'
        || !/(?:single|one|two|three) action|free action|reaction/i.test(entry.data.actions)) continue
      const key = entry.name.toLowerCase()
      const matches = index.get(key) ?? []
      matches.push(entry)
      index.set(key, matches)
    }
    statusActionIndexes.set(entries, index)
  }
  return index.get(name.toLowerCase())?.find(entry => entry.systems.some(system => c.systems.includes(system)))
}

function ItemEffectToggle({ c, save, name, change, unavailable = false, title }: Pick<SectionProps, 'c' | 'save'> & {
  name: string; change: typeof ablativePlatingChange; unavailable?: boolean; title?: string
}) {
  const active = !!c.activeFeatEffects?.includes(name)
  const [pending, setPending] = useState<{ character: SectionProps['c']; value: boolean }>()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()
  return <>
    <input type="checkbox" aria-label={`${name} active (statuses)`}
      checked={pending?.character === c ? pending.value : active}
      disabled={saving || !active && unavailable} aria-busy={saving || undefined}
      title={title}
      onChange={async event => {
        const value = event.currentTarget.checked
        setPending({ character: c, value })
        setSaving(true)
        setError(undefined)
        try {
          await save(change(c, name, value))
        } catch (error) {
          setPending(undefined)
          setError(`Could not update ${name}: ${error instanceof Error ? error.message : String(error)}`)
        } finally {
          setSaving(false)
        }
      }} />
    {error && <span role="alert">{error}</span>}
  </>
}

function warmingZephyrs(c: SectionProps['c'], entries: SectionProps['entries']) {
  return (c.weapons ?? []).flatMap(weapon => {
    const entry = weaponEntry(entries, weapon.name, weapon.id)
    if (entry?.data.named_weapon_source !== "South Wind's Scorch Song") return []
    const ability = namedWeaponAbilities(entry).find(item => item.name === 'Warming Zephyr')
    return ability ? [{ weapon, entry: { ...entry, name: ability.name, description: ability.paragraphs.join('\n\n'),
      data: { ...entry.data, actions: ability.actions ?? 'Free Action' } } }] : []
  })
}

function faultlines(c: SectionProps['c'], entries: SectionProps['entries']) {
  return (c.weapons ?? []).flatMap(weapon => {
    const entry = weaponEntry(entries, weapon.name, weapon.id)
    if (entry?.data.named_weapon_source !== 'Faultline Hammer') return []
    const ability = namedWeaponAbilities(entry).find(item => item.name === 'Create Faultline')
    return ability ? [{ weapon, entry: { ...entry, name: ability.name, description: ability.paragraphs.join('\n\n'),
      data: { ...entry.data, actions: ability.actions ?? 'Free Action' } } }] : []
  })
}

export function InventiveOffensiveOptions({ c, entries, save }: SectionProps) {
  const weapons = ownedWeapons(c, entries).filter(weapon => {
    const entry = weaponAttack({ ...c, inventiveOffensive: undefined }, entries, weapon).entry
    return entry && weaponCategory(entry) !== 'Unarmed' && !isRanged(entry)
      && !weapon.stowed && !weapon.cheekStored && weaponHeld(c, entries, weapon)
  })
  const weapon = weapons.find(item => item.id === c.inventiveOffensive?.weaponId)
  const traits = weapon ? weaponAttack({ ...c, inventiveOffensive: undefined }, entries, weapon).traits : []
  const options = inventiveOffensiveOptions(traits)
  const first = options.find(option => option === c.inventiveOffensive?.traits[0]) ?? ''
  const secondOptions = inventiveOffensiveOptions([...traits, ...(first ? [first] : [])])
  const second = secondOptions.find(option => option === c.inventiveOffensive?.traits[1]) ?? ''
  return <>
    <label>Weapon{' '}<select aria-label="Inventive Offensive weapon" value={weapon?.id ?? ''} onChange={event => {
      const selected = weapons.find(item => item.id === event.target.value)
      save({ inventiveOffensive: selected ? { weaponId: selected.id, traits: [] } : undefined })
    }}>
      <option value="">None</option>{weapons.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select></label>
    {weapon && <label>Trait{' '}<select aria-label="Inventive Offensive trait" value={first} onChange={event => {
      const value = options.find(option => option === event.target.value)
      const nextSecond = value && second && inventiveOffensiveOptions([...traits, value]).includes(second) ? [second] : []
      save({ inventiveOffensive: value ? { weaponId: weapon.id, traits: [value, ...nextSecond] } : undefined })
    }}>
      <option value="">None</option>{options.map(option => <option key={option}>{option}</option>)}
    </select></label>}
    {weapon && (ranksAt(c, entries).Crafting ?? 0) >= 4 && <label>Second trait{' '}
      <select aria-label="Inventive Offensive second trait" value={second} disabled={!first} onChange={event => {
        const value = secondOptions.find(option => option === event.target.value)
        if (first) save({ inventiveOffensive: { weaponId: weapon.id, traits: [first, ...(value ? [value] : [])] } })
      }}><option value="">None</option>{secondOptions.map(option => <option key={option}>{option}</option>)}</select>
    </label>}
  </>
}

function boostWeapons(c: SectionProps['c'], entries: SectionProps['entries']) {
  if (!c.systems.includes('sf2e')) return []
  return ownedWeapons(c, entries).flatMap(weapon => {
    const active = !!c.boostedWeaponIds?.includes(weapon.id)
    if (!active && !weaponHeld(c, entries, weapon)) return []
    const attack = weaponAttack(c, entries, weapon)
    const damage = weaponBoostDamage(attack.entry, attack.traits)
    return damage ? [{ weapon, damage, active }] : []
  })
}

const entrenchMeleeEntry = (bonus: number): ContentEntry => ({
  id: `action:entrench-melee:${bonus}`, systems: ['pf2e'], kind: 'trait', source: 'official', name: 'Entrench Melee',
  level: 0, traits: ['Entrench'], effects: [], updatedAt: 0, data: { actions: 'Single Action' },
  description: `Spend a single action to gain a +${bonus} circumstance bonus to AC against melee attacks until the start of your next turn. Circumstance bonuses to AC do not stack.`,
})

const companionLabel = (companion: NonNullable<SectionProps['c']['companions']>[number]) =>
  companion.name || companion.type
const spiritAspectStatusName = (c: SectionProps['c'], companion: NonNullable<SectionProps['c']['companions']>[number]) => {
  const aspect = effectiveSpiritAspect(c, companion)
  return aspect === 'Alpha' ? 'Aspect of the Alpha'
    : aspect ? `Spirit of the Beast (${companionLabel(companion)}: Aspect of ${aspect})` : undefined
}
const alphaAspectEntry = (c: SectionProps['c'], entries: ContentEntry[]) =>
  selectedFeatEntry(c, entries, 'Spirit of the Alpha')
    ?? entries.find(entry => entry.kind === 'spell' && !entry.deleted && entry.name === 'Spirit of the Beast'
      && entry.systems.some(system => c.systems.includes(system)))

function inheritorCloakEntry(c: SectionProps['c'], entries: ContentEntry[], armor: OwnedArmor) {
  const entry = armorEntry(c, entries, armor.name, armor.id)
  const ability = namedArmorAbilities(entry).find(ability => ability.name === RED_CLOAK_OF_THE_INHERITOR)
  return entry && { ...entry, name: RED_CLOAK_OF_THE_INHERITOR,
    description: ability?.paragraphs.join('\n\n') ?? entry.description }
}

export const canAim = (c: SectionProps['c']) => c.systems.includes('sf2e') && c.className === 'Operative'

const canDeviseAStratagem = (c: SectionProps['c']) => c.systems.includes('pf2e') && c.className === 'Investigator'

const HUNT_PREY: ContentEntry = {
  id: 'action:hunt-prey', systems: ['pf2e'], kind: 'classFeature', source: 'official', name: 'Hunt Prey',
  level: 1, traits: ['Concentrate'], effects: [], updatedAt: 0,
  description: 'Choose one creature you can see or hear, or are tracking during exploration, as your prey. '
    + 'Gain a +2 circumstance bonus to Perception checks to Seek it and Survival checks to Track it. '
    + 'Ignore the ranged attack penalty in the second range increment against it. '
    + 'You can designate only one prey at a time; choosing another replaces it. The designation lasts until your next daily preparations.',
  data: { url: 'https://2e.aonprd.com/Actions.aspx?ID=2257' },
}

export const AIM: ContentEntry = {
  id: 'action:aim', systems: ['sf2e'], kind: 'classFeature', source: 'official', name: 'Aim',
  level: 1, traits: ['Concentrate', 'Operative'], effects: [], updatedAt: 0,
  description: "Requirements You're wielding a ranged weapon that doesn't have the area trait. "
    + "You take careful aim at a single creature that you're aware of, designating it as your mark until your next turn. Your ranged Strikes against your mark using the required ranged weapon deal an additional 1d4 precision damage and reduce the circumstance bonus to AC your mark gains from cover by 1. These benefits only apply if your mark is within your weapon's first range increment. You can only have one mark at a time. "
    + "As your operative level increases, so does your ability to Aim. Increase the number of dice for the precision damage by one at 5th, 11th, and 17th levels. At 11th level, you reduce the circumstance bonus to AC your mark gains from cover by 2 rather than 1. At 17th level, you reduce the circumstance bonus to AC your mark gains from cover by 4 rather than 2.",
  data: { actions: 'Single Action', url: 'https://2e.aonprd.com/Actions.aspx?ID=136' },
}

const PARRY: ContentEntry = {
  id: 'trait:parry', systems: ['pf2e'], kind: 'trait', source: 'official', name: 'Parry',
  level: 0, traits: [], effects: [], updatedAt: 0,
  description: 'While wielding a parry weapon with trained or better proficiency, spend one action to gain a +1 circumstance bonus to AC until the start of your next turn.',
  data: { url: 'https://2e.aonprd.com/Traits.aspx?ID=667' },
}

export const RAISE_SHIELD: ContentEntry = {
  id: 'action:raise-shield', systems: ['pf2e', 'sf2e'], kind: 'classFeature', source: 'official', name: 'Raise a Shield',
  level: 0, traits: [], effects: [], updatedAt: 0, data: { actions: 'Single Action' },
  description: 'While wielding a shield, spend one action to raise it. Gain its circumstance bonus to AC until the start of your next turn; the shield is raised during that time.',
}

const parryTraitIndexes = new WeakMap<ContentEntry[], ContentEntry[]>()
export function parryTrait(c: SectionProps['c'], entries: SectionProps['entries'], bonus = parryValue(c, entries)) {
  let candidates = parryTraitIndexes.get(entries)
  if (!candidates) {
    candidates = entries.filter(entry => entry.kind === 'trait' && !entry.deleted && entry.name === 'Parry')
    parryTraitIndexes.set(entries, candidates)
  }
  const entry = candidates.find(entry => entry.systems.some(system => c.systems.includes(system))) ?? PARRY
  if (bonus <= 1) return entry
  const description = entry.description.replace(/\+\d+(?=\s+circumstance bonus to (?:your )?AC\b)/i, `+${bonus}`)
  return description === entry.description ? entry : { ...entry, description }
}

export function ShieldCantripDescription({ c, entries }: Pick<SectionProps, 'c' | 'entries'>) {
  const entry = entries.find(candidate => candidate.kind === 'spell' && candidate.name === 'Shield' && !candidate.deleted
    && candidate.systems.some(system => c.systems.includes(system)))
  return <EntryDescription name="Shield" entry={entry} character={c} entries={entries}
    buttonLabel="Raise Shield Cantrip" buttonSuffix=" (+1 AC)" className="spell-action-button" deferDetails />
}

const CONDITION_RULES = {
  drained: 'You take a status penalty equal to your drained value on Constitution-based checks, including Fortitude saves. Your maximum and current Hit Points decrease by your level (minimum 1) for each increase in drained. A full night of rest normally reduces drained by 1; reducing drained restores maximum Hit Points, but not current Hit Points.',
  enfeebled: "You're physically weakened. Enfeebled always includes a value. When you are enfeebled, you take a status penalty equal to the condition value to Strength-based rolls and DCs, including Strength-based melee attack rolls, Strength-based damage rolls, and Athletics checks.",
  frightened: "You're gripped by fear and struggle to control your nerves. The frightened condition always includes a value. You take a status penalty equal to this value to all your checks and DCs. Unless specified otherwise, at the end of each of your turns, the value of your frightened condition decreases by 1.",
  sickened: "You feel ill. Sickened always includes a value. You take a status penalty equal to this value on all your checks and DCs. You can't willingly ingest anything\u2014including elixirs and potions\u2014while sickened.\n\nYou can spend a single action retching in an attempt to recover, which lets you immediately attempt a Fortitude save against the DC of the effect that made you sickened. On a success, you reduce your sickened value by 1 (or by 2 on a critical success).",
  doomed: "Your soul has been gripped by a powerful force that calls you closer to death. Doomed always includes a value. The dying value at which you die is reduced by your doomed value. If your maximum dying value is reduced to 0, you instantly die. When you die, you're no longer doomed.\n\nYour doomed value decreases by 1 each time you get a full night's rest.",
} as const
const CONDITION_IDS = { doomed: 67, drained: 68, enfeebled: 71, frightened: 76, sickened: 91 } as const
const conditionEntry = (name: keyof typeof CONDITION_RULES): ContentEntry => ({
  id: `condition:${name}`, systems: ['pf2e'], kind: 'item', source: 'official', name: name[0].toUpperCase() + name.slice(1),
  level: 0, traits: [], effects: [], updatedAt: 0, description: CONDITION_RULES[name], data: { url: `/Conditions.aspx?ID=${CONDITION_IDS[name]}` },
})

const FAVORED_TERRAIN: ContentEntry = {
  id: 'feat:favored-terrain', systems: ['pf2e'], kind: 'feat', source: 'official', name: 'Favored Terrain',
  level: 2, traits: ['Ranger'], effects: [], updatedAt: 0,
  description: 'Choose a favored terrain. Ignore non-magical difficult terrain there; Unimpeded Journey grants an additional benefit based on the terrain.',
  data: {},
}

const LIVING_FLAME: ContentEntry = {
  id: 'armor:living-flame', systems: ['pf2e'], kind: 'item', source: 'official', name: 'Living Flame',
  level: 20, traits: ['Aura', 'Concentrate', 'Fire'], effects: [], updatedAt: 0,
  description: 'Once per day, engulf yourself in living fire for 10 minutes in a 15-foot emanation. Creatures entering the aura or starting their turn in it take 10d6 fire damage (DC 40 basic Reflex save). The area is difficult terrain for other creatures.',
  data: { actions: 'Two Actions', url: 'https://2e.aonprd.com/Equipment.aspx?ID=3814' },
}

const HOLO_ROGER: ContentEntry = {
  id: 'action:holo-roger', systems: ['sf2e'], kind: 'classFeature', source: 'official', name: 'Holo-Roger',
  level: 2, traits: [], effects: [], updatedAt: 0,
  description: 'Trigger: You roll initiative. Project your ship’s holo-flag for 1 minute and attempt to Demoralize one enemy within 30 feet that can see it. While projected on a starship, gain a +1 circumstance bonus to Intimidation checks to Demoralize.',
  data: { actions: 'Free Action', url: 'https://2e.aonsrd.com/actions/189-holo-roger' },
}

function entrenchMeleeActive(c: SectionProps['c'], entries: SectionProps['entries']) {
  return ownedArmors(c, entries).some(armor => {
    if (!hasArmorEntrenchMelee(armor.name) || !armor.entrenchMeleeActive || !armor.worn || armor.inheritorCloakRed) return false
    const entry = armorEntry(c, entries, armor.name, armor.id)
    return !!entry && armorProficiencyRank(c, entries, entry) > 0
  })
}

function defenseToggles(c: SectionProps['c'], entries: SectionProps['entries']) {
  const shield = equippedShield(c)
  const whirlwind = whirlwindStanceActive(c, entries)
  const parry = whirlwind ? 2 : parryValue(c, entries)
  const boneShield = boneShieldActive(c)
  return {
    shield, parry, boneShield,
    parryDescriptionBonus: whirlwind ? undefined : parry,
    shieldLabel: shieldRaiseLabel(shield),
    cantrip: knowsSpell(c, entries, 'Shield'),
    parryWeapon: whirlwind ? hasParryWeapon(c, entries) : parry > 0,
    stanceParry: twinnedDefenseActive(c, entries) || whirlwind,
  }
}

function armorDeviceStatuses(c: SectionProps['c'], entries: SectionProps['entries']) {
  const armor = c.systems.includes('sf2e') ? wornArmor(c, entries) : undefined
  const empty = { armor: undefined, jetpack: undefined, jetpackId: undefined, jetpackActive: false,
    forceField: undefined, forceFieldStats: undefined, forceFieldActive: false }
  if (!armor) return empty
  const armorItem = armorEntry(c, entries, armor.name, armor.id)
  const automatic = automaticSpecificArmorUpgrades(c, entries, armorItem)
  const upgrades = armorUpgradeEntries(c, entries, armor)
  const automaticJetpack = automatic.find(entry => jetpackSpeed(entry) > 0)
  const jetpack = automaticJetpack ?? upgrades.find(entry => jetpackSpeed(entry) > 0)
  const activeManualJetpack = upgrades.find(entry => entry.id === armor.activeJetpack && jetpackSpeed(entry) > 0)
  const forceField = upgrades.find(entry => forceFieldStats(entry))
  const stats = forceFieldStats(forceField)
  return {
    armor, jetpack, jetpackId: automaticJetpack ? AUTOMATIC_JETPACK_ID : jetpack?.id,
    jetpackActive: armor.activeJetpack === AUTOMATIC_JETPACK_ID && !!automaticJetpack || !!activeManualJetpack,
    forceField, forceFieldStats: stats,
    forceFieldActive: !!stats && (!!armor.activeForceField || forceFieldAlwaysActive(forceField)),
  }
}

export function StatusesSummary({ c, entries, save }: SectionProps) {
  const defense = defenseToggles(c, entries)
  const armorDevices = armorDeviceStatuses(c, entries)
  const stance = activeStance(c, entries)
  const active = [
    ...(canDeviseAStratagem(c) && c.deviseAStratagemActive ? ['Devise a Stratagem'] : []),
    ...(canAim(c) && c.aimActive ? ['Aim'] : []),
    ...(hasHuntPrey(c, entries) && c.huntPreyActive ? ['Hunt Prey'] : []),
    ...(c.raging ? ['Rage'] : []),
    ...activeMutagens(c, entries).map(mutagen => mutagen.label),
    ...activePlatings(c).map(plating => plating.label),
    ...(defense.shield && shieldRaised(c) ? [defense.shieldLabel] : []),
    ...(hasDermalPlating(c) && c.dermalPlating?.raised && !c.dermalPlating.damaged ? ['Raise Dermal Plating'] : []),
    ...(defense.boneShield ? (c.boneShieldRaised ? ['Raise Bone Shield'] : [])
      : defense.cantrip && isSpellActive(c, entries, 'Shield') ? ['Raise Shield Cantrip (+1 AC)'] : []),
    ...(defense.parryWeapon && defense.parry > 0 && (c.parrying || defense.stanceParry) ? ['Parry'] : []),
    ...(stance ? [stance.name] : []),
    ...(activeFeatsNamed(c, 'Poison Weapon').length ? ['Poison Weapon'] : []),
    ...(c.systems.includes('pf2e') && activeFeatsNamed(c, 'Sacred Defense').length ? ['Sacred Defense'] : []),
    ...(c.companions ?? []).filter(companion => isBadgerCompanion(companion) && companion.badgerRageActive)
      .map(companion => `Badger Rage (${companion.name || companion.type})`),
    ...(c.companions ?? []).filter(companion => companion.id === c.mountedCompanionId)
      .map(companion => `Mounted (${companionLabel(companion)})`),
    ...(knowsSpell(c, entries, 'Spirit of the Beast')
      ? (c.companions ?? []).flatMap(companion => spiritAspectStatusName(c, companion) ?? []) : []),
    ...(entrenchMeleeActive(c, entries) ? ['Entrench Melee'] : []),
    ...(ownedArmors(c, entries).some(armor => isInheritorPlate(armor.name) && armor.worn && armor.inheritorCloakRed)
      ? [RED_CLOAK_OF_THE_INHERITOR] : []),
    ...(armorDevices.jetpackActive && armorDevices.jetpack ? [armorDevices.jetpack.name] : []),
    ...(armorDevices.forceFieldActive && armorDevices.forceFieldStats
      ? [`Force Field (+${armorDevices.forceFieldStats.hitPoints} HP)`] : []),
    ...(mountainPoisonImmunities(c).length ? ['Poison Immunity'] : []),
    ...((c.armors ?? []).some(armor => isIncendiaryArmor(armor.name) && armor.livingFlameActive) ? ['Living Flame'] : []),
    ...(fulminatingShotBonus(c) ? [`Fulminating Shot (${fulminatingShotBonus(c)})`] : []),
    ...boostWeapons(c, entries).filter(boost => boost.active).map(({ weapon, damage }) => `Boost (${weapon.name}: ${damage})`),
    ...(purifyAirActive(c) ? ['Purify Air'] : []),
    ...(warmingZephyrs(c, entries).some(({ weapon }) => weapon.warmingZephyrActive) ? ['Warming Zephyr'] : []),
    ...(faultlines(c, entries).some(({ weapon }) => weapon.faultlineActive) ? ['Create Faultline'] : []),
    ...(c.hardenFleshActive && activeFeatsNamed(c, 'Harden Flesh').length ? ['Harden Flesh'] : []),
    ...(c.inventiveOffensive?.traits.length && activeFeatsNamed(c, 'Inventive Offensive').length ? ['Inventive Offensive'] : []),
    ...(c.systems.includes('sf2e') && activeFeatsNamed(c, 'Space Pirate Dedication').length
      && c.holoRogerActive ? ['Holo-Roger'] : []),
    ...(c.activeSpells ?? []).flatMap(name => ['Environmental Endurance', 'Mystic Armor', 'Speak with Plants', 'Vanishing Tracks'].includes(name) && !isSpellActive(c, entries, name)
      ? []
      : name === 'Shield' && defense.cantrip && !defense.boneShield
      ? []
      : name === ANCESTRAL_AVATAR
        ? isAncestralEmbrace(wornArmor(c, entries)?.name) ? ['Avatar'] : []
        : [name]),
    ...['Environmental Endurance', 'Mystic Armor'].filter(name => dailySpellRank(c, entries, name) !== undefined),
    ...['Speak with Plants', 'Vanishing Tracks'].filter(name => explorationSpellLocked(c, entries, name)),
    ...(c.summonedUndead ? ['Summon Undead'] : []),
    ...(c.summonedFiend ? [summonSpellName(c.summonedFiend)] : []),
    ...(c.systems.includes('sf2e') && activeFeatsNamed(c, 'Creature Ally').length
      && (c.ancestry === 'Vesk' && c.creatureAllyActive || activeCatAlly(c)
        || c.ancestry === 'Shirren' && c.shirrenCreatureAllyActive
        || c.ancestry === 'Lashunta' && c.lashuntaCreatureAlly) ? ['Summon Animal'] : []),
    ...(c.activeFeatEffects ?? []).filter(name => !ABLATIVE_PLATINGS.some(plating => plating === name))
      .filter(name => name === 'Sacred Defense' ? false : name === 'Cloud Array'
      ? c.systems.includes('sf2e') && !!activeFeatsNamed(c, name).length
      : name === 'Telluric Power' ? c.systems.includes('pf2e') && !!activeFeatsNamed(c, name).length : true),
    ...(c.zealousConvictionRank !== undefined ? ['Zealous Conviction'] : []),
    ...(activeFeatsNamed(c, 'Favored Terrain').length && isFeatEffectActive(c, 'Favored Terrain') ? ['Favored Terrain'] : []),
    ...(['frightened', 'sickened', 'enfeebled', 'drained'] as const).flatMap(name =>
      conditionValue(c, name) ? [`${name[0].toUpperCase() + name.slice(1)} ${conditionValue(c, name)}`] : []),
  ]
  const headerToggle = (name: string) => {
    const toggle = name === 'Cloud Array'
      ? () => save(featEffectChange(c, name, false))
      : name === 'Cairn Form' || name === 'Mountain Resilience'
      ? () => save(spellActiveChange(c, name, false))
      : name === 'Entrench Melee'
        ? () => save({ armors: ownedArmors(c, entries).map(armor => armor.entrenchMeleeActive
          ? { ...armor, entrenchMeleeActive: false } : armor) })
        : name.startsWith('Badger Rage (')
          ? () => save({ companions: c.companions?.map(companion =>
            `Badger Rage (${companion.name || companion.type})` === name
              ? { ...companion, badgerRageActive: false } : companion) })
        : name.startsWith('Mounted (')
          ? () => save({ mountedCompanionId: undefined })
        : name.startsWith('Spirit of the Beast (') && !activeFeatsNamed(c, 'Persistent Spirit of the Beast').length
          && !activeFeatsNamed(c, 'Spirit of the Alpha').length
          ? () => save({ companions: c.companions?.map(companion =>
            spiritAspectStatusName(c, companion) === name ? { ...companion, spiritAspect: undefined } : companion) })
        : activePlatings(c).some(plating => plating.label === name)
          ? () => save(ablativePlatingChange(c, activePlatings(c).find(plating => plating.label === name)!.name, false))
        : activeMutagens(c, entries).some(mutagen => mutagen.label === name)
          ? () => save(mutagenChange(c, entries, activeMutagens(c, entries).find(mutagen => mutagen.label === name)!.name, false))
        : name === 'Inventive Offensive' ? () => save({ inventiveOffensive: undefined })
        : name === 'Tenacious Stance' ? () => save({ activeStance: undefined }) : undefined
    if (!toggle) return name
    return <button type="button" className="status-header-toggle" aria-label={name} aria-pressed="true"
      onClick={event => { event.preventDefault(); event.stopPropagation(); toggle() }}>{name}</button>
  }
  const headerEntry = (name: string) => entries.find(entry => !entry.deleted && entry.name === name
    && entry.systems.some(system => c.systems.includes(system))
    && ['spell', 'feat', 'classFeature'].includes(entry.kind))
  const headerContent = (name: string) => {
    if (name === 'Aspect of the Alpha') return <span className="status-header-info" onClick={event => event.stopPropagation()}>
      <EntryDescription name={name} entry={alphaAspectEntry(c, entries)}
        entries={entries} character={c} hideButtonActions deferDetails className="spell-action-button" />
    </span>
    if (name === RED_CLOAK_OF_THE_INHERITOR) {
      const armor = ownedArmors(c, entries).find(armor => isInheritorPlate(armor.name) && armor.worn && armor.inheritorCloakRed)
      return <span className="status-header-info" onClick={event => event.stopPropagation()}>
        <EntryDescription name={name} entry={armor && inheritorCloakEntry(c, entries, armor)}
          entries={entries} character={c} hideButtonActions deferDetails className="spell-action-button" />
      </span>
    }
    const mutagen = activeMutagens(c, entries).find(item => item.label === name)
    const plating = activePlatings(c).find(item => item.label === name)
    const potion = activePotionEffects(c).find(item => item.label === name)
    if (mutagen || plating || potion) {
      const entry = entries.find(item => item.kind === 'item' && !item.deleted && item.name === name
        && item.systems.includes('pf2e'))
      return <span className="status-header-info" onClick={event => event.stopPropagation()}>
        <EntryDescription name={name} entry={entry} entries={entries} character={c} hideButtonActions deferDetails className="spell-action-button" />
      </span>
    }
    const toggle = headerToggle(name)
    if (typeof toggle !== 'string') return toggle
    const entry = name === 'Living Flame' ? LIVING_FLAME : headerEntry(name)
    if (name === 'Warming Zephyr' || name === 'Create Faultline') {
      const effect = name === 'Warming Zephyr'
        ? warmingZephyrs(c, entries).find(({ weapon }) => weapon.warmingZephyrActive)
        : faultlines(c, entries).find(({ weapon }) => weapon.faultlineActive)
      return effect ? <span onClick={event => event.stopPropagation()}>
        <EntryDescription name={name} entry={effect.entry} entries={entries} character={c} hideButtonActions deferDetails />
      </span> : name
    }
    if (name === 'Telluric Power' || name === 'Sacred Defense') return <span onClick={event => event.stopPropagation()}>
      <EntryDescription name={name} entry={selectedFeatEntry(c, entries, name)} entries={entries}
        character={c} hideButtonActions deferDetails />
    </span>
    if (name === 'Raise Shield Cantrip (+1 AC)') return <span onClick={event => event.stopPropagation()}>
      <ShieldCantripDescription c={c} entries={entries} />
    </span>
    return entry
      ? <span className="status-header-info" onClick={event => event.stopPropagation()}>
        <EntryDescription name={name} entry={entry} entries={entries} character={c} hideButtonActions deferDetails />
      </span>
      : name
  }
  const sorted = [...new Set(active)].sort((a, b) => a.localeCompare(b))
  return <summary className="character-section-summary"><strong>Statuses</strong>
    <span>{sorted.length ? sorted.map((name, index) => <Fragment key={name}>{index > 0 && ', '}
      {name === 'Parry' || defense.shield && name === defense.shieldLabel ? <span onClick={event => event.stopPropagation()}>
        <EntryDescription name={name} entry={name === 'Parry' ? parryTrait(c, entries, defense.parryDescriptionBonus) : RAISE_SHIELD} entries={entries} character={c} deferDetails
          className="spell-action-button" buttonSuffix={name === 'Parry' ? undefined : ` (+${shieldAcBonus(c, entries)} AC)`} />
      </span> : headerContent(name)}</Fragment>) : 'None active'}</span>
  </summary>
}

export function DeviseAStratagemToggle({ c, save, summary = false }: Pick<SectionProps, 'c' | 'save'> & { summary?: boolean }) {
  if (!canDeviseAStratagem(c)) return null
  const toggle = <label><input type="checkbox" aria-label="Devise a Stratagem active" checked={!!c.deviseAStratagemActive}
    onChange={event => save({ deviseAStratagemActive: event.target.checked })} /> Devise a Stratagem</label>
  return summary
    ? <span className="combat-summary-toggles" onClick={event => event.stopPropagation()}>{toggle}</span>
    : toggle
}

export function AimToggle({ c, entries, save, summary = false }: SectionProps & { summary?: boolean }) {
  if (!canAim(c)) return null
  const content = <><input type="checkbox" aria-label="Aim active" checked={!!c.aimActive}
      onChange={event => save({ aimActive: event.target.checked })} />{' '}
    <EntryDescription name="Aim" entry={AIM} character={c} entries={entries} hideButtonActions />{' '}
    <ActiveSpellActions name="Aim" entry={AIM} actions="Single Action">
      <label><input type="checkbox" aria-label="Aim active in options" checked={!!c.aimActive}
        onChange={event => save({ aimActive: event.target.checked })} /> Aim</label>
    </ActiveSpellActions></>
  return <span className={summary ? 'combat-summary-toggles' : undefined}
    onClick={summary ? event => event.stopPropagation() : undefined}>{content}</span>
}

export function HuntPreyToggle({ c, entries, save, summary = false }: SectionProps & { summary?: boolean }) {
  if (!hasHuntPrey(c, entries)) return null
  const content = <><input type="checkbox" aria-label="Hunt Prey active" checked={!!c.huntPreyActive}
      onChange={event => save({ huntPreyActive: event.target.checked })} />{' '}
    <EntryDescription name="Hunt Prey" entry={HUNT_PREY} character={c} entries={entries} hideButtonActions />{' '}
    <ActiveSpellActions name="Hunt Prey" entry={HUNT_PREY} actions="Single Action">
      <label><input type="checkbox" aria-label="Hunt Prey active in options" checked={!!c.huntPreyActive}
        onChange={event => save({ huntPreyActive: event.target.checked })} /> Hunt Prey</label>
    </ActiveSpellActions></>
  return <span className={summary ? 'combat-summary-toggles' : undefined}
    onClick={summary ? event => event.stopPropagation() : undefined}>{content}</span>
}

export function StatusesContent({ c, entries, save }: SectionProps) {
  const defense = defenseToggles(c, entries)
  const parryEntry = defense.parryWeapon && defense.parry > 0 && showParryControl(c, defense.shield)
    ? parryTrait(c, entries, defense.parryDescriptionBonus) : undefined
  const armorDevices = armorDeviceStatuses(c, entries)
  const updateArmorDevice = (patch: Pick<OwnedArmor, 'activeJetpack' | 'activeForceField'>) => {
    const armor = armorDevices.armor
    if (!armor) return
    save({ armors: (c.armors ?? ownedArmors(c, entries)).map(current => current.id === armor.id
      ? { ...current, ...patch } : current) })
  }
  const jetpackControl = armorDevices.jetpack && armorDevices.jetpackId
    ? { name: 'Jetpack', element: <div className="status-device-control">
      <button type="button"
        className={`spell-action-button status-action-button${armorDevices.jetpackActive ? ' on' : ''}`}
        aria-label={`${armorDevices.jetpackActive ? 'Dismiss' : 'Activate'} ${armorDevices.jetpack.name}`}
        aria-pressed={armorDevices.jetpackActive}
        title={`${armorDevices.jetpackActive ? 'Deactivate' : 'Activate'} jetpack (1 minute)`}
        onClick={() => updateArmorDevice({ activeJetpack: armorDevices.jetpackActive ? undefined : armorDevices.jetpackId })}>
        {armorDevices.jetpackActive && <span aria-hidden="true">✓</span>}
        {armorDevices.jetpack.name}
      </button>
      <ActiveSpellActions name={armorDevices.jetpack.name} entry={armorDevices.jetpack} actions="Single Action">
        <label><input type="checkbox" aria-label="Jetpack active in options" checked={armorDevices.jetpackActive}
          onChange={event => updateArmorDevice({ activeJetpack: event.target.checked ? armorDevices.jetpackId : undefined })} /> Active</label>
      </ActiveSpellActions>
    </div> }
    : undefined
  const forceFieldAlwaysOn = forceFieldAlwaysActive(armorDevices.forceField)
  const forceFieldControl = armorDevices.forceField && armorDevices.forceFieldStats
    ? { name: 'Force Field', element: <div className="status-device-control">
      {forceFieldAlwaysOn
        ? <span className="spell-action-button status-action-button on" role="status"
          aria-label={`${armorDevices.forceField.name} always active`}>
          <span aria-hidden="true">✓</span> {armorDevices.forceField.name} (+{armorDevices.forceFieldStats.hitPoints} HP)
        </span>
        : <button type="button"
          className={`spell-action-button status-action-button${armorDevices.forceFieldActive ? ' on' : ''}`}
          aria-label={`${armorDevices.forceFieldActive ? 'Dismiss' : 'Activate'} ${armorDevices.forceField.name}`}
          aria-pressed={armorDevices.forceFieldActive}
          title={`${armorDevices.forceFieldActive ? 'Deactivate' : 'Activate'} Force Field; ${armorDevices.forceFieldStats.hitPoints} HP, replenishes ${armorDevices.forceFieldStats.regeneration} HP at the start of your turn`}
          onClick={() => updateArmorDevice({ activeForceField: !armorDevices.forceFieldActive })}>
          {armorDevices.forceFieldActive && <span aria-hidden="true">✓</span>}
          {armorDevices.forceField.name} (+{armorDevices.forceFieldStats.hitPoints} HP)
        </button>}
      <ActiveSpellActions name={armorDevices.forceField.name} entry={armorDevices.forceField}
        actions={forceFieldAlwaysOn ? '' : 'Single Action'}>
        {forceFieldAlwaysOn
          ? <p>Always active while installed in worn armor.</p>
          : <label><input type="checkbox" aria-label="Force Field active in options" checked={armorDevices.forceFieldActive}
            onChange={event => updateArmorDevice({ activeForceField: event.target.checked })} /> Active</label>}
      </ActiveSpellActions>
    </div> }
    : undefined
  const companionStatuses = (c.companions ?? []).map((companion, index) => {
    const advancement = companion.type === CONSTRUCT_COMPANION_NAME
      ? constructCompanionAdvancement(c) : companionAdvancementFor(c, index)
    const stats = companionStats(c, entries, companion.type, advancement, companion.id)
    return { companion, mountable: hasCompanionMountOption(c, stats?.mount) }
  })
  const grant = grantedFeatSpells(c, entries).find(spell => spell.source === 'Heroic Presence')
  const summonedUndead = c.summonedUndead
  const summonedFiend = c.summonedFiend
  const statusArmors = ownedArmors(c, entries)
  const entrenchArmors = statusArmors.filter(armor => hasArmorEntrenchMelee(armor.name))
  const inheritorArmors = statusArmors.filter(armor => isInheritorPlate(armor.name))
  const mountainArmors = statusArmors.filter(armor => isMountainArmor(armor.name))
  const incendiaryArmors = statusArmors.filter(armor => isIncendiaryArmor(armor.name))
  const cursedWeakness = warriorLegendWeakness(c, entries)
  const ancestralAvatarAvailable = isAncestralEmbrace(wornArmor(c, entries)?.name)
  const avatarEntry = ancestralAvatarAvailable ? entries.find(entry => entry.kind === 'spell' && !entry.deleted && entry.name === 'Avatar'
    && entry.systems.some(system => c.systems.includes(system))) : undefined
  const ancestralAvatarActive = ancestralAvatarAvailable && !!c.activeSpells?.includes(ANCESTRAL_AVATAR)
  const spellControls = automatedSpellStatusControls({ c, entries, save })
    .filter(control => control.name !== 'Shield' || !defense.cantrip || defense.boneShield)
  const crimsonClawModes = (c.weapons ?? []).flatMap(weapon => {
    const entry = weaponEntry(entries, weapon.name, weapon.id)
    if (!/\bcrimson claw\b/i.test(entry?.name ?? '') || crimsonClawUsesVersatileSlashing(c, entries, weapon)) return []
    const modes = entry?.weaponModes ?? []
    const fire = modes.find(mode => mode.damageType.toLowerCase() === 'fire')
    const slashing = modes.find(mode => mode.damageType.toLowerCase() === 'slashing')
    return fire && slashing ? [{ weapon, modes, fire, slashing }] : []
  })
  const untamedShift = knowsSpell(c, entries, 'Untamed Shift')
  const shiftEntry = untamedShift ? entries.find(entry => entry.kind === 'spell' && !entry.deleted && entry.name === 'Untamed Shift'
    && entry.systems.some(system => c.systems.includes(system))) : undefined
  const shiftActive = isSpellActive(c, entries, 'Untamed Shift')
  const shiftCanRestore = untamedShift && !!c.untamedShiftEffects?.length
    && activeUntamedShiftEffects({ ...c, ...spellActiveChange(c, 'Untamed Shift', true) }, entries).length > 0
  const purifyAirEntry: ContentEntry = { id: 'leshy-secret:Purify Air', systems: c.systems, kind: 'familiar', source: 'official',
    name: 'Purify Air', level: 1, traits: [], description: PURIFY_AIR_DESCRIPTION, data: {}, effects: [], updatedAt: 0 }
  const heroicDefiance = activeFeatsNamed(c, 'Heroic Defiance').length > 0
  const heroicDefianceEntry = heroicDefiance ? entries.find(entry => entry.kind === 'feat' && !entry.deleted
    && entry.name === 'Heroic Defiance' && entry.systems.some(system => c.systems.includes(system))) : undefined
  const cloudArrayEntry = selectedFeatEntry(c, entries, 'Cloud Array')
  const telluricPowerEntry = selectedFeatEntry(c, entries, 'Telluric Power')
  const comeAndGetMeEntry = selectedFeatEntry(c, entries, 'Come and Get Me')
  const zealousRank = grant?.rank ?? c.zealousConvictionRank
  const zealousEntry = zealousRank !== undefined ? grant?.entry ?? entries.find(entry => entry.kind === 'spell' && !entry.deleted
    && entry.name === 'Zealous Conviction' && entry.systems.some(system => c.systems.includes(system))) : undefined
  const terrainEntry = selectedFeatEntry(c, entries, 'Favored Terrain') ?? FAVORED_TERRAIN
  const terrainActive = isFeatEffectActive(c, 'Favored Terrain')
  const terrainLocked = activeFeatsNamed(c, 'Terrain Master').length > 0
  const controls = [
    { name: 'Active stance', element: <StancesContent c={c} entries={entries} save={save} /> },
    ...warmingZephyrs(c, entries).map(({ weapon, entry }) => ({
      name: `Warming Zephyr ${weapon.id}`, element: <>
        <input type="checkbox" aria-label="Warming Zephyr active (statuses)" checked={!!weapon.warmingZephyrActive}
          disabled={!weapon.warmingZephyrActive && !weaponHeld(c, entries, weapon)}
          onChange={event => save({ weapons: (c.weapons ?? []).map(current => current.id === weapon.id
            ? { ...current, warmingZephyrActive: event.target.checked } : current) })} />{' '}
        <EntryDescription name="Warming Zephyr" entry={entry} entries={entries} character={c} hideButtonActions />{' '}
        <ActionIcon actions="Free Action" />
      </>,
    })),
    ...faultlines(c, entries).map(({ weapon, entry }) => ({
      name: `Create Faultline ${weapon.id}`, element: <>
        <input type="checkbox" aria-label="Create Faultline active (statuses)" checked={!!weapon.faultlineActive}
          disabled={!weapon.faultlineActive && !weaponHeld(c, entries, weapon)}
          onChange={event => save({ weapons: (c.weapons ?? []).map(current => current.id === weapon.id
            ? { ...current, faultlineActive: event.target.checked } : current) })} />{' '}
        <EntryDescription name="Create Faultline" entry={entry} entries={entries} character={c} hideButtonActions />{' '}
        <ActionIcon actions="Free Action" />
      </>,
    })),
    ...(c.systems.includes('sf2e') && activeFeatsNamed(c, 'Invoke the Leviathan').length ? [{
      name: 'Invoke the Leviathan', element: <>
        <button type="button" className={`spell-action-button status-action-button${c.activeSpells?.includes('Invoke the Leviathan') ? ' on' : ''}`}
          aria-label="Invoke the Leviathan active" aria-pressed={!!c.activeSpells?.includes('Invoke the Leviathan')}
          disabled={!c.activeSpells?.includes('Invoke the Leviathan') && !!c.dailyFeatUses?.['Invoke the Leviathan']}
          onClick={() => {
            const active = !c.activeSpells?.includes('Invoke the Leviathan')
            save({ ...spellActiveChange(c, 'Invoke the Leviathan', active),
              ...(active ? { dailyFeatUses: { ...c.dailyFeatUses, 'Invoke the Leviathan': true } } : {}) })
          }}>Invoke the Leviathan <ActionIcon actions="Two Actions" /></button>
        <label><input type="checkbox" aria-label="Invoke the Leviathan used" checked={!!c.dailyFeatUses?.['Invoke the Leviathan']}
          disabled={!!c.activeSpells?.includes('Invoke the Leviathan')}
          onChange={event => save({ dailyFeatUses: { ...c.dailyFeatUses, 'Invoke the Leviathan': event.target.checked } })} /> Used</label>
        <DamageRoll name="Leviathan Wail" actions="Two Actions" toggleResult
          disabled={!c.activeSpells?.includes('Invoke the Leviathan')}
          damage={{ label: 'Damage', dice: 3, sides: 10, bonus: 15, type: 'sonic' }} />
        <DamageRoll name="Leviathan healing" toggleResult
          damage={{ label: 'Healing', dice: 5, sides: 8, type: 'HP' }} />
      </>,
    }] : []),
    ...boostWeapons(c, entries).map(({ weapon, damage, active }) => ({
      name: `Boost (${weapon.name}: ${weapon.id})`,
      element: <button type="button" className={`spell-action-button status-action-button${active ? ' on' : ''}`}
        aria-label={`Boost: ${weapon.name}`} aria-pressed={active}
        onClick={() => save(weaponBoostChange(c, weapon.id, !active))}>
        {active && <span aria-hidden="true">✓</span>} Boost ({weapon.name}: {damage}) <ActionIcon actions="Single Action" />
      </button>,
    })),
    ...(jetpackControl ? [jetpackControl] : []),
    ...(forceFieldControl ? [forceFieldControl] : []),
    ...(crimsonClawModes.length ? [{ name: 'Crimson Claw', element: <div className="status-action-group">
      {crimsonClawModes.map(({ weapon, modes, fire, slashing }) => {
        const selected = modes.find(mode => mode.id === weapon.weaponMode) ?? modes[0] ?? fire
        const fireSelected = selected.id === fire.id
        return <label key={weapon.id}><input type="checkbox" aria-label={`Crimson Claw mode status: ${weapon.name}`}
          checked={fireSelected} onChange={event => save({ weapons: (c.weapons ?? []).map(current =>
            current.id === weapon.id ? { ...current, weaponMode: event.target.checked ? fire.id : slashing.id } : current) })} />
          {' '}{weapon.name}: {fireSelected ? 'Fire' : 'Slashing'}
        </label>
      })}
    </div> }] : []),
    ...(heroicDefiance ? [{ name: 'Heroic Defiance', element: <>
      <input type="checkbox" aria-label="Heroic Defiance active" checked={isFeatEffectActive(c, 'Heroic Defiance')}
        onChange={event => save(featEffectChange(c, 'Heroic Defiance', event.target.checked))} />{' '}
      <EntryDescription name="Heroic Defiance" entry={heroicDefianceEntry} entries={entries} character={c} hideButtonActions />{' '}
      {heroicDefianceEntry && <ActiveSpellActions name="Heroic Defiance" entry={heroicDefianceEntry}>
        <label><input type="checkbox" aria-label="Heroic Defiance active in options" checked={isFeatEffectActive(c, 'Heroic Defiance')}
          onChange={event => save(featEffectChange(c, 'Heroic Defiance', event.target.checked))} /> Heroic Defiance</label>
      </ActiveSpellActions>}
    </> }] : []),
    ...(activeFeatsNamed(c, 'Come and Get Me').length ? [{ name: 'Come and Get Me', element: <>
      <input type="checkbox" aria-label="Come and Get Me status" checked={isFeatEffectActive(c, 'Come and Get Me')}
        disabled={!c.raging && !isFeatEffectActive(c, 'Come and Get Me')}
        onChange={event => save(featEffectChange(c, 'Come and Get Me', event.target.checked))} />{' '}
      <EntryDescription name="Come and Get Me" entry={comeAndGetMeEntry} entries={entries} character={c} hideButtonActions />{' '}
      {comeAndGetMeEntry && <ActiveSpellActions name="Come and Get Me" entry={comeAndGetMeEntry}>
        <label><input type="checkbox" aria-label="Come and Get Me active in options"
          checked={isFeatEffectActive(c, 'Come and Get Me')} disabled={!c.raging && !isFeatEffectActive(c, 'Come and Get Me')}
          onChange={event => save(featEffectChange(c, 'Come and Get Me', event.target.checked))} /> Active</label>
      </ActiveSpellActions>}
    </> }] : []),
    ...(c.systems.includes('pf2e') && activeFeatsNamed(c, 'Torch Goblin').length ? [{ name: 'Torch Goblin', element:
      <label><input type="checkbox" aria-label="Torch Goblin active" checked={isFeatEffectActive(c, 'Torch Goblin')}
        onChange={event => save(featEffectChange(c, 'Torch Goblin', event.target.checked))} /> Torch Goblin</label>,
    }] : []),
    ...(c.systems.includes('sf2e') && activeFeatsNamed(c, 'Cloud Array').length ? [{ name: 'Cloud Array', element: <>
      <input type="checkbox" aria-label="Cloud Array status" checked={isFeatEffectActive(c, 'Cloud Array')}
        onChange={event => save(featEffectChange(c, 'Cloud Array', event.target.checked))} />{' '}
      <EntryDescription name="Cloud Array" entry={cloudArrayEntry} entries={entries} character={c} hideButtonActions />{' '}
      {cloudArrayEntry && <ActiveSpellActions name="Cloud Array" entry={cloudArrayEntry}>
        <label><input type="checkbox" aria-label="Cloud Array active in options" checked={isFeatEffectActive(c, 'Cloud Array')}
          onChange={event => save(featEffectChange(c, 'Cloud Array', event.target.checked))} /> Active</label>
      </ActiveSpellActions>}
    </> }] : []),
    ...(c.systems.includes('pf2e') && activeFeatsNamed(c, 'Telluric Power').length ? [{ name: 'Telluric Power', element: <>
      <input type="checkbox" aria-label="Telluric Power status" checked={isFeatEffectActive(c, 'Telluric Power')}
        onChange={event => save(featEffectChange(c, 'Telluric Power', event.target.checked))} />{' '}
      <EntryDescription name="Telluric Power" entry={telluricPowerEntry} entries={entries} character={c} hideButtonActions />
    </> }] : []),
    ...(c.systems.includes('pf2e') && activeFeatsNamed(c, 'Sacred Defense').length ? [{ name: 'Sacred Defense', element: <>
      <input type="checkbox" aria-label="Sacred Defense status" checked={isFeatEffectActive(c, 'Sacred Defense')}
        onChange={event => save(featEffectChange(c, 'Sacred Defense', event.target.checked))} />{' '}
      <EntryDescription name="Sacred Defense" entry={selectedFeatEntry(c, entries, 'Sacred Defense')}
        entries={entries} character={c} />
    </> }] : []),
    ...(activeFeatsNamed(c, 'Poison Weapon').length
      ? [{ name: 'Poison Weapon', element: <SimplePoisons c={c} entries={entries} save={save} /> }] : []),
    ...(c.systems.includes('pf2e') ? ownedMutagens(c).map(name => {
      const active = activeMutagens(c, entries).some(mutagen => mutagen.name === name)
      const disabled = !active && canUseTwoMutagens(c, entries) && activeMutagens(c, entries).length >= 2
      const item = c.equipment.find(owned => owned.qty > 0
        && owned.name.replace(/\s*\((?:Lesser|Moderate|Greater|Major)\)$/, '') === name)
      const entry = entries.find(candidate => candidate.kind === 'item' && !candidate.deleted
        && candidate.name === item?.name && candidate.systems.includes('pf2e'))
      const toggle = <input type="checkbox" aria-label={`${name} active (statuses)`} checked={active} disabled={disabled}
        onChange={event => save(mutagenChange(c, entries, name, event.target.checked))} />
      return { name, element: <>{toggle}{' '}
        <EntryDescription name={item?.name ?? name} entry={entry} entries={entries} character={c} hideButtonActions />
        {' '}<ActiveSpellActions name={name} entry={entry}>
          <label><input type="checkbox" aria-label={`${name} active in options`} checked={active} disabled={disabled}
            onChange={event => save(mutagenChange(c, entries, name, event.target.checked))} /> Active</label>
          <EnergyMutagenActions c={c} entries={entries} save={save} name={name} />
        </ActiveSpellActions>
      </> }
    }) : []),
    ...ownedPlatings(c).map(plating => {
      const onShield = plating.name === 'Ablative Shield Plating'
      const unavailable = onShield && (!defense.shield || !shieldAllowsPlating(defense.shield))
      const entry = entries.find(candidate => candidate.kind === 'item' && !candidate.deleted && candidate.name === plating.label
        && candidate.systems.includes('pf2e'))
      return { name: plating.name, element: <>
        <ItemEffectToggle c={c} save={save} name={plating.name} change={ablativePlatingChange} unavailable={unavailable}
          title={unavailable ? 'Equip a shield without another attached item to apply this plating.' : undefined} />{' '}
        <EntryDescription name={plating.label} entry={entry} entries={entries} character={c} hideButtonActions deferDetails className="spell-action-button" />
      </> }
    }),
    ...availablePotionEffects(c).map(potion => ({
      name: potion.label, element: <>
        <ItemEffectToggle c={c} save={save} name={potion.label} change={potionChange} />{' '}
        <EntryDescription name={potion.label} entry={entries.find(entry => entry.kind === 'item' && !entry.deleted
          && entry.name === potion.label && entry.systems.includes('pf2e'))}
          entries={entries} character={c} hideButtonActions deferDetails className="spell-action-button" />
        {c.activeFeatEffects?.includes(potion.label) && <PotionRolls name={potion.label} />}
      </>,
    })),
    ...(canDeviseAStratagem(c)
      ? [{ name: 'Devise a Stratagem', element: <DeviseAStratagemToggle c={c} save={save} /> }] : []),
    ...(canAim(c)
      ? [{ name: 'Aim', element: <AimToggle c={c} entries={entries} save={save} /> }] : []),
    ...(hasHuntPrey(c, entries)
      ? [{ name: 'Hunt Prey', element: <HuntPreyToggle c={c} entries={entries} save={save} /> }] : []),
    ...(c.systems.includes('sf2e') && activeFeatsNamed(c, 'Space Pirate Dedication').length ? [{
      name: 'Holo-Roger', element: <>
        <input type="checkbox" aria-label="Holo-Roger status" checked={!!c.holoRogerActive}
          onChange={event => save({ holoRogerActive: event.target.checked })} />{' '}
        <EntryDescription name="Holo-Roger" entry={HOLO_ROGER} entries={entries} character={c} hideButtonActions />{' '}
        <ActiveSpellActions name="Holo-Roger" entry={HOLO_ROGER}>
          <label><input type="checkbox" aria-label="Holo-Roger active" checked={!!c.holoRogerActive}
            onChange={event => save({ holoRogerActive: event.target.checked })} /> Active</label>
        </ActiveSpellActions>
      </>,
    }] : []),
    ...(purifyAirAvailable(c) ? [{ name: 'Purify Air', element: <>
      <input type="checkbox" aria-label="Purify Air status" checked={purifyAirActive(c)}
        onChange={event => save({ familiar: { ...c.familiar, purifyAirActive: event.target.checked } })} />{' '}
      <EntryDescription name="Purify Air" entry={purifyAirEntry} entries={entries} character={c} />
    </> }] : []),
    ...(activeFeatsNamed(c, 'Harden Flesh').length
      ? [{ name: 'Harden Flesh', element: <HardenFleshToggle c={c} save={save} /> }] : []),
    ...(activeFeatsNamed(c, 'Inventive Offensive').length ? [{ name: 'Inventive Offensive', element: <>
      Inventive Offensive{' '}<ActiveSpellActions name="Inventive Offensive" actions={(ranksAt(c, entries).Crafting ?? 0) >= 2 ? 'Two Actions' : 'Three Actions'}>
        <InventiveOffensiveOptions c={c} entries={entries} save={save} />
      </ActiveSpellActions></> }] : []),
    ...companionStatuses.filter(status => status.mountable).map(({ companion }) => ({
      name: `Mounted (${companionLabel(companion)})`,
      element: <label><input type="checkbox" aria-label={`Mounted on ${companionLabel(companion)}`}
        checked={c.mountedCompanionId === companion.id}
        onChange={event => save({ mountedCompanionId: event.target.checked ? companion.id : undefined,
          ...(event.target.checked ? { mountedSummon: undefined } : {}) })} /> Mounted</label>,
    })),
    ...(knowsSpell(c, entries, 'Spirit of the Beast') ? companionStatuses.map(({ companion }) => ({
      name: effectiveSpiritAspect(c, companion) === 'Alpha'
        ? `Aspect of the Alpha (${companionLabel(companion)})` : `Spirit of the Beast (${companionLabel(companion)})`,
      element: <>
        {effectiveSpiritAspect(c, companion) === 'Alpha' ? <>
          <input type="checkbox" checked disabled aria-label={`Aspect of the Alpha: ${companionLabel(companion)} status`} />{' '}
          <EntryDescription name="Aspect of the Alpha" entry={alphaAspectEntry(c, entries)}
            entries={entries} character={c} hideButtonActions deferDetails className="spell-action-button" />
        </> : <SpiritOfTheBeastOptions c={c} save={save} companionId={companion.id} />}
      </>,
    })) : []),
    ...(c.companions ?? []).filter(isBadgerCompanion).map(companion => {
      const name = companion.name || companion.type
      const active = !!companion.badgerRageActive
      const toggle = (checked: boolean) => save({ companions: c.companions?.map(current => current.id === companion.id
        ? { ...current, badgerRageActive: checked } : current) })
      return { name: `Badger Rage (${name})`, element: <button type="button"
        className="spell-action-button status-action-button" aria-label={`Badger Rage on ${name}`}
        aria-pressed={active} onClick={() => toggle(!active)}>
        {active && <span aria-hidden="true">✓</span>}<ActionIcon actions="Single Action" /> Badger Rage
      </button> }
    }),
    ...(ancestralAvatarAvailable ? [{ name: 'Avatar', element: <>
      <input type="checkbox" aria-label="Avatar status" checked={ancestralAvatarActive}
        onChange={event => save(spellActiveChange(c, ANCESTRAL_AVATAR, event.target.checked))} />{' '}
      <EntryDescription name="Avatar" entry={avatarEntry} entries={entries} character={c} hideButtonActions />{' '}
      <ActiveSpellActions name="Avatar" entry={avatarEntry} actions="Two Actions">
        <label><input type="checkbox" aria-label="Avatar active" checked={ancestralAvatarActive}
          onChange={event => save(spellActiveChange(c, ANCESTRAL_AVATAR, event.target.checked))} /> Active</label>
      </ActiveSpellActions>
    </> }] : []),
    ...(untamedShift ? [{ name: 'Untamed Shift', element: <>
      <input type="checkbox" aria-label="Untamed Shift status" checked={shiftActive} disabled={!shiftActive && !shiftCanRestore}
        onChange={event => save(spellActiveChange(c, 'Untamed Shift', event.target.checked))} />{' '}
      <EntryDescription name="Untamed Shift" entry={shiftEntry} entries={entries} character={c} />{' '}
      <SpellEffectActions c={c} entries={entries} save={save} entry={shiftEntry} name="Untamed Shift" />
    </> }] : []),
    ...(inheritorArmors.length ? [{ name: RED_CLOAK_OF_THE_INHERITOR, element: <div>{inheritorArmors.map(armor => {
      const cloakEntry = inheritorCloakEntry(c, entries, armor)
      const active = !!armor.inheritorCloakRed
      const disabled = !active && !armor.worn
      const toggle = (checked: boolean) => save({ armors: (c.armors ?? ownedArmors(c, entries))
        .map(current => current.id === armor.id ? { ...current, inheritorCloakRed: checked, entrenchMeleeActive: false } : current) })
      return <div key={armor.id}>
        <input type="checkbox" aria-label={`${RED_CLOAK_OF_THE_INHERITOR}: ${armor.name} status`}
          checked={active} disabled={disabled} onChange={event => toggle(event.target.checked)} />{' '}
        <EntryDescription name={RED_CLOAK_OF_THE_INHERITOR} entry={cloakEntry} hideButtonActions
          className="spell-action-button" deferDetails />{' '}
        <ActiveSpellActions name={RED_CLOAK_OF_THE_INHERITOR} entry={cloakEntry} actions="Single Action">
          <label><input type="checkbox" aria-label={`${RED_CLOAK_OF_THE_INHERITOR}: ${armor.name} active`}
            checked={active} disabled={disabled} onChange={event => toggle(event.target.checked)} /> Active</label>
        </ActiveSpellActions>
      </div>
    })}</div> }] : []),
    ...(entrenchArmors.length ? [{ name: 'Entrench Melee', element: <div className="status-action-group">{entrenchArmors.map(armor => {
      const entry = armorEntry(c, entries, armor.name, armor.id)
      const disabled = !armor.worn || !entry || !armorProficiencyRank(c, entries, entry) || !!armor.inheritorCloakRed
      const active = !!armor.entrenchMeleeActive
      const bonus = isImmortalBastion(armor.name) ? 2 : 1
      const update = (entrenchMeleeActive: boolean) => save({ armors: ownedArmors(c, entries).map(current => current.id === armor.id
        ? { ...current, entrenchMeleeActive } : current) })
      return <div key={armor.id} className="status-action-group">
        <button type="button" className={`spell-action-button status-action-button${active ? ' on' : ''}`}
          aria-label={`Entrench Melee active: ${armor.name}`} aria-pressed={active} disabled={disabled}
          onClick={() => update(!active)}>{active && <span aria-hidden="true">✓</span>} Entrench Melee</button>
        <ActiveSpellActions name="Entrench Melee" entry={entrenchMeleeEntry(bonus)} actions="Single Action">
          <label><input type="checkbox" aria-label={`Entrench Melee active in options: ${armor.name}`}
            checked={active} disabled={disabled} onChange={event => update(event.target.checked)} /> Active</label>
        </ActiveSpellActions>
      </div>
    })}</div> }] : []),
    ...(mountainArmors.length ? [{ name: 'Poison Immunity', element: <div>{mountainArmors.map(armor => {
      const active = !!armor.mountainPoisonImmunityActive
      const update = (patch: Partial<typeof armor>) => save({ armors: (c.armors ?? ownedArmors(c, entries))
        .map(current => current.id === armor.id ? { ...current, ...patch } : current) })
      return <div key={armor.id}>
        <label><input type="checkbox" aria-label={`Poison immunity: ${armor.name} status`}
          checked={active} disabled={!active && (!armor.worn || !!armor.mountainPoisonImmunityUsed)}
          onChange={event => update({ mountainPoisonImmunityActive: event.target.checked,
            ...(event.target.checked ? { mountainPoisonImmunityUsed: true } : {}) })} />
          {' '}Poison Immunity: {armor.name}</label>
        {armor.mountainPoisonImmunityUsed && <button type="button" aria-label={`Reset ${armor.name} poison immunity`}
          onClick={() => update({ mountainPoisonImmunityUsed: false, mountainPoisonImmunityActive: false })}>Daily preparations</button>}
      </div>
    })}</div> }] : []),
    ...(incendiaryArmors.length ? [{ name: 'Living Flame', element: <div>{incendiaryArmors.map(armor => {
      const active = !!armor.livingFlameActive
      const update = (patch: Partial<typeof armor>) => save({ armors: (c.armors ?? ownedArmors(c, entries))
        .map(current => current.id === armor.id ? { ...current, ...patch } : current) })
      const toggle = (checked: boolean) => update({ livingFlameActive: checked, ...(checked ? { livingFlameUsed: true } : {}) })
      const disabled = !active && (!armor.worn || !!armor.livingFlameUsed)
      return <div key={armor.id}>
        <input type="checkbox" aria-label={`Living Flame: ${armor.name} status`} checked={active} disabled={disabled}
          onChange={event => toggle(event.target.checked)} />{' '}
        <EntryDescription name="Living Flame" entry={LIVING_FLAME} hideButtonActions />{' '}
        <ActiveSpellActions name="Living Flame" entry={LIVING_FLAME} actions="Two Actions">
          <label><input type="checkbox" aria-label={`Living Flame: ${armor.name} active`} checked={active} disabled={disabled}
            onChange={event => toggle(event.target.checked)} /> Active</label>{' '}
          <DamageRoll name="Living Flame" damage={{ label: 'Damage', dice: 10, sides: 6, type: 'fire',
            note: 'DC 40 basic Reflex save' }} disabled={!active} />
        </ActiveSpellActions>
        {armor.livingFlameUsed && <button type="button" aria-label={`Reset ${armor.name} Living Flame`}
          onClick={() => update({ livingFlameUsed: false, livingFlameActive: false })}>Daily preparations</button>}
      </div>
    })}</div> }] : []),
    ...(cursedWeakness ? [{ name: 'Cursed Weakness', element: <button type="button" aria-label={`Took ${cursedWeakness.damage} damage`}
      disabled={conditionValue(c, 'doomed') >= 2}
      onClick={() => save({ conditions: { ...c.conditions, doomed: Math.max(2, conditionValue(c, 'doomed')) } })}>
      Took {cursedWeakness.damage} damage</button> }] : []),
    ...(c.systems.includes('pf2e') && activeFeatsNamed(c, 'Fulminating Shot').length ? [{
      name: 'Fulminating Shot',
      element: <div>
        <label><input type="checkbox" aria-label="Fulminating Shot status" checked={!!c.fulminatingShotActive}
          disabled={!FULMINATING_SHOT_ELEMENTS.includes(c.fulminatingShotElement as typeof FULMINATING_SHOT_ELEMENTS[number])}
          onChange={event => save({ fulminatingShotActive: event.target.checked })} />
          {' '}Fulminating Shot ({c.level >= 18 ? '3d6' : c.level >= 12 ? '2d6' : '1d6'})</label>{' '}
        <label>Element{' '}
          <select aria-label="Fulminating Shot element" value={c.fulminatingShotElement ?? ''}
            onChange={event => {
              const element = FULMINATING_SHOT_ELEMENTS.find(option => option === event.target.value)
              save({ fulminatingShotElement: element, ...(!element ? { fulminatingShotActive: false } : {}) })
            }}>
            <option value="">Choose</option>
            {FULMINATING_SHOT_ELEMENTS.map(element => <option key={element}>{element}</option>)}
          </select>
        </label>
      </div>,
    }] : []),
    ...(activeFeatsNamed(c, 'Sky Master Mask').length ? [{
      name: 'Sky Master Mask',
      element: <label><input type="checkbox" aria-label="Sky Master Mask doubled flight"
        checked={isFeatEffectActive(c, 'Sky Master Mask')}
        onChange={event => save(featEffectChange(c, 'Sky Master Mask', event.target.checked))} />
        {' '}Sky Master Mask doubled flight</label>,
    }] : []),
    ...(activeFeatsNamed(c, 'Thick Hide Mask').length ? [{
      name: 'Thick Hide Mask',
      element: <label><input type="checkbox" aria-label="Thick Hide Mask resistance active"
        checked={isFeatEffectActive(c, 'Thick Hide Mask')}
        onChange={event => save(featEffectChange(c, 'Thick Hide Mask', event.target.checked))} />
        {' '}Thick Hide Mask resistance</label>,
    }] : []),
    ...(defense.shield ? [{ name: 'Raise Shield', element: <span title={shieldAlwaysRaisedSource(c) ? `Always raised by ${shieldAlwaysRaisedSource(c)}` : undefined}>
      <input type="checkbox" aria-label={`${defense.shieldLabel} status`} checked={shieldRaised(c)} disabled={!!shieldAlwaysRaisedSource(c)}
        onChange={event => { if (!shieldAlwaysRaisedSource(c)) save(shieldRaisedChange(c, event.target.checked)) }} />
      {' '}<EntryDescription name={defense.shieldLabel} entry={RAISE_SHIELD} entries={entries} character={c}
        buttonSuffix={` (+${shieldAcBonus(c, entries)} AC)`} className="spell-action-button" /></span> }] : []),
    ...(hasDermalPlating(c) ? [{ name: 'Raise Dermal Plating',
      element: <DermalPlatingToggle c={c} save={save} context="status" /> }] : []),
    ...(defense.boneShield ? [{ name: 'Raise Bone Shield', element: <label><input type="checkbox" aria-label="Raise Bone Shield status"
      checked={!!c.boneShieldRaised} onChange={event => save({ boneShieldRaised: event.target.checked })} /> Raise Bone Shield (+2 AC)</label> }]
      : defense.cantrip ? [{ name: 'Raise Shield Cantrip', element: <span><input type="checkbox" aria-label="Raise Shield Cantrip status"
        checked={isSpellActive(c, entries, 'Shield')}
        onChange={event => save(spellActiveChange(c, 'Shield', event.target.checked))} />{' '}
        <ShieldCantripDescription c={c} entries={entries} /></span> }] : []),
    ...(parryEntry ? [{ name: 'Parry', element: <>
      <input type="checkbox" aria-label="Parry active" checked={!!c.parrying || defense.stanceParry}
        disabled={defense.stanceParry} onChange={event => save({ parrying: event.target.checked })} />{' '}
      <EntryDescription name="Parry" entry={parryEntry} entries={entries} character={c} />{' '}
      <ActiveSpellActions name="Parry" entry={parryEntry} actions="Single Action">
        <label><input type="checkbox" aria-label="Parry active in options" checked={!!c.parrying || defense.stanceParry}
          disabled={defense.stanceParry} onChange={event => save({ parrying: event.target.checked })} /> Parry</label>
        <p>Current bonus: +{defense.parry} circumstance bonus to AC until the start of your next turn.</p>
      </ActiveSpellActions>{' '}(+{defense.parry} AC)
    </> }] : []),
    ...(['enfeebled', 'frightened', 'sickened', 'doomed', 'drained'] as const).map(name => ({
      name, element: <span>
        <EntryDescription name={name[0].toUpperCase() + name.slice(1)} entry={conditionEntry(name)} entries={entries} character={c} />{' '}
        <input type="number" min="0" step="1" aria-label={`${name[0].toUpperCase() + name.slice(1)} status`}
          value={conditionValue(c, name)} onChange={event => {
            const value = Number(event.target.value)
            if (!Number.isSafeInteger(value) || value < 0) return
            save({ conditions: { ...c.conditions, [name]: value } })
          }} />
      </span>,
    })),
    ...(c.className === 'Barbarian' || activeFeatsNamed(c, 'Barbarian Dedication').length
      ? [{ name: 'Rage', element: <RageToggle c={c} entries={entries} save={save} /> }] : []),
    ...(zealousRank !== undefined ? [{ name: 'Zealous Conviction', element: <>
      <input type="checkbox" aria-label="Zealous Conviction active on self" checked={c.zealousConvictionRank !== undefined}
        onChange={event => save({ zealousConvictionRank: event.target.checked ? zealousRank : undefined })} />{' '}
      <EntryDescription name="Zealous Conviction" entry={zealousEntry} entries={entries} character={c} />{' '}
      {zealousEntry && <ActiveSpellActions name="Zealous Conviction" entry={zealousEntry} rank={zealousRank}
        actions={grant?.source === 'Heroic Presence' ? 'Single Action' : undefined}>
        <ZealousConvictionToggle c={c} save={save} rank={zealousRank} />
      </ActiveSpellActions>}
    </> }] : []),
    ...(activeFeatsNamed(c, 'Favored Terrain').length
      ? [{ name: 'Favored Terrain', element: <><input type="checkbox" aria-label="Favored Terrain status"
        checked={terrainActive} disabled={terrainLocked}
        onChange={event => save(featEffectChange(c, 'Favored Terrain', event.target.checked))} />{' '}
        <EntryDescription name="Favored Terrain" entry={terrainEntry} entries={entries} character={c} hideButtonActions />{' '}
        <FavoredTerrainSelector c={c} save={save} status /></> }] : []),
    ...(knowsSpell(c, entries, 'Protect Companion') || c.activeSpells?.includes('Protect Companion')
      ? [{ name: 'Protect Companion', element: <ProtectCompanionOptions c={c} save={save} entries={entries} showDetails /> }] : []),
    ...(summonedUndead ? [{
      name: 'Summon Undead',
      element: <label><input type="checkbox" aria-label="Summon Undead status" checked
        onChange={event => {
          if (event.target.checked) return
          confirmRemoval(`summoned ${summonedUndead.name}`, () => save({
            summonedUndead: undefined, activeSpells: c.activeSpells?.filter(spell => spell !== 'Summon Undead'),
            ...(c.mountedSummon?.startsWith('undead:') ? { mountedSummon: undefined } : {}),
          }))
        }} /> Summon Undead: {summonedUndead.name}</label>,
    }] : []),
    ...(summonedFiend ? [{
      name: summonSpellName(summonedFiend),
      element: <label><input type="checkbox" aria-label={`${summonSpellName(summonedFiend)} status`} checked
        onChange={event => {
          if (event.target.checked) return
          confirmRemoval(`summoned ${summonedFiend.name}`, () => save({
            summonedFiend: undefined, activeSpells: c.activeSpells?.filter(spell => spell !== summonSpellName(summonedFiend)),
            ...(c.mountedSummon?.startsWith('fiend:') ? { mountedSummon: undefined } : {}),
          }))
        }} /> {summonSpellName(summonedFiend)}: {summonedFiend.name}</label>,
    }] : []),
    ...spellControls,
  ].sort((a, b) => a.name.localeCompare(b.name))
  return <div className="character-section-content">
    <div className="condition-controls" role="group" aria-label="Statuses">
      {controls.map(control => {
        const entry = !['Cloud Array', 'Heroic Defiance', 'Hunt Prey', 'Aim', 'Inventive Offensive'].includes(control.name)
          && !spellControls.some(spell => spell.name === control.name) && statusActionEntry(c, entries, control.name)
        return <div className="status-row" key={control.name}>{entry ? <>
          {control.name === 'Harden Flesh' && <><input type="checkbox" aria-label="Harden Flesh status"
            checked={!!c.hardenFleshActive} onChange={event => save({ hardenFleshActive: event.target.checked })} />{' '}</>}
          <EntryDescription name={control.name} entry={entry} entries={entries} character={c} hideButtonActions />{' '}
          <ActiveSpellActions name={control.name} entry={entry}>{control.element}</ActiveSpellActions>
        </> : control.element}</div>
      })}
    </div>
  </div>
}
