import { Children, Fragment, isValidElement, useEffect, type ReactNode } from 'react'
import { Info, SourceNote } from './Info'
import { EntryDescription } from './EntryDescription'
import { unifiedLegionAllyAcBonus } from './builder'
import { UNIFIED_LEGION_SHIELD } from './namedArmor'
import { ADVANCED_TYPES, automaticCompanionEquipment, bardingOptions, companionEquipmentEntries, companionFootwearSlotName, companionItemName, beastmasterSpecializationKey, companionAdvancement, companionAdvancementFor,
  companionStats, CONSTRUCT_STAGES, constructCompanionAdvancement, CONSTRUCT_COMPANION_ENTRY, CONSTRUCT_COMPANION_NAME, equippedBarding,
  hasConstructInnovation, isBadgerCompanion, minionFerocity, mountedCompanionChange, mountedSupportBenefit, specializationOptions } from './companions'
import { ABILITY_LABEL, ABILITIES, activeFeatsNamed, armorClassBreakdown, classDifficultyClass, maxHp, spellDifficultyClass, classSpellSlots, classSpellcasting, featTakenLevel, isMagicHideActive, knowsSpell, languageAllowance, languageGroups, mechanicExocortexes, migrateAncestralLinguistics, oakenResilience, protectCompanionApplies, ranksAt, savingThrowBreakdown, signed, SWARM_TARGET_ID, spellDCText, summonedMounts, technomancerFirmwareLanguages, type SectionProps, type TotalBreakdown } from './builder'
import { adoptedAncestryText, isCompanionAdvancement, isCompanionSpecialization, isRepeatableCompanionSpecialization, selectedFeatEntry } from './featChoices'
import { ActiveSpellActions, CompanionSpellOptions, SpiritOfTheBeastOptions } from './SpellsSection'
import { ActionIcon } from './ActionIcon'
import { AttackRollButton } from './AttackRollButton'
import { formatTraitLabel, GearTraits } from './GearTraits'
import { DamageRoll } from './SpellDamage'
import { newId } from './db'
import { getSettings } from './settings'
import { highestMinionSpeeds } from './minionSpeed'
import { SearchableSelect } from './SearchableSelect'
import { confirmRemoval } from './confirmRemoval'
import { formatSenses } from './senseDisplay'
import { featAccess } from './featAccess'
import { activeCatAlly, activeCaypinAlly, activeLashuntaAlly, activeShirrenAlly } from './featSpells'
import { activeSummonedFiend, summonSpellName, type SummonedFiend } from './summonedFiends'
import { creatureScaling, scaledDamage, scaledSummon } from './summonScaling'
import { DroneFeatures } from './DroneFeatures'
import { TurretFeatures } from './MechanicFeatures'
import { turretName } from './mechanicTurret'
import { FOLLOWER_STAGES, FOLLOWER_TYPES, followerStage, followerStats } from './followers'
import { minibotTypes, scaledMinibot, servoShellMinibotMaxHp } from './servoshell'
import { aquaticPetFamiliar, combineFamiliarAndPet, combinedWaspAbilityLimit, FAMILIAR_RESISTANCE_TYPES, FAMILIAR_SKILLS, familiarAbilityEffects, familiarAbilityEntries, familiarAbilitySlots, familiarMedicRank,
  familiarAbilityEntry, familiarAbilityUnavailableReason, GLYPH_FAMILIAR_ABILITIES, familiarSelection, combineWaspAndAquaticFamiliar,
  isFamiliarAbilityRepeatable, minionMovementSpeeds,
  isDivineEmissaryAbility, PURIFY_AIR_DESCRIPTION, SQUOX_TRICKS_DESCRIPTION, specificFamiliarAbilityName, specificFamiliarGrantedLabels,
  homunculusPorter, specificFamiliarInherentDragon, specificFamiliarSections } from './familiarAbilities'
import type { Character, CompanionEquipment, CompanionEquipmentSlot, ContentEntry } from './types'

const RANK_LETTER = ['U', 'T', 'E', 'M', 'L']
const COMPANION_EQUIPMENT_SLOTS: CompanionEquipmentSlot[] = ['Barding', 'Collar', 'Other', 'Saddle', 'Shoes']
const PET_ABILITIES = ['Amphibious', 'Burrower', 'Climber', 'Darkvision', 'Echolocation', 'Fast Movement', 'Flier', 'Manual Dexterity', 'Scent', 'Tough']
const ADEPT_NOVICE_ENERGY = ['Acid', 'Cold', 'Electricity', 'Fire', 'Mental', 'Poison', 'Void']
const ADEPT_VETERAN_ENERGY = ['Force', 'Sonic', 'Spirit', 'Vitality']
const ADEPT_ENERGY_DISPLAY_ORDER = ['Cold', 'Fire', 'Electricity']
const FOLLOWER_TYPE_OPTIONS = [...FOLLOWER_TYPES].sort((a, b) => a.localeCompare(b))
const followerCount = (c: Character) => c.systems.includes('pf2e') && activeFeatsNamed(c, 'Captain Dedication').length
  ? Math.min(4, 1 + activeFeatsNamed(c, 'Additional Follower').length) : 0
const followerTitle = (c: Character, index: number) => {
  const follower = c.followers?.[index]
  const ancestry = activeFeatsNamed(c, 'Leader of All').length ? follower?.ancestry ?? 'Human' : 'Human'
  return `${ancestry} ${follower?.type ?? 'Follower'}`
}
const PET_ABILITY_NOTES: Record<string, string> = {
  Amphibious: 'Breathes air and water; land and swim Speeds equal highest land or swim Speed.',
  Burrower: 'Burrow Speed 5 feet; can dig Tiny holes.',
  Climber: 'Climb Speed 25 feet.',
  Darkvision: 'Darkvision.',
  Echolocation: 'Precise hearing within 20 feet.',
  Flier: 'Fly Speed 25 feet.',
  'Manual Dexterity': 'Can use up to two limbs as hands for manipulate actions.',
  Scent: 'Imprecise scent within 30 feet.',
}

const petAbilityIndexes = new WeakMap<ContentEntry[], Map<string, ContentEntry[]>>()
function petAbilityEntry(c: Character, entries: ContentEntry[], ability: string): ContentEntry | undefined {
  let index = petAbilityIndexes.get(entries)
  if (!index) {
    index = new Map()
    for (const entry of entries) {
      if (entry.kind !== 'familiar' || entry.deleted) continue
      const key = entry.name.toLowerCase()
      const matches = index.get(key) ?? []
      matches.push(entry)
      index.set(key, matches)
    }
    petAbilityIndexes.set(entries, index)
  }
  return index.get(ability.toLowerCase())?.find(entry => entry.systems.some(system => c.systems.includes(system)))
    ?? (PET_ABILITY_NOTES[ability] ? { id: `pet:${ability}`, name: ability, kind: 'familiar',
      systems: c.systems, source: 'official', level: 1, traits: [], description: PET_ABILITY_NOTES[ability],
      data: {}, effects: [], updatedAt: 0 } : undefined)
}

type MinionAbilityOption = { value: string; label: string; entry?: ContentEntry }
type MinionAbilityPickerItem = {
  key: string
  name: string
  entry?: ContentEntry
  after?: ReactNode
  inactive?: boolean
  unavailable?: string
  removeLabel?: string
  confirmation?: string
  onRemove?: () => void
}

function minionAbilityPicker({ label, items, optionGroups, onAdd, entries, character, children, expanded = false }: {
  label: string
  items: MinionAbilityPickerItem[]
  optionGroups: { label?: string; options: MinionAbilityOption[] }[]
  onAdd?: (value: string) => void
  entries: ContentEntry[]
  character: Character
  children?: ReactNode
  expanded?: boolean
}) {
  const optionCount = optionGroups.reduce((count, group) => count + group.options.length, 0)
  const optionEntries = new Map(optionGroups.flatMap(group => group.options)
    .flatMap(option => option.entry ? [[option.value, option.entry] as const] : []))
  return <div className={expanded ? 'familiar-abilities' : 'gear-runes'}>
    {items.map(item => {
      const onRemove = item.onRemove
      const title = <>
        {item.entry ? <EntryDescription name={item.name} entry={item.entry} entries={entries} character={character} />
          : <span>{item.name}</span>}
        {expanded && <ActionIcon entry={item.entry} />}
        {item.after}
        {item.inactive && <small> (inactive)</small>}
        {item.unavailable && <small title={item.unavailable}> (unavailable)</small>}
        {onRemove && <button type="button" aria-label={item.removeLabel ?? `Remove ${label} ability`}
          onClick={() => confirmRemoval(item.confirmation ?? `ability "${item.name}"`, onRemove)}>×</button>}
      </>
      return expanded ? <div key={item.key} className="familiar-ability">
        <div className="familiar-ability-title">{title}</div>
      </div> : <div key={item.key} className="rune">{title}</div>
    })}
    {children}
    {onAdd && <SearchableSelect aria-label={`${label} ability`} value="" optionCount={optionCount}
      renderDetails={value => {
        const entry = optionEntries.get(value)
        return entry && <EntryDescription name={entry.name} entry={entry} entries={entries} character={character}
          buttonLabel="Details" className="picker-details" deferDetails />
      }} onChange={event => onAdd(event.target.value)}>
      <option value="">+</option>
      {optionGroups.map((group, index) => group.label
        ? group.options.length > 0 && <optgroup key={group.label} label={group.label}>
          {group.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </optgroup>
        : group.options.map(option => <option key={`${index}:${option.value}`} value={option.value}>{option.label}</option>))}
    </SearchableSelect>}
  </div>
}

function familiarDisplayState(c: Character, entries: ContentEntry[], isWasp = false, isAquatic = false, combined = false) {
  const state = familiarSelection(c)
  const seaPet = activeFeatsNamed(c, 'Friend of the Sea').length > 0
  const baseAbilities = (isWasp ? c.waspFamiliar : c.familiar)?.abilities ?? []
  const baseData = isWasp ? c.waspFamiliar : c.familiar
  const waspLimit = combined ? combinedWaspAbilityLimit(c, entries, isWasp) : 0
  const combinedWasp = combined && isWasp
  const combinedPrimary = combined && !isWasp
  const aquaticAbilities = (c.pet?.abilities ?? []).filter(ability => !(seaPet && ['darkvision', 'tough'].includes(ability.toLowerCase())))
  const data = combined ? {
    ...(isWasp ? c.waspFamiliar : c.familiar),
    abilities: [
      ...Array.from({ length: waspLimit }, (_, index) => baseAbilities[index] ?? ''),
      ...Array.from({ length: 2 }, (_, index) => aquaticAbilities[index] ?? ''),
    ],
    abilityOptions: {
      ...c.pet?.abilityOptions,
      ...baseData?.abilityOptions,
      fastMovement: baseAbilities.some(ability => ability.toLowerCase() === 'fast movement')
        ? baseData?.abilityOptions?.fastMovement
        : c.pet?.abilityOptions?.fastMovement ?? c.pet?.fastMovement,
      resistance: [...(baseData?.abilityOptions?.resistance ?? []), ...(c.pet?.abilityOptions?.resistance ?? [])],
      skilled: [...(baseData?.abilityOptions?.skilled ?? []), ...(c.pet?.abilityOptions?.skilled ?? [])],
    },
  } : isAquatic ? c.pet && { ...c.pet, abilityOptions: { ...c.pet.abilityOptions,
    fastMovement: c.pet.abilityOptions?.fastMovement ?? c.pet.fastMovement } } : isWasp ? c.waspFamiliar : c.familiar
  const slotState = isAquatic && !combined
    ? { patronAbility: undefined, dailyAbilityLimit: 2, specificFamiliars: [], selectedSpecific: undefined,
      activeSpecific: undefined, selectableAbilityLimit: 2, emissaryAbility: undefined, leshySecret: undefined, leshyAbility: undefined }
    : familiarAbilitySlots(c, entries, isWasp)
  const { patronAbility, specificFamiliars, selectedSpecific, activeSpecific, emissaryAbility, leshySecret, leshyAbility } = slotState
  const dailyAbilityLimit = slotState.dailyAbilityLimit + (combined ? 2 : 0)
  const selectableAbilityLimit = combined ? waspLimit + 2 : slotState.selectableAbilityLimit
  const glyph = !isWasp && !isAquatic && state.glyph
  const leshy = !isWasp && !isAquatic && state.leshy
  const grants = isAquatic && (!combined || seaPet) ? ['Darkvision', 'Tough'] : activeSpecific ? specificFamiliarGrantedLabels(selectedSpecific) : glyph ? [...GLYPH_FAMILIAR_ABILITIES]
    : leshyAbility ? [leshyAbility] : []
  if (combinedPrimary && seaPet) grants.push('Darkvision', 'Tough')
  if (!isWasp && !isAquatic && c.systems.includes('pf2e') && activeFeatsNamed(c, 'Emissary Familiar').length)
    grants.push('Synchronize Spirit')
  const porter = !isWasp && !isAquatic ? homunculusPorter(c, activeSpecific) : undefined
  const hasPorterSlot = !isWasp && !isAquatic && activeSpecific?.name === 'Homunculus'
  const abilitySlots = (data?.abilities ?? []).map((ability, index) => ({ ability, index }))
    .filter(item => !emissaryAbility || !isDivineEmissaryAbility(item.ability))
    .filter(item => !isAquatic || !!item.ability && !grants.some(grant => grant.toLowerCase() === item.ability.toLowerCase()))
  const savedAbilities = abilitySlots.filter(item => !!item.ability)
  const activeAbilityChoices = abilitySlots.slice(0, selectableAbilityLimit).filter(item => !!item.ability)
  const skillNames = [...FAMILIAR_SKILLS, 'Perception']
  const grantedCount = grants.reduce((count, grant) => count + (/^skilled\s*\(/i.test(grant)
    ? /choice/i.test(grant) ? (/\btwo\b/i.test(grant) ? 2 : 1)
      : Math.max(1, skillNames.filter(skill => new RegExp(`\\b${skill}\\b`, 'i').test(grant)).length)
    : grant === 'Dragon' && specificFamiliarInherentDragon(activeSpecific) ? 0 : 1), 0)
  const selectedCount = combinedWasp ? activeAbilityChoices.length
    : activeAbilityChoices.length + Number(!!patronAbility) + Number(!!emissaryAbility) + Number(!!leshySecret) + grantedCount + Number(!!porter)
  const hasLeshySecretSlot = !isWasp && familiarSelection(c).leshy && activeFeatsNamed(c, 'Leshy Familiar Secrets').length > 0
  const totalCount = combinedWasp ? selectableAbilityLimit : isAquatic ? selectableAbilityLimit + grantedCount : activeSpecific || glyph ? selectableAbilityLimit + Number(!!patronAbility) + Number(!!emissaryAbility)
    + Number(hasLeshySecretSlot) + grantedCount + Number(hasPorterSlot) : dailyAbilityLimit + Number(leshy)
  return { data, patronAbility, specificFamiliars, selectedSpecific,
    activeSpecific, grants, porter, hasPorterSlot, selectableAbilityLimit, savedAbilities, activeAbilityChoices, skillNames, selectedCount, totalCount, emissaryAbility, leshySecret, leshyAbility }
}

const specificFamiliarHeader = (name: string) => /\bfamiliar$/i.test(name) ? name : `${name} Familiar`

const SUMMONED_CREATURES = {
  Leopard: {
    level: 2, traits: ['Medium', 'Animal'],
    abilities: [3, 4, 2, -4, 1, -2], hp: 30, ac: 18, saves: [8, 10, 5],
    perception: 7, senses: 'Low-light vision, scent (imprecise) 30 feet',
    skills: ['Acrobatics +8', 'Athletics +7', 'Stealth +8 (+11 in undergrowth)'], speed: '30 feet, climb 20 feet',
    attacks: [{ name: 'Jaws', traits: 'finesse', bonus: 10, damage: '1d10+3 piercing plus Grab' },
      { name: 'Claw', traits: 'agile, finesse', bonus: 10, damage: '1d6+3 slashing' }],
    specials: [
      { name: 'Maul', actions: 'Single Action', description: 'Make two claw Strikes against a creature grabbed by the leopard; increase the multiple attack penalty after both attacks.' },
      { name: 'Pounce', actions: 'Single Action', description: 'Stride and Strike at the end of the movement; if hidden at the start, remain hidden until after the Strike.' },
      { name: 'Sneak Attack', description: 'Deal 1d4 extra precision damage to off-guard creatures.' },
    ],
    url: 'https://2e.aonprd.com/Monsters.aspx?ID=2865',
  },
  Emganat: {
    level: 3, traits: ['Medium', 'Kucharn'],
    abilities: [2, 4, 1, 0, 0, -2], hp: 38, ac: 18, saves: [8, 11, 7],
    perception: 9, senses: 'Darkvision, motion sense (imprecise) 30 feet', skills: ['Athletics +9', 'Stealth +11'],
    speed: '20 feet, burrow 30 feet', languages: 'Shirren; telepathy 100 feet', resistances: 'acid 5',
    attacks: [{ name: 'Claws', traits: 'agile', bonus: 11, damage: '1d8+4 piercing' },
      { name: 'Acidic Mouth Cannon', traits: 'acid, range increment 15 feet', bonus: 13, damage: '1d8 acid plus 1d4 persistent acid' }],
    specials: [
      { name: 'Colony Mind', description: 'Telepathic communication with allies with colony mind within 30 feet; successful saves against mental effects become critical successes while in range of an ally with colony mind.' },
      { name: 'Burrowing Reveal', actions: 'Reaction', description: 'Before initiative, when a creature enters motion sense range while burrowed, Burrow to emerge before rolling initiative.' },
      { name: 'Coordinated Digestion', description: 'A mouth cannon hit increases existing persistent acid damage dice by one step, up to d8.' },
    ],
    url: 'https://2e.aonsrd.com/creatures/93-emganat',
  },
  Caypin: {
    level: 6, traits: ['Large', 'Amphibious', 'Beast'],
    abilities: [5, 3, 4, -3, -1, -1], hp: 100, ac: 24, saves: [17, 14, 11],
    perception: 14, senses: 'Darkvision', skills: ['Acrobatics +13', 'Athletics +15', 'Stealth +13'],
    speed: '40 feet, swim 30 feet',
    attacks: [{ name: 'Claw', traits: 'agile', bonus: 16, damage: '2d6+8 slashing' },
      { name: 'Jaws', traits: '', bonus: 16, damage: '2d8+8 piercing' }],
    specials: [
      { name: 'Appendage Cluster', description: 'Up to two detached Small minions; each has 30 HP, Speed 20 feet, swim 15 feet, darkvision, and the caypin’s AC, saves, and skills. Jaws +14, 2d4+3 piercing. They share its senses and die if it dies or they move over 100 feet away. Losing both clusters blinds the caypin until one regrows in 3 days.' },
      { name: 'Aquatic Ambush', actions: 'Single Action', description: 'Aquatic Ambush 40 feet.' },
      { name: 'Cluster Onslaught', actions: 'Single Action', description: 'The cluster Tumbles Through using Acrobatics; success deals 3d8 piercing, and critical success also deals 4 persistent bleed.' },
      { name: 'Detach Cluster', actions: 'Single Action', description: 'Detach a cluster into an adjacent square. With both detached, the caypin cannot use its jaws or detach another. An adjacent cluster can reattach with an Interact action.' },
    ],
    url: 'https://2e.aonsrd.com/creatures/183-caypin',
  },
  Squox: {
    level: -1, traits: ['Tiny', 'Animal'],
    abilities: [0, 3, 0, -4, 0, 1], hp: 7, ac: 14, saves: [2, 7, 2],
    perception: 6, senses: 'Low-light vision, scent (imprecise) 30 feet',
    skills: ['Acrobatics +6', 'Stealth +6', 'Thievery +6'], speed: '25 feet, climb 20 feet',
    attacks: [{ name: 'Jaws', traits: 'agile, finesse', bonus: 6, damage: '1d4 piercing' }],
    specials: [{ name: 'Squox Tricks', description: SQUOX_TRICKS_DESCRIPTION }],
    url: 'https://2e.aonsrd.com/creatures/98-squox',
  },
  Shotalashu: {
    level: 2, traits: ['Large', 'Beast'],
    abilities: [2, 4, 2, -3, 3, 2], hp: 35, ac: 18, saves: [8, 10, 11],
    perception: 9, senses: 'Darkvision', skills: ['Acrobatics +8', 'Athletics +8', 'Stealth +8', 'Survival +7'],
    speed: '40 feet', languages: 'Understands Elven and Lashunta; cannot speak',
    attacks: [{ name: 'Claws', traits: 'agile, finesse', bonus: 10, damage: '1d6+2 slashing plus 1d4 mental' }],
    specials: [
      { name: 'Empathic Communication', description: 'Understands simple commands and communicates emotions telepathically to creatures touching it or its linked partner at any distance.' },
      { name: 'Telepathic Link', description: 'A rider bonds after one week and a DC 21 Occultism check; telepathic capabilities grant +4 circumstance. The link lasts until either dies. The survivor is stupefied 2 for 24 hours and cannot form a new link for at least a month.' },
      { name: 'Jungle Stride', description: 'Ignores difficult terrain caused by vegetation.' },
      { name: 'Telepathic Pounce', actions: 'Two Actions', description: 'One creature within 30 feet attempts a DC 18 Will save. Critical success: no effect. Success: –5-foot status penalty to Speed for 1 round. Failure: –10-foot status penalty to Speed for 1 round; the shotalashu can Leap. Critical failure: off-guard and immobilized for 1 round; the shotalashu can Leap.' },
    ],
    url: 'https://app.demiplane.com/nexus/starfinder2e/creatures/shotalashu',
  },
} satisfies Record<string, {
  level: number; traits: string[]; abilities: number[]; hp: number; ac: number; saves: number[]
  perception: number; senses: string; skills: string[]; speed: string; languages?: string; resistances?: string
  attacks: { name: string; traits: string; bonus: number; damage: string }[]
  specials: { name: string; actions?: string; description: string }[]; url: string
}>

function scaledAlly(name: keyof typeof SUMMONED_CREATURES, c: Character) {
  const creature = SUMMONED_CREATURES[name]
  const autoHeighten = getSettings().innateAutoHeighten
  if (!autoHeighten && name !== 'Leopard') return creature
  const rank = autoHeighten ? Math.max(5, Math.ceil(c.level / 2)) : 5
  const target = Math.max(creature.level, Math.min(15, 2 * rank - 5))
  const { ac, checks, skills, hp, attack, damage, ability } = creatureScaling(creature.level, target)
  return { ...creature, level: target, hp: creature.hp + hp, ac: creature.ac + ac,
    abilities: creature.abilities.map(value => value >= 0 ? value + ability : value),
    saves: creature.saves.map(value => value + checks), perception: creature.perception + checks,
    skills: creature.skills.map(value => value.replace(/\+(\d+)/g, (_, n: string) => `+${Number(n) + skills}`)),
    attacks: creature.attacks.map(value => ({ ...value, bonus: value.bonus + attack,
      damage: scaledDamage(value.damage, damage) })),
    specials: creature.specials.map(special => ({ ...special, description: special.name === 'Telepathic Pounce'
      ? special.description.replace('DC 18', `DC ${18 + checks}`)
      : special.name === 'Appendage Cluster'
      ? special.description.replace('30 HP', `${30 + Math.round(hp * 0.3)} HP`)
        .replace('Jaws +14', `Jaws +${14 + attack}`).replace('2d4+3', scaledDamage('2d4+3', damage))
      : special.name === 'Cluster Onslaught'
      ? special.description.replace('3d8 piercing', `${scaledDamage('3d8', damage)} piercing`) : special.description })) }
}

function SummonedMountToggle({ c, entries, save, mountKey }: SectionProps & { mountKey: string }) {
  const mount = summonedMounts(c, entries).find(candidate => candidate.key === mountKey)
  if (!mount) return null
  return <label><input type="checkbox" aria-label={`Mounted on ${mount.name}`} checked={c.mountedSummon === mountKey}
    onChange={event => save({ ...(event.target.checked ? mountedCompanionChange(c, entries, undefined) : {}),
      mountedSummon: event.target.checked ? mountKey : undefined })} /> Mounted</label>
}

function MinionArmorClass({ c, entries = [], ac, protectedByCompanion = false, showProtectSource = true }: {
  c?: Character; entries?: ContentEntry[]; ac?: number | null; protectedByCompanion?: boolean; showProtectSource?: boolean
}) {
  const aura = c ? unifiedLegionAllyAcBonus(c, entries) : 0
  const bonus = Math.max(aura, Number(protectedByCompanion))
  const source = aura ? UNIFIED_LEGION_SHIELD : 'Protect Companion'
  return <span><small>Armor Class</small><b>{ac == null ? '—' : ac + bonus}</b>
    {!!bonus && (aura > 0 || showProtectSource) && <SourceNote source={source}
      note={`+${bonus} Circumstance (${source})${aura ? '; while the shield is raised and this minion is within 30 feet.' : ''}`}
      inlineSource />}
  </span>
}

function MinionSpeed({ speed, note, children }: { speed: string; note?: ReactNode; children?: ReactNode }) {
  const adjusted = getSettings().minionHighestSpeeds ? highestMinionSpeeds(speed) : speed
  const display = adjusted.replace(/(^|,\s*)(?:(climb|fly|swim|burrow)\s+)?(\d+)\s+(?:feet|ft)\b/gi,
    (_, prefix: string, movement: string | undefined, feet: string) =>
      `${prefix}${movement ? `${movement[0].toUpperCase()}${movement.slice(1).toLowerCase()} ` : ''}${feet}`)
  return <section className="companion-actions"><div className="minion-speed"><h5>Speed</h5> {display}{note}</div>{children}</section>
}

function SwarmkeeperSwarm({ c, entries }: Pick<SectionProps, 'c' | 'entries'>) {
  const has = (name: string) => activeFeatsNamed(c, name).length > 0
  const dc = Math.max(classDifficultyClass(c, entries) ?? 0, spellDifficultyClass(c, entries) ?? 0)
  const walk = has('Mobile Swarm') ? 20 : 15
  const speeds = [`${walk} feet`, `climb ${walk} feet`, ...(has('Mobile Swarm') ? ['swim 20 feet'] : []), ...(has('Buzzing Death Cicadas') ? ['fly 20 feet'] : [])]
  const dice = Math.max(1, Math.floor(c.level / 2))
  const ranks = ranksAt(c, entries)
  const base = (breakdown: TotalBreakdown) => breakdown.parts
    .filter(part => !/\((?:circumstance|status)\)/i.test(part.label)).reduce((sum, part) => sum + part.value, 0)
  const specials = ['Swarm Forth', ...(has('Veil of Bugs') ? ['Veil of Bugs'] : []), ...(has('Carried with the Swarm') ? ['Carried with the Swarm'] : []),
    ...(has("Weaver's Web") ? ["Weaver's Web"] : []), ...(has('Distracting Bites') ? ['Distracting Bites'] : [])]
  const save = dc ? ` DC ${dc}` : ''
  const extraAttacks = [
    ...(has('Pyre Ant Sting') ? [{ name: 'Pyre Ant Sting', actions: 'Single Action', damage: { label: 'Persistent poison', dice: 1 + Math.floor((c.level - 4) / 4), sides: 6, type: 'persistent poison' },
      text: `— Fortitude${save}; persistent poison, enfeebled 1 on a critical failure` }] : []),
    ...(has('Sportlebore Choke') ? [{ name: 'Sportlebore Choke', actions: 'Single Action', damage: { label: 'Damage', dice: 4 + Math.max(0, Math.floor((c.level - 8) / 2)), sides: 4, type: 'piercing' },
      text: `— basic Fortitude${save}; sickened 1 (2 on a critical failure); immune for 1 hour` }] : []),
    ...(has('Buzzing Death Cicadas') ? [{ name: 'Death Drone', actions: 'Single Action', damage: { label: 'Damage', dice: 6, sides: 4, type: 'mental' },
      text: `— basic Will${save}; frightened 1 on a failure (2 on a critical failure)` }] : []),
  ]
  return <details className="character-subsection" data-minion-name="Swarm" open>
    <summary><h4>Swarm</h4></summary>
    <div className="gear-traits"><span>{has('Expanded Swarm') ? 'Large or Huge' : 'Large'}</span><span>Swarm</span></div>
    <section className="companion-actions"><h5>Attacks</h5>
      <div className="companion-action"><div className="companion-action-title">
        <DamageRoll name="Swarm Bite and Sting" damage={{ label: 'Bite and Sting', dice, sides: 4, type: 'piercing' }} actions="Single Action" toggleResult />
        <b>Bite and Sting</b><span>— {dice}d4 piercing, basic Reflex{dc ? ` DC ${dc}` : ''}</span></div></div>
      {has('Aphet Flash') && <div className="companion-action"><div className="companion-action-title">
        <b>Aphet Flash</b><span>— Fortitude{save}; dazzled 1 round (2 on a critical failure); once per round</span></div></div>}
      {extraAttacks.map(attack => <div key={attack.name} className="companion-action"><div className="companion-action-title">
        <DamageRoll name={attack.name} damage={attack.damage} actions={attack.actions} toggleResult />
        <b>{attack.name}</b><span>{attack.text}</span></div></div>)}
    </section>
    <section className="companion-actions"><h5>Defenses</h5>
      <div className="gear-stats">
        <span><small>Hit Points</small><b>{maxHp(c, entries)}</b></span>
        <MinionArmorClass c={c} entries={entries} ac={base(armorClassBreakdown(c, entries)) + (isMagicHideActive(c, entries, SWARM_TARGET_ID) ? 1 : 0)}
          protectedByCompanion={protectCompanionApplies(c, entries, { companionId: SWARM_TARGET_ID })} showProtectSource={false} />
        <span><small>Fortitude</small>{signed(base(savingThrowBreakdown(c, entries, 'Fortitude', ranks)))}</span>
        <span><small>Reflex</small>{signed(base(savingThrowBreakdown(c, entries, 'Reflex', ranks)))}</span>
        <span><small>Will</small>{signed(base(savingThrowBreakdown(c, entries, 'Will', ranks)))}</span>
      </div>
      <small>Uses your defenses; damage dealt to the swarm is dealt to you instead.</small>
      <div><small>Resistance</small> physical {c.level}</div>
      <small>Weakness: area and splash damage {c.level}</small>
      <div><small>Immunities</small> grappled, prone, restrained, mental effects that target only a specific number of creatures</div>
    </section>
    <section className="companion-actions"><h5>Special</h5><div>{specials.join(', ')}</div></section>
    <MinionSpeed speed={speeds.join(', ')} />
  </details>
}

function SummonedCreature({ name, displayName = name, protectedByCompanion = false, c, entries, save }: SectionProps & {
  name: keyof typeof SUMMONED_CREATURES; displayName?: string; protectedByCompanion?: boolean
}) {
  const creature: ReturnType<typeof scaledAlly> & { languages?: string; resistances?: string } = scaledAlly(name, c)
  return <details className="character-subsection" open>
    <summary><h4>Summoned {displayName}</h4></summary>
    {name === 'Leopard' && <SourceNote source="Creature Ally"
      note="Leopard statistics are scaled using creature-building benchmarks to the maximum level for the spell rank; this is custom scaling, not standard summon rules." />}
    <div className="gear-traits"><span>Level {creature.level}</span>{creature.traits.map(trait => <span key={trait}>{trait}</span>)}</div>
    <SummonedMountToggle c={c} entries={entries} save={save} mountKey={`ally:${name}`} />
    <div className="gear-stats">{ABILITIES.map((ability, index) =>
      <span key={ability}><small>{ABILITY_LABEL[ability]}</small>{signed(creature.abilities[index])}</span>)}</div>
    <section className="companion-actions"><h5>Attacks</h5>
      {creature.attacks.map(attack => <div key={attack.name} className="companion-action">
        <div className="companion-action-title"><ActionIcon actions="Single Action" /><b>{attack.name}</b>
          {attack.traits && <small>({formatTraitLabel(attack.traits)})</small>}<span>{signed(attack.bonus)}</span><span>— {attack.damage}</span></div>
      </div>)}
    </section>
    <section className="companion-actions"><h5>Defenses</h5><div className="gear-stats">
      <span><small>Hit Points</small><b>{creature.hp}</b></span>
      <MinionArmorClass c={c} entries={entries} ac={creature.ac} protectedByCompanion={protectedByCompanion} />
      {['Fortitude', 'Reflex', 'Will'].map((save, index) => <span key={save}><small>{save}</small>{signed(creature.saves[index])}</span>)}
    </div>{creature.resistances && <div>Resistances {creature.resistances}</div>}</section>
    <section className="companion-actions"><h5>Senses</h5><div><small>Perception</small> <b>{signed(creature.perception)}</b> · {formatSenses(creature.senses)}</div></section>
    <section className="companion-actions"><h5>Skills</h5>{creature.skills.map(skill => <div key={skill}>{skill}</div>)}</section>
    <MinionSpeed speed={creature.speed} />
    {creature.languages && <section className="companion-actions"><h5>Languages</h5><div>{creature.languages}</div></section>}
    <section className="companion-actions"><h5>Special</h5>{creature.specials.map(special =>
      <div key={special.name} className="companion-action">
        <div className="companion-action-title">{'actions' in special && typeof special.actions === 'string' && <ActionIcon actions={special.actions} />}<b>{special.name}</b></div>
        <p className="companion-action-description">{special.description}</p>
      </div>)}</section>
    <a href={creature.url} target="_blank" rel="noreferrer">{name} abilities and statistics</a>
  </details>
}

export function SummonedFiendCard({ fiend, save, c, entries = [], plant = false, undead = false, activeSpells, protectedByCompanion = false }: {
  fiend: SummonedFiend; save: SectionProps['save']; c?: Character; entries?: ContentEntry[]; plant?: boolean; undead?: boolean; activeSpells?: Character['activeSpells']; protectedByCompanion?: boolean
}) {
  if (c) fiend = scaledSummon(c, plant ? 'plant' : undead ? 'undead' : 'fiend', fiend)
  const bonus = (value: number | null | undefined) => value == null ? '—' : signed(value)
  return <details className="character-subsection" open>
    <summary><h4>Summoned {fiend.name}</h4></summary>
    <div className="gear-traits"><span>Level {fiend.level}</span>{fiend.traits.map(trait => <span key={trait}>{trait}</span>)}</div>
    {c && <SummonedMountToggle c={c} entries={entries} save={save} mountKey={`${plant ? 'plant' : undead ? 'undead' : 'fiend'}:${fiend.id}`} />}
    <div className="gear-stats">{ABILITIES.map((ability, index) =>
      <span key={ability}><small>{ABILITY_LABEL[ability]}</small>{bonus(fiend.abilities[index])}</span>)}</div>
    <section className="companion-actions"><h5>Attacks</h5>{fiend.attacks.map((attack, index) =>
      <div key={index} className="companion-action"><ActionIcon actions="Single Action" /> {attack}</div>)}</section>
    <section className="companion-actions"><h5>Defenses</h5><div className="gear-stats">
      <span><small>Hit Points</small><b>{fiend.hp ?? '—'}</b></span>
      <MinionArmorClass c={c} entries={entries} ac={fiend.ac} protectedByCompanion={protectedByCompanion} />
      {['Fortitude', 'Reflex', 'Will'].map((name, index) => <span key={name}><small>{name}</small>{bonus(fiend.saves[index])}</span>)}
    </div>{fiend.resistances && <div>Resistances {fiend.resistances}</div>}
      {fiend.weaknesses && <div>Weaknesses {fiend.weaknesses}</div>}</section>
    <section className="companion-actions"><h5>Senses</h5><div><small>Perception</small> <b>{bonus(fiend.perception)}</b> · {formatSenses(fiend.senses)}</div></section>
    <section className="companion-actions"><h5>Skills</h5><div>{fiend.skills}</div></section>
    <MinionSpeed speed={fiend.speed} />
    <a href={fiend.url} target="_blank" rel="noreferrer">{fiend.name} abilities and statistics</a>
    <button type="button" aria-label={`Dismiss summoned ${fiend.name}`} onClick={() => confirmRemoval(`summoned ${fiend.name}`, () => save(plant
      ? { summonedPlant: undefined, ...(c?.mountedSummon === `plant:${fiend.id}` ? { mountedSummon: undefined } : {}) }
      : undead ? { summonedUndead: undefined, activeSpells: activeSpells?.filter(spell => spell !== 'Summon Undead'),
        ...(c?.mountedSummon === `undead:${fiend.id}` ? { mountedSummon: undefined } : {}) }
        : { summonedFiend: undefined, activeSpells: activeSpells?.filter(spell => spell !== summonSpellName(fiend)),
          ...(c?.mountedSummon === `fiend:${fiend.id}` ? { mountedSummon: undefined } : {}) }))}>Dismiss</button>
  </details>
}

const companionEntryCache = new WeakMap<ContentEntry[], Map<boolean, ContentEntry[]>>()
const companionTypeCache = new WeakMap<ContentEntry[], ContentEntry[]>()

function companionEntriesFor(entries: ContentEntry[], needsConstructEntry: boolean) {
  let variants = companionEntryCache.get(entries)
  if (!variants) companionEntryCache.set(entries, variants = new Map())
  let result = variants.get(needsConstructEntry)
  if (!result) {
    result = needsConstructEntry && !entries.some(entry => entry.id === CONSTRUCT_COMPANION_ENTRY.id)
      ? [...entries, CONSTRUCT_COMPANION_ENTRY] : entries
    variants.set(needsConstructEntry, result)
  }
  return result
}

function companionTypes(entries: ContentEntry[]) {
  let types = companionTypeCache.get(entries)
  if (!types) {
    types = entries.filter(entry => entry.kind === 'companion' && !entry.deleted)
      .sort((a, b) => a.name.localeCompare(b.name))
    companionTypeCache.set(entries, types)
  }
  return types
}

const UNDEAD_FAMILIAR_TRAIT: ContentEntry = {
  id: 'undead-familiar-trait', systems: ['pf2e'], name: 'Undead', kind: 'trait', source: 'official', level: 0,
  traits: [], description: "Immune to bleed, death effects, disease, mental, and poison. Can't choose familiar abilities that change its trait, such as Construct or Dragon. Can be targeted by spells and abilities that target your thralls. If destroyed, can be raised during next daily preparations.",
  data: {}, effects: [], updatedAt: 0,
}

function minionSummaryData(c: Character) {
  const companions = c.companions ?? []
  const advancement = companionAdvancement(c)
  const constructAdvancement = constructCompanionAdvancement(c)
  const stage = [advancement.advanced, advancement.mature ? 'Mature' : 'Young'].find(Boolean)
  const { leshy, undeadFamiliar, crocodileFamiliar, familiar, wasp, spiritFamiliar, glyph } = familiarSelection(c)
  const seaFriend = activeFeatsNamed(c, 'Friend of the Sea').length > 0
  const pet = seaFriend || activeFeatsNamed(c, 'Pet').length > 0
    || activeFeatsNamed(c, 'Beast Trainer').some(feat => feat.choice === 'Pet')
  return { companions, advancement, constructAdvancement, stage, leshy, undeadFamiliar, crocodileFamiliar, familiar, wasp,
    spiritFamiliar, glyph, seaFriend, pet }
}

export function companionTitle(c: Character, index: number, includeMounted = true) {
  const companion = c.companions![index]
  const advancement = companion.type === CONSTRUCT_COMPANION_NAME
    ? constructCompanionAdvancement(c) : companionAdvancementFor(c, index)
  const stage = companion.type === CONSTRUCT_COMPANION_NAME ? CONSTRUCT_STAGES[(advancement as { constructStage?: number }).constructStage ?? 0]
    : advancement.advanced ?? (advancement.mature ? 'Mature' : 'Young')
  const name = companion.name?.trim()
  return `${stage} ${companion.type}${name && name !== companion.type && !/^n\/?a$/i.test(name) ? ` (${name})` : ''}`
    + (includeMounted && c.mountedCompanionId === companion.id ? ' (Mounted)' : '')
}

export function companionStrikeDamage(expression: string) {
  const flatPoison = /^(\d+)d(\d+)([+-]\d+)?\s+(.+?)\s+\+\s+(\d+)\s+(poison)$/i.exec(expression.trim())
  if (flatPoison) return {
    label: 'Damage', dice: Number(flatPoison[1]), sides: Number(flatPoison[2]), bonus: Number(flatPoison[3] ?? 0),
    type: flatPoison[4], additional: { dice: 0, sides: 0, bonus: Number(flatPoison[5]), type: flatPoison[6] },
  }
  const dice = /^(\d+)d(\d+)([+-]\d+)?\s+(.+?)(?:\s+plus\s+(\d+)d(\d+)([+-]\d+)?\s+(.+))?$/i.exec(expression.trim())
  if (dice) return {
    label: 'Damage', dice: Number(dice[1]), sides: Number(dice[2]), bonus: Number(dice[3] ?? 0), type: dice[4],
    ...(dice[5] ? { additional: { label: 'Additional damage', dice: Number(dice[5]), sides: Number(dice[6]),
      bonus: Number(dice[7] ?? 0), type: dice[8] } } : {}),
  }
  const flat = /^([+-]?\d+)\s+(.+)$/.exec(expression.trim())
  return flat ? { label: 'Damage', dice: 0, sides: 0, bonus: Number(flat[1]), type: flat[2] } : undefined
}

function SortedMinionSections({ children }: { children: ReactNode }) {
  const name = (child: ReactNode): string => {
    if (!isValidElement<Record<string, unknown>>(child)) return ''
    if (child.type === Fragment) return Children.toArray(child.props.children as ReactNode).map(name).find(Boolean) ?? ''
    if (child.type === ServoShellMinibot) return 'Minibot'
    if (child.type === SummonedCreature) return `Summoned ${child.props.displayName ?? child.props.name}`
    if (child.type === SummonedFiendCard) return `Summoned ${(child.props.fiend as SummonedFiend).name}`
    return String(child.props['data-minion-name'] ?? '')
  }
  return <>{Children.toArray(children).sort((a, b) => name(a).localeCompare(name(b), undefined, { sensitivity: 'base' }))}</>
}

function MinionFerocity({ c, ferocity, entries, active, onChange, companionName }: {
  c: Character; ferocity: ReturnType<typeof minionFerocity>; entries?: ContentEntry[]
  active?: boolean; onChange?: (active: boolean) => void; companionName?: string
}) {
  if (!ferocity) return null
  const name = adoptedAncestryText(c, 'Orc Ferocity')
  const description = `Once per day, when reduced to 0 HP but not immediately killed, remain at 1 HP instead of being knocked out; wounded increases by 1. One reaction per round, usable only for ${name}.`
    + (ferocity.temporaryHp > 0 ? ` Gain ${ferocity.temporaryHp} temporary HP when using ${name}.` : '')
  return <section className="companion-actions" aria-label={name}>
    <h5>Reactions</h5>
    {entries ? <div className="familiar-abilities"><div className="familiar-ability"><div className="familiar-ability-title">
      <EntryDescription name={name} character={c} entries={entries} hideButtonActions entry={{
        id: 'minion-ferocity', systems: c.systems, kind: 'feat', source: 'official', name, level: c.level,
        traits: [], description, data: { actions: 'Reaction' }, effects: [], updatedAt: 0,
      }} />
      <ActionIcon actions="Reaction" />
      {onChange && <label><input type="checkbox" aria-label={`${name} on ${companionName} active`}
        checked={!!active} onChange={event => onChange(event.target.checked)} /> Active</label>}
    </div></div></div> : <div className="companion-action">
      <div className="companion-action-title">
        <ActionIcon actions="Reaction" /><b>{name}</b>
      </div>
      <p className="companion-action-description">{description}</p>
    </div>}
  </section>
}

export function CompanionEquipmentSlots({ c, companion, entries, save, size, hasMount = false }: {
  c: Character
  companion: NonNullable<Character['companions']>[number]
  entries: SectionProps['entries']
  save: SectionProps['save']
  size?: string
  hasMount?: boolean
}) {
  const options = [...companionEquipmentEntries(entries).filter(entry => entry.systems.some(system => c.systems.includes(system))
    && (!/\bbarding\b/i.test(entry.name) || /\bsaddle\b/i.test(entry.name))),
    ...bardingOptions(entries, c.level, size).filter(entry => entry.systems.some(system => c.systems.includes(system)))]
  const selectedOther = Array.isArray(companion.equipment?.Other)
    ? companion.equipment.Other
    : companion.equipment?.Other ? [companion.equipment.Other] : []
  const automatic = automaticCompanionEquipment(c, entries, companion, hasMount)
  const bySlot = (slot: CompanionEquipmentSlot, selectedIds: string[] = []) => {
    const matches = options.filter(entry => {
      const text = `${entry.name} ${entry.traits.join(' ')} ${String(entry.data.item_category ?? '')} ${String(entry.data.item_subcategory ?? '')}`
      switch (slot) {
        case 'Barding': return !!entry.data.barding_type
        case 'Collar': return /\bcollar\b/i.test(text)
        case 'Saddle': return /\bsaddle\b/i.test(text)
        case 'Shoes': return /\b(?:shoes|boots|horseshoes?)\b/i.test(text)
        case 'Other': return ['steadyfoottassel', 'hostelingstatuette'].includes(entry.name.toLowerCase().replace(/[^a-z0-9]/g, ''))
      }
    }).sort((a, b) => a.name.localeCompare(b.name) || a.level - b.level)
    const unique = new Map<string, ContentEntry>()
    for (const entry of matches) {
      const key = entry.name.trim().toLowerCase()
      if (!unique.has(key) || selectedIds.includes(entry.id)) unique.set(key, entry)
    }
    return [...unique.values()]
  }
  const saveEquipment = (equipment: NonNullable<typeof companion.equipment>) => {
    save({ companions: (c.companions ?? []).map(current => current.id === companion.id
      ? { ...current, equipment: Object.keys(equipment).length ? equipment : undefined } : current) })
  }
  const update = (slot: Exclude<CompanionEquipmentSlot, 'Other'>, item: NonNullable<typeof companion.equipment>[Exclude<CompanionEquipmentSlot, 'Other'>] | undefined) => {
    const equipment = { ...companion.equipment }
    if (item) equipment[slot] = item
    else delete equipment[slot]
    saveEquipment(equipment)
  }
  const updateOther = (item: Pick<CompanionEquipment, 'entryId' | 'name'>, checked: boolean) => {
    const equipment = { ...companion.equipment }
    const current = selectedOther.filter(other => other.entryId !== item.entryId)
    const next = checked ? [...current, { ...item, qty: 1 }] : current
    if (next.length) equipment.Other = next.sort((a, b) => a.name.localeCompare(b.name))
    else delete equipment.Other
    saveEquipment(equipment)
  }
  const itemName = (name: string) => companionItemName(companion.type, name)
  const itemTag = (slot: CompanionEquipmentSlot, item: CompanionEquipment, entry?: ContentEntry, locked = false, inactive = false) =>
    <div key={item.entryId} className="rune">
      <EntryDescription name={itemName(entry?.name ?? item.name)} entry={entry} entries={entries} character={c} />
      {!entry && <span> (unavailable)</span>}
      {inactive && <small> (inactive)</small>}
      {!locked && <button type="button" aria-label={`Remove ${companion.name || companion.type} ${slot === 'Shoes' ? companionFootwearSlotName(companion.type, entry?.name ?? item.name) : slot}: ${itemName(entry?.name ?? item.name)}`}
        onClick={() => confirmRemoval(`"${entry?.name ?? item.name}"`, () =>
          slot === 'Other' ? updateOther(item, false) : update(slot, undefined))}>×</button>}
    </div>
  return <section className="col companion-equipment" aria-label={`${companion.name || companion.type} equipment`}>
    <h5>Equipment</h5>
    {COMPANION_EQUIPMENT_SLOTS.map(slot => {
      if (slot === 'Saddle' && !hasMount) return null
      if (slot === 'Other') {
        const selectedIds = selectedOther.map(item => item.entryId)
        const slotOptions = bySlot(slot, selectedIds)
        const granted = automatic.filter(item => item.slot === slot).map(item => item.entry)
        const remaining = slotOptions.filter(entry => !selectedIds.includes(entry.id) && !granted.some(item => item.name === entry.name))
        return <div key={slot} className="row companion-equipment-slot companion-other-equipment" role="group"
          aria-label={`${companion.name || companion.type} Other equipment`}>
          <strong>Other</strong>
          {granted.map(entry => itemTag(slot, { entryId: entry.id, name: entry.name, qty: 1 }, entry, true))}
          {[...selectedOther].filter(item => !granted.some(entry => entry.name === item.name)).sort((a, b) => a.name.localeCompare(b.name))
            .map(item => itemTag(slot, item, slotOptions.find(entry => entry.id === item.entryId)))}
          {remaining.length > 0 && <SearchableSelect aria-label={`${companion.name || companion.type} Add other equipment`}
            value="" optionCount={remaining.length} optionLevel={value => remaining.find(option => option.id === value)?.level} renderDetails={value => {
              const entry = remaining.find(option => option.id === value)
              return entry && <EntryDescription name={itemName(entry.name)} entry={entry} entries={entries} character={c} buttonLabel="Details" deferDetails />
            }} onChange={event => {
              const entry = remaining.find(option => option.id === event.target.value)
              if (entry) updateOther({ entryId: entry.id, name: entry.name }, true)
            }}>
            <option value="">Choose other equipment...</option>
            {remaining.map(entry => <option key={entry.id} value={entry.id}>{itemName(entry.name)}</option>)}
          </SearchableSelect>}
        </div>
      }
      const selected = companion.equipment?.[slot]
      const granted = automatic.find(item => item.slot === slot)?.entry
      const slotLabel = slot === 'Shoes' ? companionFootwearSlotName(companion.type, granted?.name ?? selected?.name) : slot
      const slotOptions = bySlot(slot, selected ? [selected.entryId] : [])
      const selectedEntry = selected && (slot === 'Barding'
        ? equippedBarding(entries, c.level, selected, size) : slotOptions.find(entry => entry.id === selected.entryId))
      const choose = (event: { target: { value: string } }) => {
        const entry = slotOptions.find(option => option.id === event.target.value)
        if (entry) update(slot, { entryId: entry.id, name: entry.name, qty: 1 })
      }
      const picker = <SearchableSelect aria-label={`${companion.name || companion.type} ${slotLabel} equipment`}
        value={slot === 'Barding' ? selectedEntry?.id ?? '' : ''}
        onClear={slot === 'Barding' && selectedEntry ? () => confirmRemoval(`"${selectedEntry.name}"`, () => update(slot, undefined)) : undefined}
        optionCount={slotOptions.length} optionLevel={value => slotOptions.find(option => option.id === value)?.level}
        renderDetails={value => {
          const entry = slotOptions.find(option => option.id === value)
          return entry && <EntryDescription name={itemName(entry.name)} entry={entry} entries={entries} character={c} buttonLabel="Details" deferDetails />
        }} onChange={choose}>
        <option value="">{slot === 'Barding' ? 'None' : `Choose ${slotLabel.toLowerCase()}...`}</option>
        {slotOptions.map(entry => <option key={entry.id} value={entry.id}>{itemName(entry.name)}</option>)}
      </SearchableSelect>
      return <div key={slot} className="row companion-equipment-slot">
        <strong>{slotLabel}</strong>
        {slot === 'Barding'
          ? <>{selected && !selectedEntry && itemTag(slot, selected, selectedEntry)}{picker}</>
          : granted ? <>{itemTag(slot, { entryId: granted.id, name: granted.name, qty: 1 }, granted, true)}
            {selected && !(slot === 'Shoes' ? /^Alacritous Horseshoes(?: \(Greater\))?$/.test(selected.name) : selected.name === granted.name)
              && itemTag(slot, selected, selectedEntry, false, true)}</>
            : selected ? itemTag(slot, selected, selectedEntry) : picker}
      </div>
    })}
  </section>
}

export function MinionsSummary({ c, entries = [] }: Pick<SectionProps, 'c'> & Partial<Pick<SectionProps, 'entries'>>) {
  const { companions, leshy, undeadFamiliar, crocodileFamiliar, familiar, wasp, spiritFamiliar, glyph, seaFriend, pet } = minionSummaryData(c)
  const aquaticFamiliar = aquaticPetFamiliar(c)
  const combinedFamiliars = combineWaspAndAquaticFamiliar(c)
  const combinedAlchemical = combineFamiliarAndPet(c)
  const lashuntaAlly = activeLashuntaAlly(c)
  const servoShell = technomancerFirmwareLanguages(c, entries).has('ServoShell')
  const familiarState = familiar ? familiarDisplayState(c, entries, false, false, combinedAlchemical) : undefined
  const waspState = wasp ? familiarDisplayState(c, entries, true, combinedFamiliars, combinedFamiliars) : undefined
  const familiarName = familiarState?.activeSpecific ? specificFamiliarHeader(familiarState.activeSpecific.name)
    : spiritFamiliar ? 'Spirit Familiar' : leshy ? 'Leshy Familiar' : undeadFamiliar ? 'Undead Familiar'
      : crocodileFamiliar ? 'Crocodile Familiar' : glyph ? 'Glyph Familiar' : c.className === 'Witch' ? "Witch's Familiar" : 'Familiar'
  return <summary className="character-section-summary">
    <strong>Minions</strong>
    <span>{[...companions.map((_, index) => companionTitle(c, index)),
      ...(c.systems.includes('sf2e') && mechanicExocortexes(c).includes('Drone') ? ['Drone'] : []),
      ...(c.systems.includes('sf2e') && mechanicExocortexes(c).includes('Turret') ? [turretName(c)] : []),
      ...(servoShell ? [c.servoShellMinibot?.name?.trim() || 'Minibot'] : []),
      ...(familiarState ? [`${familiarName} (${familiarState.selectedCount}/${familiarState.totalCount})`] : []),
      ...(waspState ? [`Wasp Familiar (${waspState.selectedCount}/${waspState.totalCount})`] : []),
      ...(pet && !combinedFamiliars && !combinedAlchemical ? [seaFriend ? aquaticFamiliar
        ? (() => { const state = familiarDisplayState(c, entries, false, true); return `Aquatic Pet (${state.selectedCount}/${state.totalCount})` })()
        : 'Aquatic Pet' : 'Pet'] : []), ...(activeFeatsNamed(c, 'Swarmkeeper Dedication').length ? ['Swarm'] : []), ...(activeCaypinAlly(c) ? ['Summoned Caypin'] : []),
      ...(activeCatAlly(c) ? ['Summoned Cat'] : []),
      ...Array.from({ length: followerCount(c) }, (_, index) => {
        return followerTitle(c, index)
      }),
      ...(lashuntaAlly ? [`Summoned ${lashuntaAlly}`] : []),
      ...(activeShirrenAlly(c) ? ['Summoned Kucharn'] : []),
      ...(c.activeSpells?.includes('Marvelous Mount') ? ['Marvelous Mount'] : []),
      ...(c.summonedPlant ? [`Summoned ${c.summonedPlant.name}`] : []),
      ...(c.summonedUndead ? [`Summoned ${c.summonedUndead.name}`] : []),
      ...(activeSummonedFiend(c) ? [`Summoned ${activeSummonedFiend(c)!.name}`] : [])]
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })).join(', ') || '0 minions'}</span>
  </summary>
}

export function MinionsSection(props: SectionProps) {
  return <details className="character-section">
    <MinionsSummary {...props} />
    <MinionsContent {...props} />
  </details>
}

export function ServoShellMinibot({ c, entries, save }: SectionProps) {
  const state = c.servoShellMinibot ?? {}
  const name = state.name?.trim() || 'Minibot'
  const types = minibotTypes(entries)
  const minibot = scaledMinibot(entries, state.type, c.level)
  const maxHp = servoShellMinibotMaxHp(c.level)
  const currentHp = Math.max(0, Math.min(maxHp, Math.floor(state.currentHp ?? maxHp)))
  return <details className="character-subsection" data-minion-name="Minibot" open>
    <summary><h4>{name}</h4></summary>
    <div className="gear-traits"><span>Tech Minion</span></div>
    <label>Name{' '}
      <input type="text" aria-label="Minibot name" value={state.name ?? 'Minibot'}
        onChange={event => save({ servoShellMinibot: { ...state, name: event.target.value || undefined } })} />
    </label>
    <section className="companion-actions">
      <h5>Defenses</h5>
      <div className="gear-stats"><span><small>Hit Points</small><b>{currentHp} / {maxHp}</b></span></div>
      <div className="row">
        <label>Current HP{' '}
          <input type="number" aria-label={`${name} current HP`} min={0} max={maxHp} step={1} value={currentHp}
            onChange={event => {
              const value = Number(event.target.value)
              if (!Number.isFinite(value)) return
              save({ servoShellMinibot: { ...state, currentHp: Math.max(0, Math.min(maxHp, Math.floor(value))),
                ...(value <= 0 ? { summoned: false } : {}) } })
            }} />
        </label>
        <button type="button" aria-label={`Repair ${name} during Refocus`} disabled={currentHp >= maxHp}
          onClick={() => save({ servoShellMinibot: { ...state, currentHp: maxHp } })}>Repair during Refocus</button>
      </div>
    </section>
    <SearchableSelect aria-label={`${name} model`} value={state.type ?? ''}
      onChange={event => save({ servoShellMinibot: { ...state, type: event.target.value || undefined } })}>
      <option value="">* Choose minibot</option>
      {types.map(type => <option key={type}>{type}</option>)}
    </SearchableSelect>
    {minibot && <div className="companion-action">
      <div className="companion-action-title"><b>{minibot.name}</b></div>
      <EntryDescription name={minibot.name} entry={minibot} entries={entries} character={c} />
    </div>}
  </details>
}

export function FollowerCards({ c, entries, save }: SectionProps) {
  const count = followerCount(c)
  if (!count) return []
  const protectedByCompanion = protectCompanionApplies(c, entries)
  const chooseAncestry = activeFeatsNamed(c, 'Leader of All').length > 0
  const ancestries = chooseAncestry ? [...new Set(entries.filter(entry => entry.kind === 'ancestry' && !entry.deleted
    && entry.systems.includes('pf2e')).map(entry => entry.name))].sort((a, b) => a.localeCompare(b)) : []
  const update = (index: number, patch: Partial<NonNullable<Character['followers']>[number]>) => {
    const followers = [...(c.followers ?? [])]
    while (followers.length <= index) followers.push({})
    followers[index] = { ...followers[index], ...patch }
    save({ followers })
  }
  return Array.from({ length: count }, (_, index) => {
    const follower = c.followers?.[index]
    const typeIndex = FOLLOWER_TYPES.indexOf(follower?.type ?? '')
    const stage = followerStage(c)
    const stats = followerStats(c, follower?.type, follower?.adeptSkill, follower?.ancestry ?? 'Human')
    const selectedAdeptEnergyTypes = follower?.type === 'Adept'
      ? (follower.energyTypes ?? []).slice(0, stage >= 2 ? 3 : 2).filter(Boolean) : []
    const adeptEnergyTypes = [
      ...ADEPT_ENERGY_DISPLAY_ORDER.filter(type => selectedAdeptEnergyTypes.includes(type)),
      ...selectedAdeptEnergyTypes.filter(type => !ADEPT_ENERGY_DISPLAY_ORDER.includes(type)),
    ]
    const specials: { name: string; actions?: string; text: string }[] = []
    if (follower?.type === 'Sharpshooter') {
      specials.push({ name: 'Take Aim', actions: 'Two Actions', text: `Make a ranged Strike with a +2 circumstance bonus to attack${stage >= 2 ? ', ignoring concealment' : ''}.` })
      if (stage >= 1) specials.push({ name: 'Slowing Shot', text: 'Ranged Strike damage reduces target Speeds by 5 feet for 1 round, or 10 feet on a critical hit.' })
      if (stage >= 3) specials.push({ name: 'Following Shot', actions: 'Free Action', text: 'Once per turn, after a ranged critical hit with a reload 0 weapon, Strike again with that weapon at the same multiple attack penalty; this Strike counts toward the penalty.' })
    } else if (follower?.type === 'Berserker') {
      specials.push({ name: 'Berserker', text: `After taking damage, gain a +${stage + 1} status bonus to the next damage roll before the end of your next turn.` })
      if (stage >= 2) specials.push({ name: 'Reckless Attack', actions: 'Free Action', text: 'Once per turn when Directed, gain +1 circumstance to the next attack this turn; remain off-guard until your next turn.' })
      if (stage >= 3) specials.push({ name: 'Share the Pain', actions: 'Reaction', text: 'When critically hit by a creature within reach, make a melee Strike against it. Gain a reaction when Directed, lost at the start of your next turn if unused.' })
    } else if (follower?.type === 'Medic') {
      specials.push({ name: 'Battle Medicine', actions: 'Single Action', text: stage === 0 ? 'Has Battle Medicine and a healer’s toolkit.'
        : `Has Battle Medicine and a healer’s toolkit; may treat a temporarily immune creature once per ${stage === 3 ? 'hour' : 'day'}.` })
      if (stage >= 1) specials.push({ name: 'Scalpel', text: `${stage === 3 ? '2' : '1'} persistent bleed on a Strike, or ${stage === 3 ? '2d6' : '1d6'} on a critical hit.` })
      if (stage >= 2) specials.push({ name: 'Medic’s Treatment', actions: 'Single Action', text: 'With a healer’s toolkit, attempt a Medicine counteract check against an adjacent creature’s clumsy, enfeebled, sickened, or stupefied condition; counteract rank is half the follower’s level.' })
      if (stage >= 3) specials.push({ name: 'Quick Treatment', actions: 'Single Action', text: 'Once per round, Stride then Administer First Aid, Battle Medicine, Medic’s Treatment, or Treat Poison.' })
    } else if (follower?.type === 'Scout') {
      specials.push({ name: 'Precision Damage', text: `Deals ${stage >= 2 ? '1d6' : '1d4'} extra precision damage against off-guard targets.` })
      specials.push({ name: 'Exploration', text: stage === 3 ? 'Can Scout, Avoid Notice, and Search together without spending your exploration activity.'
        : `Can Scout${stage >= 1 ? ' or Search' : ''} without spending your exploration activity.` })
      if (stage >= 2) specials.push({ name: 'Exploit Injury', actions: 'Single Action', text: 'After a successful melee Strike against an off-guard target, keep it off-guard until the end of your next turn.' })
    } else if (follower?.type === 'Shieldbearer') {
      const shields = [[5, 20, 10], [6, 40, 20], [8, 64, 32], [10, 100, 50]]
      const [hardness, hp, bt] = shields[stage]
      specials.push({ name: 'Shield', text: `Hardness ${hardness}, HP ${hp}, BT ${bt}; Raise a Shield grants +2 circumstance AC. Has Shield Block and gains a reaction when Directed.${stage >= 1 ? ` Can Shield Block for ${stage >= 2 ? 'an adjacent ally' : 'you while adjacent'}.` : ''}${stage >= 3 ? ' Gains an additional reaction for Shield Block protecting themself.' : ''}` })
      if (stage >= 2) specials.push({ name: 'Bulwark', text: 'Armor has the bulwark trait; the kit includes a repair toolkit.' })
    } else if (follower?.type === 'Adept') {
      specials.push({ name: 'Spellshaped Blast', actions: 'Two Actions', text: 'Make an energy blast with two choices: fatal d8, 120-foot range, or splash damage equal to its damage dice.' })
      if (stage >= 2) {
        specials.push({ name: 'Dagger Energy', text: `Dagger Strikes deal ${stage === 3 ? 5 : 3} additional damage of each selected energy type.` })
        specials.push({ name: 'Energy Deflection', actions: 'Reaction', text: `Protect yourself or an ally within 10 feet against eligible energy damage: resistance ${Math.floor(c.level / 2)}, or ${c.level} against a selected blast damage type. Target is then immune for 1 minute.` })
      }
      if (stage >= 3 && stats) specials.push({ name: 'Energy Wave', actions: 'Two Actions', text: `Deal energy blast damage in a 15-foot or 30-foot cone with a basic Reflex save against DC ${10 + c.level + 4 + stats.attributes.int}. Recharge after 1d6 rounds.` })
    }
    return <details className="character-subsection" data-minion-name={followerTitle(c, index)} open key={`follower:${index}`}>
      <summary><h4>{followerTitle(c, index)}</h4></summary>
      <div className="gear-traits"><span>Level {c.level}</span><span>{FOLLOWER_STAGES[stage]}</span><span>Minion</span></div>
      <select aria-label={`Follower ${index + 1} type`} value={follower?.type ?? ''}
        onChange={event => update(index, { type: event.target.value || undefined })}>
        <option value="">Choose follower...</option>{FOLLOWER_TYPE_OPTIONS.map(type => <option key={type}>{type}</option>)}
      </select>
      {chooseAncestry && <SearchableSelect aria-label={`Follower ${index + 1} ancestry`}
        value={follower?.ancestry ?? 'Human'} onChange={event => update(index, { ancestry: event.target.value })}>
        {[...new Set(['Human', follower?.ancestry].filter((name): name is string => !!name && !ancestries.includes(name)))]
          .map(name => <option key={name}>{name}</option>)}
        {ancestries.map(name => <option key={name}>{name}</option>)}
      </SearchableSelect>}
      {follower?.type === 'Adept' && <label>Skill <select aria-label={`Follower ${index + 1} adept skill`}
        value={follower.adeptSkill ?? ''} onChange={event => update(index, { adeptSkill: event.target.value || undefined })}>
        <option value="">Choose skill...</option>{['Nature', 'Occultism', 'Religion'].map(skill => <option key={skill}>{skill}</option>)}
      </select></label>}
      {follower?.type === 'Adept' && Array.from({ length: stage >= 2 ? 3 : 2 }, (_, slot) => {
        const selected = follower.energyTypes ?? []
        const choices = slot === 2 ? [...ADEPT_NOVICE_ENERGY, ...ADEPT_VETERAN_ENERGY] : ADEPT_NOVICE_ENERGY
        return <select key={slot} aria-label={`Follower ${index + 1} energy ${slot + 1}`}
          value={selected[slot] ?? ''} onChange={event => {
            const energyTypes = [...selected]
            while (energyTypes.length <= slot) energyTypes.push('')
            energyTypes[slot] = event.target.value
            update(index, { energyTypes })
          }}>
          <option value="">Choose energy...</option>
          {choices.map(energy => <option key={energy} disabled={selected.slice(0, stage >= 2 ? 3 : 2).some((value, i) => i !== slot && value === energy)}>{energy}</option>)}
        </select>
      })}
      {stats && <>
        <div className="gear-stats">{ABILITIES.map(ability => <span key={ability}><small>{ABILITY_LABEL[ability]}</small>{signed(stats.attributes[ability])}</span>)}</div>
        <section className="companion-actions"><h5>Attacks</h5>{stats.attacks.map(attack => {
          const name = `Follower ${index + 1} ${attack.name}`
          const kind = attack.ranged ? 'Ranged' : 'Melee'
          const range = attack.ranged ? /\brange(?: increment)?\s+(\d+)/i.exec(attack.traits)?.[1] : undefined
          const displayKind = `${kind}${range ? ` (${range})` : ''}`
          const traits = attack.traits.split(',').map(trait => trait.trim())
            .filter(trait => trait && !(range && /^range(?: increment)?\s+\d+/i.test(trait)))
          const damageType = attack.type === 'chosen energy'
            ? adeptEnergyTypes.join('/') || 'Chosen Energy'
            : attack.type.replace(/^./, letter => letter.toUpperCase())
          const damage = attack.damage.replace(attack.type, damageType)
          const strikeDamage = companionStrikeDamage(damage)
          const adeptDaggerComponents = follower?.type === 'Adept' && attack.name === 'Dagger' && stage >= 2
            ? adeptEnergyTypes.map(type => ({ dice: 0, sides: 0, bonus: stage === 3 ? 5 : 3, type })) : []
          const extraComponents = [
            ...adeptDaggerComponents,
            ...(attack.persistentBleed ? [{ dice: 0, sides: 0, bonus: attack.persistentBleed,
              type: 'persistent bleed', displayType: 'Persistent Bleed' }] : []),
          ]
          const rolledDamage = strikeDamage && extraComponents.length
            ? { ...strikeDamage, components: extraComponents } : strikeDamage
          const damageDisplay = `${damage}${adeptDaggerComponents.map(component => ` + ${component.bonus} ${component.type}`).join('')}`
            + `${attack.persistentBleed ? ` + ${attack.persistentBleed} Persistent Bleed` : ''}`
          const agile = /\bagile\b/i.test(attack.traits)
          return <div className="companion-action" key={attack.name}><div className="companion-action-title">
            <b>{attack.name}</b>
            <ActionIcon actions="Single Action" />
            <AttackRollButton label={`${name} attack`} bonus={attack.bonus} penalties={[0, agile ? -4 : -5, agile ? -8 : -10]} kind={kind} range={range} />
            {rolledDamage ? <DamageRoll name={name} damage={rolledDamage} toggleResult preserveDamage resultOnButton
              buttonLabel={`${displayKind} Damage`} buttonText={`${displayKind} Damage ${damageDisplay}`} />
              : <span>{displayKind} Damage {damageDisplay}</span>}
          </div>{traits.length > 0 && <GearTraits traits={traits} entries={entries} system="pf2e" />}</div>
        })}</section>
        <section className="companion-actions"><h5>Defenses</h5><div className="gear-stats">
          <span><small>Hit Points</small><b>{stats.hp}</b></span>
          <MinionArmorClass c={c} entries={entries} ac={stats.ac} protectedByCompanion={protectedByCompanion} />
          {['Fortitude', 'Reflex', 'Will'].map((name, i) => <span key={name}><small>{name}</small>{signed(stats.saves[i])}</span>)}
        </div></section>
        <section className="companion-actions"><h5>Senses</h5><div>Perception {signed(stats.perception)}</div></section>
        <section className="companion-actions"><h5>Skills</h5>{stats.skills.map(skill =>
          <div key={skill.name}><AttackRollButton label={`Follower ${index + 1} ${skill.name} check`} bonus={skill.value}
            penalties={[0]} prefix={skill.name} /></div>)}</section>
        {specials.length > 0 && <section className="companion-actions"><h5>Special</h5>{specials.map(special => {
          const entry: ContentEntry = { id: `follower:${follower?.type}:${special.name}`, systems: ['pf2e'],
            kind: 'trait', source: 'official', name: special.name, level: 0, traits: [],
            description: special.text, data: {}, effects: [], updatedAt: 0 }
          const energyBlast = special.name === 'Energy Wave'
            ? stats.attacks.find(attack => attack.name === 'Energy Blast') : undefined
          const energyWaveDamage = energyBlast
            ? companionStrikeDamage(energyBlast.damage.replace(energyBlast.type, adeptEnergyTypes.join('/') || 'Chosen Energy'))
            : undefined
          const energyWaveDc = 10 + c.level + 4 + stats.attributes.int
          return <div className="familiar-ability" key={special.name}>
            <div className="familiar-ability-title">
              {special.actions && !energyWaveDamage && <ActionIcon actions={special.actions} />}
              <EntryDescription name={special.name} entry={entry} entries={entries} character={c} />
              {energyWaveDamage && <DamageRoll name="Energy Wave" damage={energyWaveDamage} actions={special.actions}
                toggleResult preserveDamage showFormula resultOnButton omitDamageLabel
                formulaNote={`15- or 30-foot cone; basic Reflex DC ${energyWaveDc}`} />}
            </div>
            <p className="companion-action-description">{special.text}</p>
          </div>
        })}</section>}
      </>}
      <a href={typeIndex < 0 ? 'https://2e.aonprd.com/Followers.aspx' : `https://2e.aonprd.com/Followers.aspx?ID=${typeIndex + 1}`}
        target="_blank" rel="noreferrer">Follower statistics and abilities</a>
    </details>
  })
}

export function MinionsContent({ c, entries, save }: SectionProps) {
  const { companions, constructAdvancement, leshy, undeadFamiliar, crocodileFamiliar, familiar, wasp, spiritFamiliar, glyph, seaFriend, pet } = minionSummaryData(c)
  const aquaticFamiliar = aquaticPetFamiliar(c)
  const combinedFamiliars = combineWaspAndAquaticFamiliar(c)
  const combinedAlchemical = combineFamiliarAndPet(c)
  const showPet = pet && !aquaticFamiliar && !combinedFamiliars && !combinedAlchemical
  const lashuntaAlly = activeLashuntaAlly(c)
  const ferocity = minionFerocity(c)
  const protectedByCompanion = protectCompanionApplies(c, entries)
  const needsConstructEntry = hasConstructInnovation(c) || companions.some(comp => comp.type === CONSTRUCT_COMPANION_NAME)
  const servoShell = technomancerFirmwareLanguages(c, entries).has('ServoShell')
  const companionEntries = companionEntriesFor(entries, needsConstructEntry)
  const faithfulSteed = activeFeatsNamed(c, 'Faithful Steed').length > 0
  const animalCompanionGrant = c.className === 'Druid' && (c.order ?? c.subclass) === 'Animal'
    || activeFeatsNamed(c, 'Animal Companion').length > 0
    || activeFeatsNamed(c, 'Animal Trainer Dedication').length > 0
    || activeFeatsNamed(c, "Commander's Companion").length > 0
  const beastmaster = activeFeatsNamed(c, 'Beastmaster Dedication').length > 0
  const swarmkeeper = activeFeatsNamed(c, 'Swarmkeeper Dedication').length > 0
  const companionGrant = faithfulSteed ? 'Faithful Steed'
    : activeFeatsNamed(c, "Commander's Companion").length > 0 ? "Commander's Companion"
      : animalCompanionGrant ? 'Animal Companion' : beastmaster ? 'Beastmaster Dedication' : undefined
  const additionalCompanions = activeFeatsNamed(c, 'Additional Companion').length
  const companionLimit = beastmaster ? Math.min(4, (getSettings().singleAnimalCompanion ? 1
    : (animalCompanionGrant || faithfulSteed ? 1 : 0) + 1) + additionalCompanions) : 1
  const surplusCompanions = beastmaster && companions.length > companionLimit
  useEffect(() => {
    if (!surplusCompanions) return
    const kept = companions.slice(0, companionLimit)
    save({ companions: kept,
      ...(c.mountedCompanionId && !kept.some(x => x.id === c.mountedCompanionId) ? { mountedCompanionId: undefined } : {}) })
  }, [surplusCompanions, companionLimit])
  const needsCompanionOptions = companions.length === 0 && !!companionGrant
    || companions.length > 0 && companions.length < companionLimit
  const types = needsCompanionOptions || companions.length > 0 ? companionTypes(companionEntries) : []
  const availableTypes = types.filter(type => type.id !== 'homebrew:finesse-griffon' || c.level >= type.level)
  const familiarAbilityCatalog = familiarAbilityEntries(entries, c)
  const minionDefense = familiar || wasp || pet ? (() => {
    const base = (breakdown: TotalBreakdown) => breakdown.parts
      .filter(part => !/\((?:circumstance|status)\)/i.test(part.label)).reduce((sum, part) => sum + part.value, 0)
    const ranks = ranksAt(c, entries)
    return { ac: base(armorClassBreakdown(c, entries)), fortitude: base(savingThrowBreakdown(c, entries, 'Fortitude', ranks)),
      reflex: base(savingThrowBreakdown(c, entries, 'Reflex', ranks)), will: base(savingThrowBreakdown(c, entries, 'Will', ranks)) }
  })() : undefined
  const oaken = leshy && activeFeatsNamed(c, 'Grown of Oak').length > 0 ? oakenResilience(c, entries, 'familiar') : undefined
  const highestSlot = Math.max(c.className === 'Druid' ? Math.ceil(c.level / 2) : 0,
    ...Object.entries(classSpellSlots(c) ?? c.spellcasting?.slots ?? {}).filter(([rank, count]) => Number(rank) >= 1 && count > 0).map(([rank]) => Number(rank)), 0)
  const petAbilities = c.pet?.abilities ?? []
  const grantedPetAbilities = seaFriend ? ['Darkvision', 'Tough'] : []
  const chosenPetAbilities = petAbilities.map((ability, index) => ({ ability, index }))
    .filter(({ ability }) => !!ability && !grantedPetAbilities.includes(ability))
  const displayedPetAbilities = [
    ...chosenPetAbilities.map(item => ({ ...item, granted: false as const })),
    ...grantedPetAbilities.map(ability => ({ ability, index: undefined, granted: true as const })),
  ].sort((a, b) => a.ability.localeCompare(b.ability, undefined, { sensitivity: 'base' }))
  const petAbilityItems = showPet ? displayedPetAbilities.map(({ ability, index, granted }) => ({
    key: `${granted ? 'granted' : index}:${ability}`,
    name: ability,
    entry: petAbilityEntry(c, entries, ability),
    removeLabel: index === undefined ? undefined : `Remove Pet ability ${index + 1}`,
    confirmation: `pet ability "${ability}"`,
    onRemove: !granted && index !== undefined ? () => save({ pet: { ...c.pet,
      abilities: petAbilities.map((value, i) => i === index ? '' : value) } }) : undefined,
  })) : []
  const petAbilityOptionGroups = showPet ? [{
    options: PET_ABILITIES.filter(ability => !chosenPetAbilities.some(chosen => chosen.ability === ability)
      && !grantedPetAbilities.includes(ability))
      .map(ability => ({ value: ability, label: ability, entry: petAbilityEntry(c, entries, ability) })),
  }] : []
  const addPetAbility = (ability: string) => {
    const index = [0, 1].find(i => !petAbilities[i] || grantedPetAbilities.includes(petAbilities[i]))
    if (index === undefined || !PET_ABILITIES.includes(ability) || chosenPetAbilities.some(item => item.ability === ability)
      || grantedPetAbilities.includes(ability)) return
    const abilities = [...petAbilities]
    abilities[index] = ability
    save({ pet: { ...c.pet, abilities } })
  }
  const choices = c.feats.map((feat, featIndex) => ({ feat, featIndex }))
    .filter(({ feat }) => featTakenLevel(feat) <= c.level && (isCompanionAdvancement(feat.name) && feat.name !== 'Splendid Companion' || isCompanionSpecialization(feat.name)))
    .sort((a, b) => Number(isCompanionAdvancement(b.feat.name)) - Number(isCompanionAdvancement(a.feat.name))
      || (isCompanionAdvancement(a.feat.name) && isCompanionAdvancement(b.feat.name)
        ? Number(!ADVANCED_TYPES.some(type => type === a.feat.choice)) - Number(!ADVANCED_TYPES.some(type => type === b.feat.choice))
        : Number(!a.feat.choice) - Number(!b.feat.choice) || (a.feat.choice ?? '').localeCompare(b.feat.choice ?? '')))
    .filter(({ feat }, index, all) => !isCompanionAdvancement(feat.name)
      || all.findIndex(({ feat: other }) => isCompanionAdvancement(other.name)) === index)
  const update = (id: string, patch: Partial<NonNullable<typeof c.companions>[number]>) =>
    save({ companions: companions.map((x) => (x.id === id ? { ...x, ...patch } : x)) })
  const setFeatChoice = (featIndex: number, choice: string) =>
    save({ feats: c.feats.map((feat, i) => i === featIndex ? { ...feat, choice: choice || undefined } : feat) })
  return (
      <div className="character-section-content minions-section-content">
        <SortedMinionSections>
        {swarmkeeper && <SwarmkeeperSwarm c={c} entries={entries} />}
        {activeCaypinAlly(c) && <SummonedCreature c={c} entries={entries} save={save} name="Caypin" protectedByCompanion={protectedByCompanion} />}
        {activeCatAlly(c) && <SummonedCreature c={c} entries={entries} save={save} name="Leopard" displayName="Cat" protectedByCompanion={protectedByCompanion} />}
        {lashuntaAlly && <SummonedCreature c={c} entries={entries} save={save} name={lashuntaAlly} protectedByCompanion={protectedByCompanion} />}
        {activeShirrenAlly(c) && <SummonedCreature c={c} entries={entries} save={save} name="Emganat" displayName="Kucharn" protectedByCompanion={protectedByCompanion} />}
        {c.activeSpells?.includes('Marvelous Mount') && <details className="character-subsection" data-minion-name="Marvelous Mount" open>
          <summary><h4>Marvelous Mount</h4></summary>
          <div className="gear-traits"><span>Large</span></div>
          <SummonedMountToggle c={c} entries={entries} save={save} mountKey="spell:Marvelous Mount" />
          <section className="companion-actions"><h5>Defenses</h5><div className="gear-stats">
            <span><small>Hit Points</small><b>10</b></span><MinionArmorClass c={c} entries={entries} ac={20} /></div>
            <div>Automatically fails all saves; disappears at 0 Hit Points.</div></section>
          <MinionSpeed speed="40 feet" />
          <a href="https://2e.aonprd.com/Spells.aspx?ID=1594" target="_blank" rel="noreferrer">Marvelous Mount spell</a>
          <button type="button" aria-label="Dismiss Marvelous Mount" onClick={() => confirmRemoval('Marvelous Mount', () => save({
            activeSpells: c.activeSpells?.filter(spell => spell !== 'Marvelous Mount'),
            ...(c.mountedSummon === 'spell:Marvelous Mount' ? { mountedSummon: undefined } : {}) }))}>Dismiss</button>
        </details>}
        {c.summonedPlant && <SummonedFiendCard c={c} entries={entries} fiend={c.summonedPlant} plant save={save} protectedByCompanion={protectedByCompanion} />}
        {c.summonedUndead && <SummonedFiendCard c={c} entries={entries} fiend={c.summonedUndead} undead activeSpells={c.activeSpells} save={save} protectedByCompanion={protectedByCompanion} />}
        {activeSummonedFiend(c) && <SummonedFiendCard c={c} entries={entries} fiend={activeSummonedFiend(c)!} activeSpells={c.activeSpells} save={save} protectedByCompanion={protectedByCompanion} />}
        {c.systems.includes('sf2e') && mechanicExocortexes(c).includes('Drone') && <details className="character-subsection" data-minion-name="Drone" open>
          <summary><h4>Drone</h4></summary>
          <DroneFeatures c={c} entries={entries} save={save} />
        </details>}
        {c.systems.includes('sf2e') && mechanicExocortexes(c).includes('Turret') && <details className="character-subsection" data-minion-name={turretName(c)} open>
          <summary><h4>{turretName(c)}</h4></summary>
          <TurretFeatures c={c} entries={entries} save={save} />
        </details>}
        {servoShell && <ServoShellMinibot c={c} entries={entries} save={save} />}
        {companions.length === 0 && companionGrant && <details className="character-subsection" data-minion-name="Animal Companion" open>
          <summary><h4>Animal Companion</h4></summary>
          <span className="companion-choice"><span>{companionGrant}</span>
            <SearchableSelect aria-label="Choose Faithful Steed" value="" onChange={(e) => {
              const type = availableTypes.find((type) => type.name === e.target.value)
                if (type) save({ ...(faithfulSteed ? { faithfulSteedGranted: true } : {}),
                  companions: [{ id: newId(), type: type.name, name: '' }] })
            }}>
              <option value="">Choose companion...</option>
              {availableTypes.map((type) => <option key={type.id}>{type.name}</option>)}
            </SearchableSelect>
          </span>
        </details>}
          {companions.map((comp, index) => {
              const isConstruct = comp.type === CONSTRUCT_COMPANION_NAME
            const companionAdvances = isConstruct ? constructAdvancement : companionAdvancementFor(c, index)
            const compStage = isConstruct ? CONSTRUCT_STAGES[constructAdvancement.constructStage] : companionAdvances.advanced ?? (companionAdvances.mature ? 'Mature' : 'Young')
              const stats = companionStats(c, companionEntries, comp.type, companionAdvances, comp.id)
              const description = stats?.entry.source === 'homebrew'
                ? stats.entry.description.replace(/\s*\bStarts (?:Small|Medium)\.\s*$/i, '') : stats?.entry.description
              const enlargeNote = stats?.enlarge
                ? `${stats.enlarge.size}; +${stats.enlarge.damage} status melee damage; +${stats.enlarge.reachIncrease} feet reach; clumsy 1.`
                : undefined
              const enlargeModifierNote = enlargeNote
              const reach = stats?.reach ?? (stats?.enlarge
                ? (stats.naturalSize === 'Tiny' ? 0 : 5) + stats.enlarge.reachIncrease : undefined)
              const flies = !!stats && /\bfly\s+\d+\s*(?:feet|ft)\b/i.test(stats.speed)
              const displaySpeed = stats && flies ? stats.speed.split(',').filter(part => !/^\s*climb\s+\d+/i.test(part)).join(',') : stats?.speed
              const clumsyNote = stats?.clumsy ? '-1 Status (clumsy 1)' : undefined
              const acNote = [stats?.barding ? `+${stats.barding.data.ac} Item (${stats.barding.name}); Dexterity cap +${stats.barding.data.dex_cap}` : undefined,
                stats?.protectCompanion && stats.protectCompanion > stats.unifiedLegionShield ? '+1 Circumstance (Protect Companion)' : undefined,
                stats?.mountedParry && stats.mountedParry >= stats.mountedShield && stats.mountedParry > stats.unifiedLegionShield ? `+${stats.mountedParry} Circumstance (Mounted Parry)` : undefined,
                stats?.mountedShield && stats.mountedShield >= stats.mountedParry && stats.mountedShield > stats.unifiedLegionShield ? `+${stats.mountedShield} Circumstance (Mounted Shield)` : undefined,
                stats?.unifiedLegionShield && stats.unifiedLegionShield >= Math.max(stats.mountedParry, stats.mountedShield, stats.protectCompanion)
                  ? `+${stats.unifiedLegionShield} Circumstance (${UNIFIED_LEGION_SHIELD}; within 30 feet while raised)` : undefined,
                stats?.clumsy ? '-1 Status (clumsy 1; Enlarge Companion)' : undefined,
                stats?.badgerRage ? '-1 (Badger Rage)' : undefined].filter(Boolean).join('; ') || undefined
              const acSource = [stats?.barding?.name,
                stats?.protectCompanion && stats.protectCompanion > stats.unifiedLegionShield ? 'Protect Companion' : undefined,
                stats?.mountedParry && stats.mountedParry >= stats.mountedShield && stats.mountedParry > stats.unifiedLegionShield ? 'Mounted Parry' : undefined,
                stats?.mountedShield && stats.mountedShield >= stats.mountedParry && stats.mountedShield > stats.unifiedLegionShield ? 'Mounted Shield' : undefined,
                stats?.unifiedLegionShield && stats.unifiedLegionShield >= Math.max(stats.mountedParry, stats.mountedShield, stats.protectCompanion)
                  ? UNIFIED_LEGION_SHIELD : undefined,
                stats?.clumsy ? 'Enlarge Companion' : undefined, stats?.badgerRage ? 'Badger Rage' : undefined].filter(Boolean).join(', ')
              const specials = [
                ...(stats?.mount ? [{ name: 'Mount', note: 'While carrying a rider, this companion can use its other Speeds and can move and Support on the same turn. The rider must be at least one size smaller than the companion.' }] : []),
                ...(stats?.stealthyCompanion ? [{ name: 'Camouflage',
                  note: 'In natural terrain, your companion can Hide and Sneak without cover or concealment.' }] : []),
                ...(stats?.beastmasterSpecial ?? []),
                ...(stats?.nidarrmar ? [{ name: 'Nidarrmar Steed',
                  note: 'Reduce Speed penalties by 10 feet. You may replace fleeing or controlled with slowed 1 for the same duration.' }] : []),
                ...(stats?.peerlessMascot ? [{ name: 'Peerless Mascot',
                  note: `The companion provides your banner's benefits in a ${comp.mascotBannerAffixed
                    ? activeFeatsNamed(c, 'Glorious Banner').length ? 100 : 60 : 30}-foot aura.` }] : []),
                ...(!isConstruct && activeFeatsNamed(c, 'Beastmaster Bond').length ? [{ name: 'Beastmaster Bond',
                  note: `Communicate telepathically with this animal companion ${ranksAt(c, entries).Nature >= 4 ? 'anywhere on the planet' : 'within 100 feet'}.` }] : []),
              ].sort((a, b) => a.name.localeCompare(b.name))
              const primalHowlDc = stats?.primalHowl ? spellDifficultyClass(c, entries) : undefined
              const primalHowlLabel = `DC Fortitude ${primalHowlDc ?? 'unavailable'} 30-Foot Cone`
              const maneuvers = [
                ...(stats?.maneuver ? [{ name: stats.maneuver, actions: stats.maneuverActions, traits: stats.maneuverTraits,
                  requirements: stats.maneuverRequirements,
                  damage: (comp.type === 'Thruneosaurus Rex' && stats.maneuver === 'Hellfire Gaze'
                    || comp.type === 'Riding Drake' && stats.maneuver === 'Fire Breath') && c.level >= 2
                    ? { label: 'Damage', dice: Math.floor(c.level / 2), sides: 6, type: 'fire' }
                    : comp.type === 'Riding Tarantula' && stats.maneuver === 'Hair Barrage'
                      ? { label: 'Damage', dice: 4 + Math.max(0, Math.floor((c.level - 6) / 4)), sides: 6, type: 'piercing' } : undefined,
                  description: stats.maneuverDescription || 'Description unavailable from Archives of Nethys.' }] : []),
                ...(stats?.beastmasterManeuvers ?? []).filter(maneuver =>
                  maneuver.name !== 'Running Kick' || !['flyby attack', 'flying strafe'].includes(stats?.maneuver.toLowerCase() ?? ''))
                  .map(maneuver => ({ ...maneuver, traits: maneuver.traits ?? '', requirements: maneuver.requirements,
                  damage: maneuver.damage })),
                ...(stats?.primalHowl ? [{ name: 'Primal Howl', actions: 'Two Actions', traits: '',
                  requirements: undefined,
                  damage: { label: 'Damage', dice: parseInt(stats.primalHowl, 10), sides: 6, type: 'sonic' },
                  description: `Once per hour: 30-foot cone, ${stats.primalHowl} sonic damage, basic Fortitude save against your spell DC; frightened 1 on a failure or frightened 2 on a critical failure. The fright is an emotion, fear, and mental effect.` }] : []),
              ].sort((a, b) => a.name.localeCompare(b.name))
              const statusControls = [
                ...(['Canopy Crawler', 'Enlarge Companion', 'Shrink Companion'] as const).filter(name => knowsSpell(c, entries, name)
                  && (name !== 'Canopy Crawler' || !isConstruct && !stats?.entry.traits.some(trait => ['construct', 'eidolon'].includes(trait.toLowerCase()))))
                  .map(name => ({ name, element: <CompanionSpellOptions key={name} c={c} entries={entries}
                    save={save} name={name} companionId={comp.id} toggleOnly /> })),
                ...(knowsSpell(c, entries, 'Spirit of the Beast') ? [{ name: 'Spirit of the Beast', element:
                  <SpiritOfTheBeastOptions c={c} save={save} companionId={comp.id} /> }] : []),
                ...(stats?.peerlessMascot ? [{ name: 'Banner affixed', element: <label><input type="checkbox"
                  aria-label={`Banner affixed to ${comp.name || comp.type}`} checked={!!comp.mascotBannerAffixed}
                  onChange={event => update(comp.id, { mascotBannerAffixed: event.target.checked })} /> Banner affixed</label> }] : []),
                ...(index === 0 && activeFeatsNamed(c, 'Faithful Steed').length > 0 && activeFeatsNamed(c, 'Pale Horse').length > 0
                  ? [{ name: 'Pale Horse', element: <label>Pale Horse{' '}
                    <select aria-label="Pale Horse mounted damage type" value={comp.paleHorse ?? ''} onChange={event => {
                      const choice = (['Fire', 'Poison', 'Void'] as const).find(type => type === event.target.value)
                      update(comp.id, { paleHorse: choice })
                    }}>
                      <option value="">Not mounted</option>
                      {['Fire', 'Poison', 'Void'].map(type => <option key={type}>{type}</option>)}
                    </select>
                  </label> }] : []),
              ].sort((a, b) => a.name.localeCompare(b.name))
            return (
              <details key={comp.id} className="character-subsection" data-minion-name={companionTitle(c, index)} open>
                <summary><h4>{companionTitle(c, index)}</h4></summary>
                {index === 0 && companions.length < companionLimit && <span className="companion-choice"><span>Beastmaster companion</span>
                  <SearchableSelect aria-label="Choose additional companion" value="" onChange={(e) => {
                    const type = availableTypes.find((type) => type.name === e.target.value)
                    if (type) save({ companions: [...companions, { id: newId(), type: type.name, name: '' }] })
                  }}>
                    <option value="">Choose companion...</option>
                    {availableTypes.map((type) => <option key={type.id}>{type.name}</option>)}
                  </SearchableSelect>
                </span>}
              <article className="gear-card">
                <header className="row">
                  <SearchableSelect aria-label="Companion type" value={comp.type} onChange={(e) => {
                    if (e.target.value !== 'Forest Griffon' || availableTypes.some(type => type.name === e.target.value))
                      update(comp.id, { type: e.target.value,
                        supportActive: c.mountedCompanionId === comp.id && mountedSupportBenefit(entries, e.target.value) })
                  }}>
                    {types.filter(type => availableTypes.includes(type) || type.name === comp.type).map((t) => <option key={t.id} value={t.name}>{t.name}{t.data.rarity && t.data.rarity !== 'common' ? ` (${t.data.rarity})` : ''}</option>)}
                  </SearchableSelect>
                  {index > 0 && <button type="button" aria-label={`Remove ${comp.name || comp.type} companion`}
                    onClick={() => confirmRemoval(`companion "${comp.name || comp.type}"`, () => save({
                      companions: companions.filter(x => x.id !== comp.id),
                      ...(c.mountedCompanionId === comp.id ? { mountedCompanionId: undefined } : {}) }))}>Remove</button>}
                </header>
                {description && <p className="companion-description">{spellDCText(c, entries, description)}</p>}
                {statusControls.length > 0 && <div className="companion-status-toggles" role="group" aria-label="Companion status toggles">
                  {statusControls.map(({ name, element }) => <div key={name}>{element}</div>)}
                </div>}
                {!isConstruct && index === 0 && choices.length > 0 && (
                  <div className="row companion-choices">
                    {choices.map(({ feat, featIndex }) => {
                      const advanced = isCompanionAdvancement(feat.name)
                      const options: string[] = advanced ? [...ADVANCED_TYPES] : specializationOptions(c, entries, featIndex)
                      return (
                        <SearchableSelect key={`${feat.name}:${featIndex}`} aria-label={advanced ? 'Companion advancement' : `Companion specialization ${featIndex + 1}`}
                          value={feat.choice ?? ''} onChange={(e) => setFeatChoice(featIndex, e.target.value)}>
                          <option value="">{advanced ? 'Choose advancement…' : 'Choose specialization…'}</option>
                          {feat.choice && !options.includes(feat.choice) && <option value={feat.choice}>{feat.choice}</option>}
                          {options.map((option) => <option key={option} value={option}>{option}</option>)}
                        </SearchableSelect>
                      )
                    })}
                  </div>
                )}
                {!isConstruct && index > 0 && companionAdvances.mature
                  && (!!activeFeatsNamed(c, 'Incredible Beastmaster Companion').length || !!companionAdvancement(c).advanced) && <div className="row companion-choices">
                  <SearchableSelect aria-label={`Companion advancement: ${comp.name || comp.type}`} value={comp.beastmasterAdvancement ?? ''}
                    onChange={event => {
                      const choice = ADVANCED_TYPES.find(type => type === event.target.value)
                      update(comp.id, { beastmasterAdvancement: choice })
                    }}>
                    <option value="">Choose advancement…</option>
                    {ADVANCED_TYPES.map(option => <option key={option}>{option}</option>)}
                  </SearchableSelect>
                  {companionAdvances.advanced && c.feats.map((feat, featIndex) => ({ feat, featIndex }))
                    .filter(({ feat }) => isRepeatableCompanionSpecialization(feat.name) && featTakenLevel(feat) <= c.level)
                    .map(({ feat, featIndex }) => {
                      const key = beastmasterSpecializationKey(feat, featIndex)
                      return { featIndex, key, value: comp.beastmasterSpecializations?.[key] ?? '' }
                    })
                    .sort((a, b) => Number(!a.value) - Number(!b.value) || a.value.localeCompare(b.value))
                    .map(({ featIndex, key, value }) => {
                      const projected = { ...c, feats: c.feats.map((item, itemIndex) => ({ ...item,
                        choice: isRepeatableCompanionSpecialization(item.name)
                          ? comp.beastmasterSpecializations?.[beastmasterSpecializationKey(item, itemIndex)] : undefined })) }
                      const options = specializationOptions(projected, entries, featIndex).filter(option => option !== 'Peerless Mascot')
                      return <SearchableSelect key={key} aria-label={`Companion specialization ${featIndex + 1}: ${comp.name || comp.type}`}
                        value={value} onChange={event => {
                          if (event.target.value && !options.includes(event.target.value)) return
                          update(comp.id, { beastmasterSpecializations: { ...comp.beastmasterSpecializations, [key]: event.target.value } })
                        }}>
                        <option value="">Choose specialization…</option>
                        {value && !options.includes(value) && <option value={value} disabled>{value} (unavailable)</option>}
                        {options.map(option => <option key={option}>{option}</option>)}
                      </SearchableSelect>
                    })}
                </div>}
                {stats ? <>
                  {stats.auspice && <div className="row">
                    {c.className !== 'Champion' && <label>Servitor{' '}
                      <select aria-label="Auspice servitor" value={comp.auspiceServitor ?? ''} onChange={(e) => {
                        const servitor = (['Celestial', 'Fiend', 'Monitor'] as const).find((type) => type === e.target.value)
                        update(comp.id, { auspiceServitor: servitor })
                      }}>
                        <option value="">Choose deity's servitor...</option>
                        {['Celestial', 'Fiend', 'Monitor'].map((type) => <option key={type}>{type}</option>)}
                      </select>
                    </label>}
                    {stats.servitor && <label>Servitor type{' '}
                      <select aria-label="Auspice servitor type" value={comp.auspiceSubtype === 'Other' ? 'Other' : stats.subtype ?? ''} onChange={(e) => {
                        const subtype = (['Angel', 'Devil', 'Psychopomp', 'Other'] as const).find(type => type === e.target.value)
                        update(comp.id, { auspiceSubtype: subtype })
                      }}>
                        <option value="">Automatic</option>
                        <option>Other</option>
                        <option>{stats.servitor === 'Celestial' ? 'Angel' : stats.servitor === 'Fiend' ? 'Devil' : 'Psychopomp'}</option>
                      </select>
                    </label>}
                    {!stats.subtype && <label>Servitor language{' '}
                      <input aria-label="Auspice servitor language" value={comp.auspiceLanguage ?? ''}
                        onChange={(e) => update(comp.id, { auspiceLanguage: e.target.value })} />
                    </label>}
                  </div>}
                  {stats.auspiceLanguage && <div>Language:{' '}
                    <Info label={stats.auspiceLanguage}>
                      {(() => {
                        const language = stats.auspiceLanguage!.toLowerCase()
                        const speakers = Object.values(languageGroups(entries, c.systems)).flat().find(([name]) => name.toLowerCase() === language)?.[1]
                          || entries.find(entry => entry.kind === 'language' && entry.name.toLowerCase() === language)?.description
                        return speakers ? `Speakers: ${speakers.replace(/\.$/, '')}` : 'Speakers unavailable.'
                      })()}
                    </Info>
                  </div>}
                  {stats.peerlessMascot && (() => {
                    const known = [...new Map([...languageAllowance(c, entries).locked,
                      ...(migrateAncestralLinguistics(c)?.languages ?? c.languages)]
                      .map(language => [language.toLowerCase(), language])).values()].sort((a, b) => a.localeCompare(b))
                    return <label>Language{' '}
                      <select aria-label="Peerless Mascot language" value={known.includes(comp.mascotLanguage ?? '') ? comp.mascotLanguage : ''}
                        onChange={event => update(comp.id, { mascotLanguage: known.find(language => language === event.target.value) })}>
                        <option value="">Choose language...</option>
                        {known.map(language => <option key={language}>{language}</option>)}
                      </select>
                    </label>
                  })()}
                  <div className="gear-traits">
                    {[
                      { name: compStage },
                      { name: stats.size, size: true },
                      ...(!isConstruct ? companionAdvances.specializations.map(name => ({ name })) : []),
                      ...(activeFeatsNamed(c, 'Undead Companion').length
                        ? [...stats.traits.filter(name => name !== 'Animal'), 'Undead'] : stats.traits).map(name => ({ name })),
                    ].filter(badge => badge.name).sort((a, b) => a.name.localeCompare(b.name)).map((badge, badgeIndex) =>
                      <span key={`${badge.name}:${badgeIndex}`}>{badge.name}{badge.size && enlargeNote
                        && <SourceNote source="Enlarge Companion" note={enlargeNote} inlineSource={false} />}
                        {badge.size && stats.apex && <SourceNote source="Apex Companion" note="Huge for 1 minute; requires room to expand." inlineSource={false} />}</span>)}
                  </div>
                  <div className="gear-stats">
                    {ABILITIES.map(k => <span key={k}><small>{ABILITY_LABEL[k]}</small>{signed(stats.mods[k])}</span>)}
                  </div>
                  {(stats.attacks.length > 0 || stats.enlarge) && <section className="companion-actions">
                      <h5>Attacks{reach !== undefined && <> (Reach {reach} feet)
                        {stats.apex ? <SourceNote source="Apex Companion" note="Attacks have 15-foot reach; damage dice increase one step and gain Deadly d12." inlineSource={false} />
                          : enlargeNote && <SourceNote source="Enlarge Companion" note={enlargeNote} inlineSource={false} />}</>}</h5>
                      {[...stats.attacks].sort((a, b) => a.name.localeCompare(b.name)).map(a => {
                        const attackName = /^talon$/i.test(a.name.trim()) ? 'talons'
                          : /^bird$/i.test(comp.type.trim()) && /^jaws$/i.test(a.name.trim()) ? 'beak' : a.name
                        const strikeName = `${comp.name || comp.type} ${attackName}`
                        const strikeDamage = companionStrikeDamage(a.damage)
                        const kind = a.ranged ? 'Ranged' : 'Melee'
                        const range = a.ranged ? /\brange(?: increment)?\s+(\d+)/i.exec(a.traits)?.[1] : undefined
                        const displayKind = `${kind}${range ? ` (${range})` : ''}`
                        const displayTraits = a.traits.split(',').map(trait => trait.trim()).filter(trait =>
                          trait
                          && !(range && /^range(?: increment)?\s+\d+/i.test(trait))
                          && !(a.name.toLowerCase() === 'gust' && /^(?:air|propulsive)$/i.test(trait)))
                        const agile = /\bagile\b/i.test(a.traits)
                        return <div key={a.name} className="companion-action">
                        <div className="companion-action-title">
                          <b>{attackName.replace(/\b\w/g, char => char.toUpperCase())}</b>
                          <ActionIcon actions="Single Action" />
                          <AttackRollButton label={`${strikeName} attack`} bonus={a.attack} penalties={[0, agile ? -4 : -5, agile ? -8 : -10]} kind={kind} range={range} />
                          {a.dexterityBased && clumsyNote
                            && <SourceNote source="Enlarge Companion" note={clumsyNote} inlineSource={false} />}
                          {strikeDamage ? <DamageRoll name={strikeName} damage={strikeDamage} toggleResult preserveDamage resultOnButton
                            buttonLabel={`${displayKind} Damage`} buttonText={`${displayKind} Damage ${a.damage}`} /> : <span>{displayKind} Damage {a.damage}</span>}
                          {!a.ranged && enlargeModifierNote
                            && <SourceNote source="Enlarge Companion" note={enlargeModifierNote} inlineSource={false} />}
                            {!!a.badgerRageDamage && <SourceNote source="Badger Rage" note={`+${a.badgerRageDamage} damage`} />}
                            {stats.apex && <SourceNote source="Apex Companion" note="Damage dice increase one step; Deadly d12." inlineSource={false} />}
                        </div>
                        {displayTraits.length > 0 && <GearTraits traits={displayTraits} entries={entries} system={stats.entry.systems[0]} />}
                      </div>})}
                  </section>}
                  <section className="companion-actions">
                    <h5>Defenses</h5>
                    <div className="gear-stats">
                      <span><small>Hit Points</small><b>{stats.hp}</b></span>
                      {(stats.temporaryHp > 0 || comp.ferocityActive && !!stats.ferocity?.temporaryHp) && <span><small>Temporary Hit Points</small>
                        <b>{Math.max(stats.temporaryHp, comp.ferocityActive ? stats.ferocity?.temporaryHp ?? 0 : 0)}</b>
                        {stats.temporaryHp > 0 && <SourceNote source="Apex Companion" note="Gain 30 temporary Hit Points when cast; not added to maximum Hit Points." inlineSource={false} />}
                        {comp.ferocityActive && !!stats.ferocity?.temporaryHp && <SourceNote source={adoptedAncestryText(c, 'Orc Ferocity')}
                          note={`Gain ${stats.ferocity.temporaryHp} temporary Hit Points when using Ferocity; temporary Hit Points do not stack.`} inlineSource={false} />}</span>}
                      <span><small>Armor Class</small><b>{stats.ac}{acNote && <SourceNote source={acSource} note={acNote} inlineSource={false} />}</b></span>
                      <span><small>Fortitude</small>{signed(stats.fortitude)}
                        {stats.antiDragon && <SourceNote source={stats.antiDragon.source}
                          note={`+${stats.antiDragon.bonus} item bonus to Fortitude DC against Grapple, Reposition, Shove, or Trip. A creature that Grapples this companion takes ${stats.antiDragon.damage} piercing damage.`} />}</span>
                      <span><small>Reflex</small>{signed(stats.reflex)}{clumsyNote
                        && <SourceNote source="Enlarge Companion" note={clumsyNote} inlineSource={false} />}
                        {stats.antiDragon && <SourceNote source={stats.antiDragon.source}
                          note={`+${stats.antiDragon.bonus} item bonus to Reflex DC against Grapple, Reposition, Shove, or Trip.`} />}</span>
                      <span><small>Will</small>{signed(stats.will)}</span>
                    </div>
                    {stats.weakness && <small>Weakness: {stats.weakness}</small>}
                    {stats.paleHorse && <div><small>Resistance</small> {stats.paleHorse.damage} {stats.paleHorse.resistance} (Pale Horse).
                      Creatures touching or hitting the steed with an adjacent melee Strike take {stats.paleHorse.retaliation} {stats.paleHorse.damage.toLowerCase()} damage.</div>}
                  </section>
                  <CompanionEquipmentSlots c={c} companion={comp} entries={companionEntries} size={stats.size} hasMount={stats.mount} save={save} />
                  {maneuvers.length > 0 && <section className="companion-actions">
                      <h5>Maneuvers</h5>
                      <div className="familiar-abilities">
                      {maneuvers.map(maneuver => {
                        const maneuverEntry: ContentEntry = {
                          id: `${stats.entry.id}:maneuver:${maneuver.name}`, systems: c.systems, kind: 'feat', source: 'official',
                          name: maneuver.name, level: c.level, traits: [], effects: [], updatedAt: 0,
                          description: [maneuver.requirements && `Requirements: ${spellDCText(c, entries, maneuver.requirements)}`,
                            spellDCText(c, entries, maneuver.description)]
                            .filter(Boolean).join('\n\n'),
                          data: { actions: maneuver.actions },
                        }
                        return <div key={maneuver.name} className="familiar-ability">
                        <div className="familiar-ability-title">
                          <EntryDescription name={maneuver.name} entry={maneuverEntry} entries={entries}
                            character={c} hideButtonActions />
                          {maneuver.name === 'Primal Howl' && <span className="focus-tracker" role="group"
                            aria-label={`${comp.primalHowlUsed ? 0 : 1} of 1 Primal Howl uses remaining`}>
                            <button type="button" className="focus-point" aria-pressed={!comp.primalHowlUsed}
                              aria-label={`${comp.primalHowlUsed ? 'Restore' : 'Spend'} Primal Howl use for ${comp.name || comp.type}`}
                              onClick={() => update(comp.id, { primalHowlUsed: !comp.primalHowlUsed })} />
                          </span>}
                          {maneuver.name === 'Badger Rage' && isBadgerCompanion(comp)
                            ? <ActiveSpellActions name={`Badger Rage (${comp.name || comp.type})`} actions={maneuver.actions}>
                              <label><input type="checkbox" aria-label={`Badger Rage on ${comp.name || comp.type} active`}
                                checked={!!comp.badgerRageActive}
                                onChange={event => update(comp.id, { badgerRageActive: event.target.checked })} /> Active</label>
                            </ActiveSpellActions>
                            : maneuver.damage ? <DamageRoll key={`${maneuver.damage.dice}d${maneuver.damage.sides}`}
                            name={maneuver.name} damage={maneuver.damage} actions={maneuver.actions} showFormula
                            {...(['Primal Howl', 'Vicious Rend', 'Sinking Jaws'].includes(maneuver.name)
                              ? { preserveDamage: true, resultOnButton: true, omitDamageLabel: true } : {})}
                            {...(maneuver.name === 'Primal Howl'
                              ? { formulaNote: primalHowlLabel, buttonLabel: `${primalHowlLabel};` } : {})}
                            toggleResult={maneuver.name === 'Primal Howl' || maneuver.name === 'Vicious Rend' || maneuver.name === 'Sinking Jaws'} />
                            : maneuver.actions ? <ActionIcon actions={maneuver.actions} showOther />
                            : <small>Action cost unavailable</small>}
                          {maneuver.traits && <small>({maneuver.traits})</small>}
                        </div>
                      </div>})}
                      </div>
                  </section>}
                  <MinionFerocity c={c} ferocity={stats.ferocity} entries={entries} active={comp.ferocityActive}
                    companionName={comp.name || comp.type} onChange={active => update(comp.id, { ferocityActive: active })} />
                  <section className="companion-actions">
                    <h5>Senses</h5>
                    <div><small>Perception</small> <b>{signed(stats.perception)}</b>{stats.senses && <> · {formatSenses(stats.senses)}</>}
                      {stats.apex && <SourceNote source="Apex Companion" note="Grants darkvision." inlineSource={false} />}</div>
                  </section>
                  {stats.skills.length > 0 && <section className="companion-actions">
                    <h5>Skills</h5>
                    {stats.skills.map(s => <div key={s.name}>
                      <AttackRollButton label={`${comp.name || comp.type} ${s.name} check`} bonus={s.bonus}
                        penalties={[0]} prefix={s.name} />{s.clumsy && clumsyNote
                        && <SourceNote source="Enlarge Companion" note={clumsyNote} inlineSource={false} />}
                      {s.note && s.noteSource && <SourceNote source={s.noteSource} note={s.note} inlineSource={false} />} ({RANK_LETTER[s.rank]})
                    </div>)}
                  </section>}
                  <section className="companion-actions">
                    <h5>Special</h5>
                    {specials.length ? <div className="familiar-abilities">{specials.map(special => {
                      const source = special.name === 'Camouflage' ? undefined : selectedFeatEntry(c, entries, special.name)
                      return <div key={special.name} className="familiar-ability"><div className="familiar-ability-title">
                        {special.note ? <EntryDescription name={special.name} entry={source ?? {
                          ...stats.entry, id: `${stats.entry.id}:${special.name}`, name: special.name, kind: 'trait',
                          description: special.note, data: {}, effects: [],
                        }} entries={entries} character={c} descriptionNote={source ? special.note : undefined} /> : special.name}
                      </div></div>
                    })}</div> : <div>None</div>}
                  </section>
                  <MinionSpeed speed={displaySpeed ?? ''} note={<>{stats.speedBonuses.length > 0
                      && <SourceNote source="Speed" note={stats.speedBonuses.map(bonus => `${signed(bonus.feet)} ${bonus.source}`).join(', ')} />}
                      {stats.canopyCrawler && !flies && <SourceNote source="Canopy Crawler" note="Climb Speed equal to highest Speed." />}</>}>
                    {stats.ignoreAllDifficultTerrain && <small>Ignores difficult terrain and greater difficult terrain (Apex Companion).</small>}
                  </MinionSpeed>
                  {stats.support && <section className="companion-actions">
                    <div className="familiar-ability">
                      <div className="familiar-ability-title">
                        <EntryDescription name="Support Benefit" entry={{ ...stats.entry,
                          id: `${stats.entry.id}:support`, name: 'Support Benefit',
                          description: spellDCText(c, entries, stats.support), data: {}, effects: [] }}
                          entries={entries} character={c} />
                        <ActionIcon actions="Single Action" />
                        <label><input type="checkbox" aria-label={`Support Benefit on ${comp.name || comp.type}`}
                          checked={mountedSupportBenefit(entries, comp.type) ? c.mountedCompanionId === comp.id : !!comp.supportActive} onChange={event => {
                            if (mountedSupportBenefit(entries, comp.type) && (event.target.checked || c.mountedCompanionId === comp.id))
                              save(mountedCompanionChange(c, entries, event.target.checked ? comp.id : undefined))
                            else update(comp.id, { supportActive: event.target.checked })
                          }} /> Active</label>
                      </div>
                    </div>
                  </section>}
                </> : <><small>Companion data is still loading.</small>
                  <CompanionEquipmentSlots c={c} companion={comp} entries={companionEntries} save={save} />
                </>}
              </article>
              </details>
            )
          })}
        {FollowerCards({ c, entries, save })}
        {[...(familiar ? [combinedAlchemical ? 'primaryCombined' : 'primary'] : []), ...(wasp ? [combinedFamiliars ? 'combined' : 'wasp'] : []),
          ...(aquaticFamiliar && !combinedFamiliars && !combinedAlchemical ? ['aquatic'] : [])].map(kind => {
          const combinedPrimary = kind === 'primaryCombined'
          const combined = kind === 'combined' || combinedPrimary
          const isWasp = kind === 'wasp' || kind === 'combined'
          const isAquatic = kind === 'aquatic' || kind === 'combined'
          const aquaticTraits = kind === 'aquatic' || combined && (seaFriend || !!c.pet?.aquatic)
          const isLeshy = leshy && !isWasp && !isAquatic
          const isUndead = undeadFamiliar && !isWasp && !isAquatic
          const undeadCompanion = activeFeatsNamed(c, 'Undead Companion').length > 0
          const isCrocodile = crocodileFamiliar && !isWasp && !isAquatic && !isUndead && !isLeshy
          const familiarOaken = isLeshy && knowsSpell(c, entries, 'Oaken Resilience') ? oaken : undefined
          const { data, patronAbility, specificFamiliars, selectedSpecific, activeSpecific, grants, porter, hasPorterSlot,
            selectableAbilityLimit, savedAbilities, activeAbilityChoices, skillNames, selectedCount, totalCount, emissaryAbility, leshySecret, leshyAbility } =
            familiarDisplayState(c, entries, isWasp, isAquatic, combined)
          const medicRank = familiarMedicRank(c)
          const specificAccess = selectedSpecific && featAccess(c, selectedSpecific)
          const grantedNames = [...grants.map(specificFamiliarAbilityName), ...(combined && isWasp ? ['Burrower', 'Flier'] : []),
            ...(emissaryAbility ? [emissaryAbility] : []), ...(porter ? [porter] : [])]
          const familiarType = combined && isWasp ? 'Wasp familiar' : isAquatic ? 'Aquatic pet' : spiritFamiliar ? 'Spirit familiar' : isUndead ? 'Undead familiar' : isLeshy ? 'Leshy familiar'
            : isCrocodile ? 'Crocodile familiar' : glyph ? 'Glyph familiar' : 'Familiar'
          const familiarLabel = isWasp ? 'Wasp familiar' : familiarType
          const protectedFamiliar = protectCompanionApplies(c, entries, { familiar: isAquatic ? 'aquatic' : isWasp ? 'wasp' : 'primary' })
          const abilityStatus = (ability: string, index: number) => {
            const entry = familiarAbilityEntry(ability, familiarAbilityCatalog, c)
            if (!entry) return { entry, reason: 'Ability rules are unavailable.' }
            const others = [...grantedNames, ...activeAbilityChoices.filter(item => item.index !== index).map(item => item.ability)]
            const priorChoices = activeAbilityChoices.filter(item => item.index < index).map(item => item.ability)
            return { entry, reason: familiarAbilityUnavailableReason(entry, c, others, isUndead, entries, priorChoices, isAquatic && !combined) }
          }
          const activeAbilities = activeAbilityChoices.flatMap(({ ability, index }) => {
            const status = abilityStatus(ability, index)
            return status.entry && !status.reason ? [status.entry.name] : []
          })
          const alchemical = !isWasp && !isAquatic && familiarSelection(c).alchemical
          const castingAbility = alchemical
            ? 'int' : classSpellcasting(c, entries)?.ability ?? c.spellcasting?.ability
          const spellcastingModifier = castingAbility ? Math.floor((c.abilities[castingAbility] - 10) / 2) : 0
          const movementAbilities = [...activeAbilities, ...grantedNames,
            ...(activeSpecific?.name === 'Nosoi' ? ['Nosoi Resistance'] : [])]
          const grantedSkills = grants.filter(grant => /^skilled\s*\(/i.test(grant) && !/choice/i.test(grant))
            .flatMap(grant => skillNames.filter(skill => new RegExp(`\\b${skill}\\b`, 'i').test(grant)))
          const grantedSkillChoices = grants.filter(grant => /^skilled\s*\(/i.test(grant) && /choice/i.test(grant))
            .reduce((count, grant) => count + (/\btwo\b/i.test(grant) ? 2 : 1), 0)
          const grantedResistance = grants.filter(grant => /^resistance\s*\(/i.test(grant))
            .flatMap(grant => FAMILIAR_RESISTANCE_TYPES.filter(type => new RegExp(`\\b${type}\\b`, 'i').test(grant)))
          const skilledCount = activeAbilities.filter(ability => ability.toLowerCase() === 'skilled').length + grantedSkillChoices
          const resistanceCount = activeAbilities.filter(ability => ability.toLowerCase() === 'resistance').length
          const familiarEffects = familiarAbilityEffects(movementAbilities, c.level, {
            ...data?.abilityOptions,
            skilled: [...grantedSkills, ...(data?.abilityOptions?.skilled ?? []).slice(0, skilledCount)],
            resistance: [...grantedResistance, ...(data?.abilityOptions?.resistance ?? []).slice(0, resistanceCount * 2)],
          }, spellcastingModifier, aquaticTraits)
          const amphibious = movementAbilities.some(ability => ability.toLowerCase() === 'amphibious')
          const aquaticNote = amphibious ? 'Breathes air and water.' : 'Breathes water instead of air.'
          const baseSpeeds = minionMovementSpeeds(movementAbilities.filter(ability => ability.toLowerCase() !== 'fast movement'), undefined, aquaticTraits)
            .filter(speed => speed.feet === 25 && !(amphibious && speed.movement === 'Swim'))
          const savedSpeed = amphibious && data?.abilityOptions?.fastMovement === 'Swim' ? 'Land' : data?.abilityOptions?.fastMovement
          const selectedSpeed = baseSpeeds.find(speed => speed.movement === savedSpeed)?.movement
            ?? baseSpeeds[0]?.movement
          const saveFamiliar = (changes: Partial<NonNullable<Character['familiar']>>) => {
            if (!combined) {
              save(isAquatic ? { pet: { ...c.pet, ...changes } }
                : isWasp ? { waspFamiliar: { ...data, ...changes } } : { familiar: { ...data, ...changes } })
              return
            }
            const baseFamiliar = isWasp ? c.waspFamiliar : c.familiar
            const waspLimit = combinedWaspAbilityLimit(c, entries, isWasp)
            const currentWaspAbilities = Array.from({ length: waspLimit }, (_, index) => baseFamiliar?.abilities?.[index] ?? '')
            const currentAquaticChoices = (c.pet?.abilities ?? []).filter(ability =>
              !(seaFriend && ['darkvision', 'tough'].includes(ability.toLowerCase())))
            const currentAquaticAbilities = Array.from({ length: 2 }, (_, index) => currentAquaticChoices[index] ?? '')
            const combinedAbilities = changes.abilities ?? [...currentWaspAbilities, ...currentAquaticAbilities]
            const waspAbilities = combinedAbilities.slice(0, waspLimit).filter(Boolean)
            const aquaticChoices = combinedAbilities.slice(waspLimit).filter(Boolean)
            const waspFamiliar = { ...baseFamiliar, ...changes, abilities: waspAbilities }
            const pet = { ...c.pet, abilities: [
              ...(c.pet?.abilities ?? []).filter(ability => seaFriend && ['darkvision', 'tough'].includes(ability.toLowerCase())),
              ...aquaticChoices,
            ] }
            if (changes.abilityOptions) {
              const options = changes.abilityOptions
              const waspResistanceSlots = 2 * waspAbilities.filter(ability => ability.toLowerCase() === 'resistance').length
              const aquaticResistanceSlots = 2 * aquaticChoices.filter(ability => ability.toLowerCase() === 'resistance').length
              const waspSkilledSlots = waspAbilities.filter(ability => ability.toLowerCase() === 'skilled').length
              const aquaticSkilledSlots = aquaticChoices.filter(ability => ability.toLowerCase() === 'skilled').length
              waspFamiliar.abilityOptions = { ...baseFamiliar?.abilityOptions,
                ...(waspAbilities.some(ability => ability.toLowerCase() === 'fast movement')
                  ? { fastMovement: options.fastMovement } : {}),
                resistance: options.resistance?.slice(0, waspResistanceSlots),
                skilled: options.skilled?.slice(0, waspSkilledSlots),
              }
              pet.abilityOptions = { ...c.pet?.abilityOptions,
                ...(aquaticChoices.some(ability => ability.toLowerCase() === 'fast movement')
                  ? { fastMovement: options.fastMovement } : {}),
                resistance: options.resistance?.slice(waspResistanceSlots, waspResistanceSlots + aquaticResistanceSlots),
                skilled: options.skilled?.slice(waspSkilledSlots, waspSkilledSlots + aquaticSkilledSlots),
              }
            }
            save(isWasp ? { waspFamiliar, pet } : { familiar: waspFamiliar, pet })
          }
          const healingAbilityControls = (ability: 'Medic' | 'Restorative Familiar') => {
            const dice = ability === 'Medic' ? medicRank : Math.max(1, Math.floor(c.level / 2))
            if (!dice) return undefined
            const used = !!data?.dailyUses?.[ability]
            const label = `${used ? 'Restore' : 'Spend'} ${familiarLabel} ${ability} use 1`
            return <>
              <DamageRoll name={ability} actions={ability === 'Medic' ? 'Single Action' : 'Two Actions'} toggleResult
                showFormula preserveDamage resultOnButton omitDamageLabel
                damage={{ label: 'Healing', hideLabel: true, dice, sides: 8, type: '' }} />
              <span className="focus-tracker" role="group" aria-label={`${used ? 0 : 1} of 1 uses remaining`}>
                <button type="button" className="focus-point" aria-label={label} title={label} aria-pressed={!used}
                  onClick={() => saveFamiliar({ dailyUses: { ...data?.dailyUses, [ability]: !used } })} />
              </span>
            </>
          }
          const saveAbilityOptions = (abilityOptions: NonNullable<Character['familiar']>['abilityOptions']) =>
            saveFamiliar({ abilityOptions: { ...data?.abilityOptions, ...abilityOptions } })
          const chooseAbility = (value: string) => {
            const ability = familiarAbilityCatalog.find(entry => entry.id === value)
            const type = ability?.data.ability_type
            if (!ability || activeAbilityChoices.length >= selectableAbilityLimit
              || type === 'Leshy Familiar' || type === 'Leshy Familiar Secrets' || type === 'Divine Emissary' || type === 'Emissary Familiar'
              || /^specific familiar\b/i.test(String(ability.data.ability_type ?? ''))
              || familiarAbilityUnavailableReason(ability, c, [...grantedNames, ...savedAbilities.map(item => item.ability)], isUndead, entries,
                activeAbilityChoices.map(item => item.ability), isAquatic && !combined)) return
            const abilities = [...(data?.abilities ?? [])]
            const usable = abilities.map((name, index) => ({ name, index }))
              .filter(item => !emissaryAbility || !isDivineEmissaryAbility(item.name))
            const slot = (isAquatic ? usable : usable.slice(0, selectableAbilityLimit)).find(item => !item.name)?.index
            if (slot === undefined) abilities.push(ability.name)
            else abilities[slot] = ability.name
            saveFamiliar({ abilities })
          }
          const abilityOptions = familiarAbilityCatalog.filter(entry => {
            if (entry.data.ability_type === 'Leshy Familiar' || entry.data.ability_type === 'Leshy Familiar Secrets'
              || entry.data.ability_type === 'Divine Emissary' || entry.data.ability_type === 'Emissary Familiar') return false
            if (activeAbilityChoices.length >= selectableAbilityLimit) return false
            const alreadySelected = [...grantedNames, ...savedAbilities.map(item => item.ability)].some(name => name.toLowerCase() === entry.name.toLowerCase())
            return !/^specific familiar\b/i.test(String(entry.data.ability_type ?? ''))
              && (!alreadySelected || isFamiliarAbilityRepeatable(entry))
              && !familiarAbilityUnavailableReason(entry, c, [...grantedNames, ...savedAbilities.map(item => item.ability)], isUndead, entries,
                activeAbilityChoices.map(item => item.ability), isAquatic && !combined)
          })
          const familiarOptionGroups = ['Familiar', 'Master'].map(type => ({
            label: type,
            options: abilityOptions.filter(entry =>
              String(entry.data.ability_type ?? 'Familiar').toLowerCase() === type.toLowerCase())
              .map(entry => ({ value: entry.id, label: entry.name, entry })),
          })).filter(group => group.options.length > 0)
          const familiarAbilityItems: MinionAbilityPickerItem[] = [...savedAbilities]
            .map(({ ability, index }) => {
              const { entry, reason } = abilityStatus(ability, index)
              return {
                key: `${index}:${ability}`,
                name: entry?.name ?? ability,
                entry,
                after: (ability === 'Restorative Familiar' || ability === 'Medic')
                  && activeAbilityChoices.some(item => item.index === index) && !reason
                  ? healingAbilityControls(ability) : undefined,
                inactive: !activeAbilityChoices.some(item => item.index === index),
                unavailable: reason && activeAbilityChoices.some(item => item.index === index) ? reason : undefined,
                removeLabel: `Remove ${familiarLabel} ability ${index + 1}`,
                confirmation: `familiar ability "${ability}"`,
                onRemove: () => saveFamiliar({ abilities: (data?.abilities ?? [])
                  .filter((_, abilityIndex) => abilityIndex !== index) }),
              }
            })
          familiarAbilityItems.push(...grants.map((grant, index) => {
            const name = specificFamiliarAbilityName(grant)
            const entry = isLeshy && name === leshyAbility
              ? familiarAbilityCatalog.find(item => item.name === name && item.data.ability_type === 'Leshy Familiar')
              : familiarAbilityEntry(name, familiarAbilityCatalog, c)
            return { key: `granted:${index}:${grant}`, name: isLeshy && name === leshyAbility ? `Leshy Familiar (${name})` : grant, entry,
              after: name === 'Medic' || name === 'Restorative Familiar' ? healingAbilityControls(name) : undefined }
          }))
          if (isUndead || undeadCompanion) familiarAbilityItems.push({
            key: UNDEAD_FAMILIAR_TRAIT.id, name: 'Undead', entry: UNDEAD_FAMILIAR_TRAIT,
          })
          if (porter) familiarAbilityItems.push({ key: 'porter', name: porter,
            entry: familiarAbilityEntry(porter, familiarAbilityCatalog, c),
            removeLabel: `Remove ${familiarLabel} Porter ability`,
            onRemove: () => saveAbilityOptions({ porter: undefined }) })
          if (aquaticTraits) {
            const entry: ContentEntry = { id: 'aquatic-familiar', systems: c.systems, kind: 'familiar', source: 'homebrew',
              name: 'Aquatic', level: 1, traits: [], description: aquaticNote, data: {}, effects: [], updatedAt: 0 }
            familiarAbilityItems.push({ key: entry.id, name: entry.name, entry })
          }
          if (isWasp) {
            const existingNames = new Set(familiarAbilityItems.map(item => item.name.toLowerCase()))
            familiarAbilityItems.push(...['Burrower', 'Flier'].filter(name => !existingNames.has(name.toLowerCase()))
              .map(name => ({ key: `wasp-special:${name}`, name, entry: familiarAbilityEntry(name, familiarAbilityCatalog, c) })))
          }
          if (patronAbility) familiarAbilityItems.push({ key: `patron:${patronAbility.id}`, name: patronAbility.name, entry: patronAbility })
          if (emissaryAbility) {
            const entry = familiarAbilityEntry(emissaryAbility, familiarAbilityCatalog, c)
            familiarAbilityItems.push({ key: 'emissary', name: emissaryAbility, entry,
              unavailable: emissaryAbility === 'Medic' && !medicRank ? 'Requires spell slots of rank 3 or higher.' : undefined,
              after: emissaryAbility === 'Medic' ? healingAbilityControls('Medic') : undefined })
          }
          if (leshySecret) {
            const descriptions: Record<string, string> = {
              'Grasping Tendrils': 'Familiar reach 15 feet.',
              'Purify Air': PURIFY_AIR_DESCRIPTION,
              'Verdant Burst': highestSlot >= 2
                ? `On familiar death, three-action Heal at rank ${highestSlot - 1}; plants regain an additional ${2 * (highestSlot - 1)} HP.`
                : 'Verdant Burst requires a 2nd-rank spell slot.',
            }
            const entry: ContentEntry = { id: `leshy-secret:${leshySecret}`, systems: c.systems, kind: 'familiar', source: 'official',
              name: leshySecret, level: 1, traits: [], description: descriptions[leshySecret] ?? '', data: {}, effects: [], updatedAt: 0 }
            familiarAbilityItems.push({ key: entry.id, name: leshySecret, entry,
              after: leshySecret === 'Verdant Burst' && highestSlot >= 2
                ? <DamageRoll name="Verdant Burst" toggleResult damage={{ label: 'Healing', dice: highestSlot - 1, sides: 8, type: 'HP',
                  additional: { label: 'Additional plant healing', dice: 0, sides: 0, bonus: 2 * (highestSlot - 1), type: 'HP' } }} />
                : undefined,
              unavailable: leshySecret === 'Verdant Burst' && highestSlot < 2 ? entry.description : undefined })
          }
          if (!isAquatic && c.className === 'Witch') {
            const activities = [
              { feat: 'Patron', name: 'Patron’s Claim', damage: 'spirit', dice: 10, sides: 10 },
              { feat: 'Stitched Familiar', name: 'Stitching Strike', damage: 'slashing', dice: 6 + 2 * Math.max(0, Math.floor((c.level - 7) / 2)), sides: 6 },
              { feat: 'Spirit Familiar', name: 'Shed Spirit', damage: 'spirit', dice: 6 + 2 * Math.max(0, Math.floor((c.level - 7) / 2)), sides: 6 },
            ]
            for (const activity of activities) {
              const feat = c.feats.find(taken => (activity.feat === 'Patron'
                ? /^Patron['’]s Claim$/.test(taken.name) : taken.name.startsWith(activity.feat) && !/\(Animist\)/.test(taken.name))
                && featTakenLevel(taken) <= c.level)
              if (!feat) continue
              const source = entries.find(entry => entry.kind === 'feat' && !entry.deleted && entry.name === feat.name)
              const entry: ContentEntry = { id: `familiar-activity:${activity.name}`, systems: c.systems, kind: 'familiar', source: 'official',
                name: activity.name, level: feat.level, traits: [], description: source?.description ?? '', data: {}, effects: [], updatedAt: 0 }
              const inlineRoll = activity.name === 'Shed Spirit' || activity.name === 'Patron’s Claim'
              familiarAbilityItems.push({ key: entry.id, name: activity.name, entry,
                after: <DamageRoll name={activity.name} actions="Two Actions" toggleResult={inlineRoll}
                  showFormula={inlineRoll} preserveDamage={inlineRoll} resultOnButton={inlineRoll} omitDamageLabel={inlineRoll}
                  damage={{ label: 'Damage', dice: activity.dice, sides: activity.sides, type: activity.damage }} /> })
            }
          }
          const specificActions = activeSpecific ? familiarAbilityCatalog.filter(entry =>
            String(entry.data.ability_type ?? '').toLowerCase() === `specific familiar - ${activeSpecific.name}`.toLowerCase()) : []
          familiarAbilityItems.push(...specificActions.map(entry => ({ key: `specific:${entry.id}`, name: entry.name, entry })))
          familiarAbilityItems.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
          const specificSections = specificFamiliarSections(activeSpecific ? selectedSpecific : undefined)
          const specificSummary = selectedSpecific?.data.granted_abilities && !/\bGranted Abilities\b/i.test(selectedSpecific.description)
            ? selectedSpecific.description.split(/\n\s*\n/).filter(Boolean) : specificSections.summary
          return <details key={kind} className="character-subsection" data-minion-name={combined && isWasp ? 'Wasp Familiar' : isAquatic ? 'Aquatic Pet' : activeSpecific ? specificFamiliarHeader(activeSpecific.name) : isWasp ? 'Wasp Familiar' : spiritFamiliar ? 'Spirit Familiar' : isUndead ? 'Undead Familiar' : isLeshy ? 'Leshy Familiar' : isCrocodile ? 'Crocodile Familiar' : glyph ? 'Glyph Familiar' : c.className === 'Witch' ? "Witch's Familiar" : 'Familiar'} open>
          <summary><h4>{combined && isWasp ? 'Wasp Familiar' : isAquatic ? 'Aquatic Pet' : activeSpecific ? specificFamiliarHeader(activeSpecific.name) : isWasp ? 'Wasp Familiar' : spiritFamiliar ? 'Spirit Familiar' : isUndead ? 'Undead Familiar' : isLeshy ? 'Leshy Familiar'
            : isCrocodile ? 'Crocodile Familiar' : glyph ? 'Glyph Familiar' : c.className === 'Witch' ? "Witch's Familiar" : 'Familiar'}</h4> ({selectedCount}/{totalCount})</summary>
          <article className="gear-card">
          {!isWasp && !spiritFamiliar && !isUndead && !familiarSelection(c).alchemical && specificFamiliars.length > 0 && <header className="row">
            <SearchableSelect aria-label="Specific familiar" value={data?.specificFamiliar ?? ''} onChange={event => {
              const selected = specificFamiliars.find(option => option.entry.name === event.target.value)
              if (event.target.value && (!selected || !selected.available)) return
              saveFamiliar({ specificFamiliar: selected?.entry.name })
            }}>
              <option value="">Choose specific familiar…</option>
              {specificFamiliars.map(option => <option key={option.entry.id} value={option.entry.name}
                disabled={!option.available && option.entry.name !== data?.specificFamiliar}>
                {option.entry.name}</option>)}
            </SearchableSelect>
          </header>}
          {selectedSpecific && specificAccess && !specificAccess.automatic && <label>
            <input type="checkbox" aria-label={`GM approved access: ${selectedSpecific.name}`} checked={specificAccess.approved}
              onChange={event => save({ featAccessOverrides: event.target.checked
                ? [...new Set([...(c.featAccessOverrides ?? []), selectedSpecific.id])]
                : c.featAccessOverrides?.filter(id => id !== selectedSpecific.id) })} /> Approve access: {specificAccess.requirement}
          </label>}
          {activeSpecific && specificSummary.map(text => <p key={text} className="companion-description">{text}</p>)}
          {isCrocodile && <small>Tiny crocodile familiar granted by Crocodile's Twin.</small>}
          <section className="companion-actions">
            <h5>Defenses</h5>
            <div className="gear-stats">
              <span><small>Hit Points</small><b>{familiarEffects.hitPoints}</b></span>
              {minionDefense && <>
                <MinionArmorClass c={c} entries={entries} ac={minionDefense.ac} protectedByCompanion={protectedFamiliar} showProtectSource={false} />
                <span><small>Fortitude</small>{signed(minionDefense.fortitude)}</span>
                <span><small>Reflex</small>{signed(minionDefense.reflex)}</span>
                <span><small>Will</small>{signed(minionDefense.will)}</span>
              </>}
            </div>
            {(familiarEffects.resistances.length > 0 || familiarOaken) && <div><small>Resistances</small> {familiarEffects.resistances
              .map(resistance => `${resistance.damage} ${resistance.value}`).join(', ')}
              {familiarOaken && <>{familiarEffects.resistances.length > 0 && ', '}
                bludgeoning {familiarOaken.resistance}, piercing {familiarOaken.resistance} (Oaken Resilience)</>}
            </div>}
            {familiarOaken && <div><small>Weaknesses</small> fire {familiarOaken.fireWeakness} (Oaken Resilience)</div>}
          </section>
          {(alchemical || familiarEffects.senses.length > 0) && <section className="companion-actions">
            <h5>Senses</h5><div>{alchemical && <>Perception {signed(c.level + spellcastingModifier)}
              {familiarEffects.senses.length > 0 && ' · '}</>}{formatSenses(familiarEffects.senses.join(', '))}</div>
          </section>}
          {(alchemical || familiarEffects.skilled.length > 0) && <section className="companion-actions">
            <h5>Skills</h5>{alchemical && ['Acrobatics', 'Stealth'].map(skill =>
              <div key={skill}>{skill} {signed(c.level + spellcastingModifier)}</div>)}
            {familiarEffects.skilled.filter(skill => !alchemical || !['Acrobatics', 'Stealth', 'Perception'].includes(skill.skill)).map(skill =>
              <div key={skill.skill}>{skill.skill} {signed(skill.modifier)} (T)</div>)}
          </section>}
          {specificActions.length === 0 && specificSections.abilities.length > 0 && <section className="companion-actions">
            <h5>Actions</h5>{specificSections.abilities.map(text => <p key={text}>{text}</p>)}
          </section>}
          <section className="companion-actions">
          <h5>Special</h5>
          {minionAbilityPicker({
            label: familiarLabel,
            expanded: true,
            items: familiarAbilityItems,
            optionGroups: familiarOptionGroups,
            entries,
            character: c,
            onAdd: activeAbilityChoices.length < selectableAbilityLimit ? chooseAbility : undefined,
            children: hasPorterSlot && !porter && <SearchableSelect aria-label="Homunculus Porter ability" value=""
              onChange={event => {
                const choice = event.target.value
                if ((choice === 'Item Delivery' || choice === 'Valet')
                  && !activeAbilityChoices.some(item => item.ability.toLowerCase() === choice.toLowerCase()))
                  saveAbilityOptions({ porter: choice })
              }}>
              <option value="">+</option>
              {(['Item Delivery', 'Valet'] as const).filter(choice =>
                !activeAbilityChoices.some(item => item.ability.toLowerCase() === choice.toLowerCase()))
                .map(choice => <option key={choice} value={choice}>{choice}</option>)}
            </SearchableSelect>,
          })}
          </section>
          <MinionSpeed speed={familiarEffects.speeds.map(speed =>
            `${speed.movement === 'Land' ? '' : `${speed.movement} `}${speed.feet} feet`).join(', ')}>
          {!getSettings().familiarFastMovementAllSpeeds && movementAbilities.some(ability => ability.toLowerCase() === 'fast movement') && baseSpeeds.length > 1 && <label>Fast Movement{' '}
            <select aria-label={`${familiarLabel} Fast Movement speed`} value={selectedSpeed}
              onChange={event => saveAbilityOptions({ fastMovement: event.target.value })}>
              {baseSpeeds.map(speed => <option key={speed.movement} value={speed.movement}>{speed.movement} ({speed.feet} feet)</option>)}
            </select>
          </label>}
          </MinionSpeed>
          {!isAquatic && c.className === 'Witch' && activeFeatsNamed(c, 'Rites of Transfiguration').length > 0 && (() => {
            const spell = entries.find(entry => entry.kind === 'spell' && !entry.deleted && entry.name.toLowerCase() === 'cursed metamorphosis'
              && entry.systems.some(system => c.systems.includes(system)))
              ?? entries.find(entry => entry.kind === 'spell' && !entry.deleted && entry.name.toLowerCase() === 'baleful polymorph'
                && entry.systems.some(system => c.systems.includes(system)))
            return spell && <section className="companion-actions"><h5>Spells</h5>
              {minionAbilityPicker({ label: `${familiarLabel} spell`, items: [{ key: spell.id, name: spell.name, entry: spell }],
                optionGroups: [], entries, character: c, expanded: true })}
            </section>
          })()}
          {Array.from({ length: resistanceCount }, (_, index) => <label key={`resistance-${index}`}>Resistance type {index + 1}{' '}
            <select aria-label={`${familiarType} resistance type ${index + 1}`}
              value={data?.abilityOptions?.resistance?.[index] ?? ''} onChange={event => {
                const resistance = [...(data?.abilityOptions?.resistance ?? [])]
                resistance[index] = event.target.value
                saveAbilityOptions({ resistance })
              }}>
              <option value="">Choose damage type</option>
              {FAMILIAR_RESISTANCE_TYPES.map(type => <option key={type} value={type}
                disabled={data?.abilityOptions?.resistance?.some((other, otherIndex) => otherIndex !== index && other === type)}>{type}</option>)}
            </select>
          </label>)}
          {Array.from({ length: skilledCount }, (_, index) => <label key={`skilled-${index}`}>Skilled ability {index + 1}{' '}
            <select aria-label={`${familiarType} Skilled ability ${index + 1}`}
              value={data?.abilityOptions?.skilled?.[index] ?? ''} onChange={event => {
                const skilled = [...(data?.abilityOptions?.skilled ?? [])]
                skilled[index] = event.target.value
                saveAbilityOptions({ skilled })
              }}>
              <option value="">Choose skill</option>
              {FAMILIAR_SKILLS.map(skill => <option key={skill} value={skill}
                disabled={grantedSkills.includes(skill) || data?.abilityOptions?.skilled?.some((other, otherIndex) => otherIndex !== index && other === skill)}>{skill}</option>)}
            </select>
          </label>)}
          <MinionFerocity c={c} ferocity={ferocity} />
          </article>
        </details>})}
        {showPet && <details className="character-subsection" data-minion-name={seaFriend ? 'Aquatic Pet' : 'Pet'} open>
          <summary><h4>{seaFriend ? 'Aquatic Pet' : 'Pet'}</h4></summary>
          <article className="gear-card">
          {!seaFriend && <label><input type="checkbox" aria-label="Aquatic pet" checked={!!c.pet?.aquatic}
            onChange={event => save({ pet: { ...c.pet, aquatic: event.target.checked } })} /> Aquatic</label>}
          <div className="gear-traits"><span>Level {c.level}</span>
            {activeFeatsNamed(c, 'Undead Companion').length > 0 && <span>Undead</span>}
            {(seaFriend || c.pet?.aquatic) && <span>Aquatic<SourceNote source="Aquatic"
              note={petAbilities.includes('Amphibious') ? 'Breathes air and water.' : 'Breathes water instead of air.'} /></span>}
          </div>
          <section className="companion-actions">
            <h5>Defenses</h5>
            <div className="gear-stats"><span><small>Hit Points</small><b>{c.level * (petAbilities.includes('Tough') || seaFriend ? 7 : 5)}</b></span>
              {minionDefense && <>
                <MinionArmorClass c={c} entries={entries} ac={minionDefense.ac} protectedByCompanion={protectedByCompanion} />
                <span><small>Fortitude</small>{signed(minionDefense.fortitude)}</span>
                <span><small>Reflex</small>{signed(minionDefense.reflex)}</span>
                <span><small>Will</small>{signed(minionDefense.will)}</span>
              </>}
            </div>
          </section>
          <section className="companion-actions"><h5>Senses</h5>
            <div>Low-light vision{seaFriend || petAbilities.includes('Darkvision') ? ', Darkvision' : ''}</div>
          </section>
          <section className="companion-actions">
            <h5>Special</h5>
            {minionAbilityPicker({
              label: 'Pet',
              items: petAbilityItems,
              optionGroups: petAbilityOptionGroups,
              entries,
              character: c,
              onAdd: [0, 1].some(index => !petAbilities[index] || grantedPetAbilities.includes(petAbilities[index]))
                ? addPetAbility : undefined,
            })}
          </section>
          <MinionSpeed speed={minionMovementSpeeds(petAbilities, c.pet?.fastMovement, !!(seaFriend || c.pet?.aquatic))
            .map(speed => `${speed.movement === 'Land' ? '' : `${speed.movement} `}${speed.feet} feet`).join(', ')}>
          {petAbilities.includes('Fast Movement') && (() => {
            const amphibious = petAbilities.includes('Amphibious')
            const options = minionMovementSpeeds(petAbilities.filter(ability => ability !== 'Fast Movement'), undefined, !!(seaFriend || c.pet?.aquatic))
              .filter(speed => speed.feet === 25 && !(amphibious && speed.movement === 'Swim'))
            const saved = amphibious && c.pet?.fastMovement === 'Swim' ? 'Land' : c.pet?.fastMovement
            const selected = options.find(speed => speed.movement === saved)?.movement ?? options[0]?.movement
            return options.length > 1 && <label>Fast Movement{' '}
              <select aria-label="Pet Fast Movement speed" value={selected}
                onChange={event => save({ pet: { ...c.pet, fastMovement: event.target.value } })}>
                {options.map(speed => <option key={speed.movement} value={speed.movement}>{speed.movement}</option>)}
              </select>
            </label>
          })()}
          </MinionSpeed>
          <MinionFerocity c={c} ferocity={ferocity} />
          </article>
        </details>}
        </SortedMinionSections>
      </div>
  )
}
