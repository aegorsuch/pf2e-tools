import { Info, SourceNote } from './Info'
import { migrateVersatileRacket } from './versatileRacket'
import { activeMutagens, canUseTwoMutagens, isSupportedMutagen, mutagenChange } from './mutagens'
import { confirmRemoval } from './confirmRemoval'
import { memo, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { AbilitiesContent } from './AbilitiesSection'
import { Achievements as AchievementsBase } from './Achievements'
import { EntryDescription } from './EntryDescription'
import { SearchableSelect } from './SearchableSelect'
import { classKeyAbilities } from './keyAbilityFilter'
import { EquipmentSearch as EquipmentSearchBase } from './EquipmentSearch'
export { EquipmentSearch } from './EquipmentSearch'
import { CLASS_ARCHETYPES, DEVOTED_BLESSINGS, championBlessing, championDevotionOptions, backgroundSkills, DRUID_ORDERS, activeFeatsNamed, armorClassBreakdown, automaticFeatGrants, classLabel, selectedClassArchetype, selectedSubclass, subclassOptions, subclassSkillChoice, characterClassSkills, ancestryFlaws, characterAncestryLabel, computeAbilities, defenseSummary, equippedShield, featChoiceOptions, freeHeartBackground, hasCyborgHeritage, heritagesFor, inventiveOffensiveChange, isPioneerHuman, isVersatileHeritage, languageAllowance, migrateAdoptedAncestryChoices, migrateAncestralLinguistics, ownedWeapons, parryValue, plannedSlots, rogueRackets, senses, showParryControl, activeHomebrewDedications, homebrewDedication, orphanedArchetypeFeats, syncClassArchetypeDedication, syncOrderExplorerFeats, terrainExpertiseOptions, testSubjectAdaptation, unslottedFeats, type SectionProps } from './builder'
import { featTakenLevel } from './featChoices'
import { ABILITY_LABEL, WARRIOR_LEGEND_DAMAGE_TYPES, ancestryHitPointBreakdown, canUseThunderAndFang, deitySanctification, boostSlots, classFeatures, deityFavoredWeapons, deityLabel, divineApexAbilities, featEffectChange, hasPersonalUpgradeSlot, isFeatEffectActive, sneakAttackLocked, warriorLegendWeakness } from './builder'
import { ClassFeatures as ClassFeaturesBase, classFeatureBuildChoices } from './ClassFeatures'
import { thaumaturgeBuildChoices } from './ThaumaturgeFeatures'
import { droneBuildChoices } from './DroneFeatures'
import { turretBuildChoices } from './MechanicFeatures'
import { runesmithBuildChoices } from './RunesmithFeatures'
import { classArchetypeSlotViews, featSectionGrants, SearchableFeatSlots } from './FeatSlots'
import { ArmorList as ArmorListBase, BatchStepper, BombCards, EnergyMutagenActions, PersonalUpgradeSlot as PersonalUpgradeSlotBase, AugmentationCapacity, Augmentations as AugmentationsBase, augmentationCount, BulkLimits as BulkLimitsBase, DermalPlatingToggle, GraftDaily, TattooDaily, GrenadeMods, GrenadeSpecialist as GrenadeSpecialistBase, HandwrapsGear, ShieldSummary as ShieldSummaryBase, WarmaskGear } from './GearSection'
import { adoptedAncestryText } from './featChoices'
import { gradedItemBase, withUpgradedGradedGear, withoutStrayBatchEquipment } from './gradedItems'
import { gadgetBaseName, isMunitionsAmmunition } from './formulas'
import { ActionIcon } from './ActionIcon'
import { DamageRoll } from './SpellDamage'
import { LanguagesSection as LanguagesSectionBase } from './LanguagesSection'
import { ArmorProficiency, RageToggle as RageToggleBase, ResistanceSummary, SensesAndSpeed as SensesAndSpeedBase, SensesAndSpeedSummary as SensesAndSpeedSummaryBase, SkillsSection as SkillsSectionBase, SkillsSummary as SkillsSummaryBase } from './SkillsSection'
import { SpellsPanel } from './SpellsSection'
import { AIM, AimToggle as AimToggleBase, DeviseAStratagemToggle as DeviseAStratagemToggleBase, HuntPreyToggle as HuntPreyToggleBase, ShieldCantripDescription, StatusesContent, StatusesSummary as StatusesSummaryBase, parryTrait } from './StatusesSection'
import { boneShieldActive, canUseGiantStature, hasDermalPlating, isSpellActive, knowsSpell, ringCapacity, ringCount, spellActiveChange, temporaryHpGrant, twinnedDefenseActive } from './builder'
import { MinionsContent as MinionsContentBase, MinionsSummary as MinionsSummaryBase } from './MinionsSection'
import { FormulasContent as FormulasContentBase, FormulasSummary as FormulasSummaryBase, hasFormulaSection, migrateAlchemyItemCounts, migratePreparedElixirs, preparedByCategories, preparedByCategory } from './FormulasSection'
import { hasBuiltSnares, SnaresContent as SnaresContentBase, SnaresSummary as SnaresSummaryBase } from './SnaresSection'
import { companionEmpathyBracelets, constructCompanionChange, faithfulSteedChange } from './companions'
import { armorDisplayName, armorEntry, investedArmor, wornArmor, alchemistFields, automaticBackpack, automaticBackpackIndex, automaticSkillItems, equippedHands, graftInvestmentDetails, historianEyeSlash, hasInvestedTrait, investedEquipmentQuantity, investedItemCount, isQuantumMultitoolAppendage, ownedArmors, tattooInvestmentDetails, totalHandCapacity } from './builder'
import { ethnicityLabel, ethnicityOptions } from './featAccess'
import { db } from './db'
import { TotalBreakdown } from './TotalBreakdown'
import { DeferredContent, DeferredDetails } from './DeferredDetails'
import { HighTechMedic } from './HighTechMedic'
import { clearItemGlitching, setEnduringMod } from './mechanicEnduring'
import { TechnomancerFeatures as TechnomancerFeaturesBase } from './TechnomancerFeatures'
import { GREATER_CROSS_PLATFORM_APPLICATION_FEAT, TECHNOMANCER_LANGUAGE_RULES, TECHNOMANCER_PROGRAMMING_LANGUAGES, VERSATILE_FIRMWARE_FEAT } from './technomancer'
import { CharacterPictures } from './CharacterPictures'
import { grenadeLimits, isGadget, isGrenade, withBreachingGrenades } from './formulas'
import { subclassBaseDescription, subclassFeatureRows } from './subclassFeatures'
import { carriedBulk } from './carriedBulk'
import { withSpellVariants } from './spellVariants'

import { SubclassSlot } from './SubclassSlot'
import { ClassChoiceSlot } from './ClassChoiceSlot'
import { investedItemLimit } from './builder'
import { MYSTIC_CONNECTIONS } from './mystic'
import { OPERATIVE_EXPLOITS } from './starfinderSubclasses'
import type { Character, ContentEntry, EntryKind, TechnomancerProgrammingLanguage } from './types'
import { equipmentDisplayName, equipmentGroupName, isKillersBelt, killersBeltGrade, specificMagicItemName, type EquipmentGroupName } from './equipmentGroups'
import { isSlithermawBane } from './namedArmor'
import { DivineIntercessions } from './intercessionPicker'
import { syncDivineBoonFeats } from './divineIntercessions'
import { NamedArmorAbilities } from './NamedArmorAbilities'
import { backgroundVariants, type BackgroundVariant } from './builder'
import { hasMagicWarriorMask, SHADOWED_SCALE_MASK } from './magicWarriorMasks'
import { fastHealing } from './builder'
import { characterDeityLores, normalizeAcolyte } from './backgrounds'
import { getSettings } from './settings'
import { arcaneThesisOptions, selectedArcaneThesis, VERSATILE_THESIS_FEAT, type ArcaneThesis } from './arcaneTheses'
import { fatalMethodOptions, selectedFatalMethod, type FatalMethod } from './fatalMethods'
import { WitchwarperAnchor } from './WitchwarperFeatures'
import { ScrollAdept as ScrollAdeptBase, OwnedScrollSpell, OwnedSpellChip, ViperSpellGems as ViperSpellGemsBase } from './ScrollsSection'
import { CheetahElixirToggle, DailyCraftedInventory as DailyCraftedInventoryBase, DailyCraftingAdd, DailyCraftingPreparations, PotionRolls } from './DailyCraftingSection'
import { craftedElixirCount, craftedItemCount, craftedPotionCount, dailyCraftingSources, dailyPreparationCount, withUpgradedCraftedTalismans } from './dailyCrafting'
import { selectedShoantiEmblem } from './shoantiEmblem'

import { characterSaveKey, memoSlotless } from './characterMemo'
const RageToggle = memoSlotless(RageToggleBase)
const HuntPreyToggle = memoSlotless(HuntPreyToggleBase)
const AimToggle = memoSlotless(AimToggleBase)
const DeviseAStratagemToggle = memoSlotless(DeviseAStratagemToggleBase)
const PersonalUpgradeSlot = memoSlotless(PersonalUpgradeSlotBase)
const TechnomancerFeatures = memoSlotless(TechnomancerFeaturesBase)
const GrenadeSpecialist = memoSlotless(GrenadeSpecialistBase)
const ScrollAdept = memoSlotless(ScrollAdeptBase)
const ViperSpellGems = memoSlotless(ViperSpellGemsBase)
const SkillsSection = memoSlotless(SkillsSectionBase)
const LanguagesSection = memoSlotless(LanguagesSectionBase)
const FormulasContent = memoSlotless(FormulasContentBase)
const FormulasSummary = memoSlotless(FormulasSummaryBase)
const MinionsContent = memoSlotless(MinionsContentBase)
const MinionsSummary = memoSlotless(MinionsSummaryBase)
const SensesAndSpeed = memoSlotless(SensesAndSpeedBase)
const SensesAndSpeedSummary = memoSlotless(SensesAndSpeedSummaryBase)
const SkillsSummary = memoSlotless(SkillsSummaryBase)
const ArmorList = memoSlotless(ArmorListBase)
const EquipmentSearch = memoSlotless(EquipmentSearchBase)
const ClassFeatures = memoSlotless(ClassFeaturesBase)
const DailyCraftedInventory = memoSlotless(DailyCraftedInventoryBase)
const Augmentations = memoSlotless(AugmentationsBase)
const BulkLimits = memoSlotless(BulkLimitsBase)
const Achievements = memoSlotless(AchievementsBase)
const SnaresContent = memoSlotless(SnaresContentBase)
const SnaresSummary = memoSlotless(SnaresSummaryBase)
const ShieldSummary = memoSlotless(ShieldSummaryBase)
const StatusesSummary = memoSlotless(StatusesSummaryBase)

const LEVELED_SUBCLASS_CLASSES = ['Alchemist', 'Animist', 'Barbarian', 'Champion', 'Gunslinger', 'Inventor', 'Ranger', 'Rogue']

const NONE: ContentEntry[] = []

const slotsKey = (c: Character) => JSON.stringify([c.extraSlots, c.dismissedFeatSlots])
const changesOnlyBlankSlots = (current: Character, next: Character) =>
  slotsKey(next) !== slotsKey(current)
  && characterSaveKey({ ...next, extraSlots: [], dismissedFeatSlots: undefined }) === characterSaveKey({ ...current, extraSlots: [], dismissedFeatSlots: undefined })

const StableStatusesContent = memo(
  ({ c, entries, save }: SectionProps & { settings: ReturnType<typeof getSettings>; featSlots: ReturnType<typeof plannedSlots> }) =>
    <StatusesContent c={c} entries={entries} save={save} />,
  (previous, next) => {
    if (previous.entries !== next.entries || previous.save !== next.save || previous.settings !== next.settings) return false
    const statusKey = (c: Character) => JSON.stringify({ ...c, picture: undefined, extraSlots: undefined, updatedAt: undefined })
    if (statusKey(previous.c) !== statusKey(next.c)) return false
    const before = new Set(previous.featSlots.map(slot => slot.key))
    const after = new Set(next.featSlots.map(slot => slot.key))
    return next.c.feats.every(feat => !feat.slot || before.has(feat.slot) === after.has(feat.slot))
  },
)

function Pick({ label, kind, value, options, onChange, ancestry, terrainLore, backgroundLores, deityLores, deities, disabled }: {
  label: string
  kind: string
  value?: string
  options: ContentEntry[]
  onChange: (v: string | undefined, terrain?: string, lore?: string, custom?: boolean) => void
  ancestry?: string
  terrainLore?: Character['backgroundTerrainLore']
  backgroundLores?: Character['backgroundLores']
  deityLores?: string[]
  deities?: ContentEntry[]
  disabled?: boolean
}) {
  const [ready, setReady] = useState(false)
  const [deitySort, setDeitySort] = useState<'name' | 'category'>('name')
  const [backgroundSort, setBackgroundSort] = useState<'name' | 'skill'>('name')
  const selectedLore = backgroundLores?.[value ?? '']?.[0]
    ?? (terrainLore?.[value ?? ''] ? `${terrainLore[value ?? '']} Lore` : undefined)
  const variants = useMemo<BackgroundVariant[]>(() => {
    if (kind !== 'background') return options.map(background => ({ value: background.name, background }))
    const result = backgroundVariants(options, deityLores, deities)
    if (value === 'Grifter' && selectedLore && !result.some(option => option.background.name === value
      && option.lore?.toLowerCase() === selectedLore.toLowerCase())) {
      const background = options.find(option => option.name === value)
      if (background) result.push({ value: `${value} (${selectedLore})`, background, lore: selectedLore })
    }
    return result
  }, [options, kind, deityLores, deities, value, selectedLore])
  const selectedValue = variants.find(option => option.background.name === value
    && (option.terrain ? option.terrain === terrainLore?.[value ?? '']
      : option.lore ? option.lore.toLowerCase() === selectedLore?.toLowerCase() : !option.custom))?.value
    ?? variants.find(option => option.background.name === value && option.custom)?.value
    ?? (kind === 'background' && value === 'Nomad' && selectedLore
      ? `Nomad (${selectedLore.replace(/ Lore$/i, '')})` : value)
  const byName = useMemo(() => new Map(variants.map(option => [option.value, option.background])), [variants])
  const labels = useMemo(() => new Map(variants.map(option =>
    [option.value, kind === 'deity' ? deityLabel(option.background) : option.value])), [variants, kind])
  const choices = useMemo(() => {
    if (!ready) return null
    const option = (name: string) => <option key={name} value={name}>{labels.get(name)}</option>
    if (kind === 'deity' && deitySort === 'category') {
      const groups = new Map<string, string[]>()
      for (const name of [...labels.keys()].sort()) {
        const category = String(byName.get(name)?.data.deity_category ?? '').trim() || 'Other'
        groups.set(category, [...(groups.get(category) ?? []), name])
      }
      return [...groups].sort(([a], [b]) => (a === 'Other' ? 1 : b === 'Other' ? -1 : a.localeCompare(b)))
        .map(([category, names]) => <optgroup key={category} label={category}>{names.map(option)}</optgroup>)
    }
    if (kind === 'background' && backgroundSort === 'skill') {
      const groups = new Map<string, string[]>()
      for (const name of [...labels.keys()].sort()) {
        const skills = backgroundSkills(byName.get(name)).filter(skill => !/\blore$/i.test(skill))
        const group = skills[0] ?? 'Lore'
        groups.set(group, [...(groups.get(group) ?? []), name])
      }
      return [...groups].sort(([a], [b]) => a.localeCompare(b))
        .map(([group, names]) => <optgroup key={group} label={group}>{names.map(option)}</optgroup>)
    }
    if (kind !== 'heritage') return [...labels.keys()].sort().map(option)
    const names = [...labels.keys()].sort()
    return [false, true].map(versatile => {
      const group = names.filter(name => isVersatileHeritage(byName.get(name)!) === versatile)
      return group.length > 0 && <optgroup key={String(versatile)} label={versatile ? 'Versatile' : ancestry ?? 'Ancestry'}>
        {group.map(option)}
      </optgroup>
    })
  }, [labels, ready, kind, byName, ancestry, deitySort, backgroundSort])
  const prepare = () => {
    // Populate before the browser opens its native select popup.
    if (!ready) flushSync(() => setReady(true))
  }
  const unavailable = kind === 'heritage' && !!value && !labels.has(value)
  return (<>
      {kind === 'deity' && <label>Sort by{' '}
        <select aria-label="Sort deities by" value={deitySort} onChange={event => setDeitySort(event.target.value === 'category' ? 'category' : 'name')}>
          <option value="name">Alphabetical</option>
          <option value="category">Category</option>
        </select>
      </label>}
      {kind === 'background' && <label>Sort by{' '}
        <select aria-label="Sort backgrounds by" value={backgroundSort} onChange={event => setBackgroundSort(event.target.value === 'skill' ? 'skill' : 'name')}>
          <option value="name">Alphabetical</option>
          <option value="skill">Skill granted</option>
        </select>
      </label>}
      <SearchableSelect label={label} aria-label={label} value={selectedValue ?? ''} disabled={disabled} onPrepare={prepare} optionCount={labels.size}
        alwaysSearchable={kind === 'class'}
        optionSystems={kind === 'class' ? name => [...new Set(options.filter(entry => entry.name === name).flatMap(entry => entry.systems))] : undefined}
        optionKeyAbilities={kind === 'class' ? name => [...new Set(options.filter(entry => entry.name === name).flatMap(classKeyAbilities))] : undefined}
        searchText={kind === 'background' ? name => String(byName.get(name)?.data.feat ?? '') : undefined}
        renderDetails={name => {
          const entry = byName.get(name)
          return entry ? <EntryDescription name={entry.name} entry={entry} buttonLabel="Details" className="picker-details" deferDetails /> : null
        }}
        onFocus={prepare} onPointerDown={prepare} onChange={(e) => {
          const option = variants.find(option => option.value === e.target.value)
          onChange(option?.background.name ?? (e.target.value || undefined), option?.terrain, option?.lore, option?.custom)
        }}>
        <option value="">No {kind}</option>
        {selectedValue && (!ready || !labels.has(selectedValue)) && <option value={selectedValue} disabled={unavailable}>
          {labels.get(selectedValue) ?? (unavailable ? `${value} (not available for this ancestry)` : selectedValue)}
        </option>}
        {choices}
      </SearchableSelect></>
  )
}

const NONE_LORES: string[] = []

const TEST_SUBJECT_ADAPTATIONS = ['Cybernetic Augmentation', 'Extra Limbs', 'Psychic Augmentation', 'Radioactive'] as const
const STELLAR_NOMAD_LORES = ['Vesk Lore', 'Damoritosh Lore', 'Pact Worlds Lore'] as const

export function HeritagePick({ c, entries, save }: SectionProps) {
  const canChooseAdaptation = c.systems.includes('sf2e') && c.ancestry === 'Ysoki'
  const variants = TEST_SUBJECT_ADAPTATIONS.map(adaptation => ({
    adaptation, name: `Test-Subject Ysoki (${adaptation})`,
  }))
  const nomadVariants = STELLAR_NOMAD_LORES.map(lore => ({ lore, name: `Stellar Nomad Kasatha (${lore})` }))
  const options = heritagesFor(entries, c.ancestry)
    .flatMap(entry => canChooseAdaptation && entry.name === 'Test-Subject Ysoki' && entry.systems.includes('sf2e')
      ? [...(c.heritage === entry.name && !c.testSubjectAdaptation ? [entry] : []),
        ...variants.map(variant => ({ ...entry, name: variant.name }))]
      : c.systems.includes('sf2e') && c.ancestry === 'Kasatha' && entry.name === 'Stellar Nomad Kasatha'
        && entry.systems.includes('sf2e') ? [entry, ...nomadVariants.map(variant => ({ ...entry, name: variant.name }))]
        : [entry])
  const value = canChooseAdaptation && c.heritage === 'Test-Subject Ysoki' && c.testSubjectAdaptation
    ? variants.find(variant => variant.adaptation === c.testSubjectAdaptation)?.name ?? c.heritage
    : c.heritage === 'Stellar Nomad Kasatha' && c.stellarNomadLore
      ? nomadVariants.find(variant => variant.lore === c.stellarNomadLore)?.name ?? c.heritage : c.heritage
  return <Pick label="Heritage" kind="heritage" ancestry={c.ancestry} value={value} options={options}
    onChange={name => {
      const variant = variants.find(option => option.name === name)
      const nomad = nomadVariants.find(option => option.name === name)
      save({ heritage: variant ? 'Test-Subject Ysoki' : nomad ? 'Stellar Nomad Kasatha' : name,
        testSubjectAdaptation: variant?.adaptation, stellarNomadLore: nomad?.lore })
    }} />
}

export function ClassPick({ c, entries, save, options }: SectionProps & { options: ContentEntry[] }) {
  const archetypes = c.systems.includes('pf2e') ? CLASS_ARCHETYPES : []
  const available = archetypes.flatMap(archetype => {
    const base = options.find(option => option.name === archetype.className && option.systems.includes('pf2e'))
    if (!base) return []
    const types = archetype.name === 'Warrior of Legend' ? WARRIOR_LEGEND_DAMAGE_TYPES : [undefined]
    return types.map(damageType => ({
      archetype, damageType,
      entry: { ...base, name: `${archetype.className} (${archetype.name}${damageType ? ` (${damageType})` : ''})` },
    }))
  })
  const selected = selectedClassArchetype(c, entries)
  const weakness = warriorLegendWeakness(c, entries)
  const damageType = WARRIOR_LEGEND_DAMAGE_TYPES.find(type => type.toLowerCase() === weakness?.damage)
  const selectedName = selected && `${selected.className} (${selected.name}${damageType ? ` (${damageType})` : ''})`
  return <Pick label="Class" kind="class" value={selectedName ?? c.className}
    options={[...options, ...available.map(option => option.entry)]} onChange={value => {
      const option = available.find(item => item.entry.name === value)
      const archetype = option?.archetype
      save({ className: archetype?.className ?? value, subclass: archetype?.subclass ?? '', fatalMethod: undefined, arcaneThesis: undefined,
        ...(c.classKeyAbility && (archetype?.className ?? value) !== c.className ? { classKeyAbility: undefined } : {}),
        ...(option?.damageType ? { warriorLegendDamageType: option.damageType,
          feats: c.feats.map(feat => feat.name.toLowerCase() === 'warrior of legend dedication'
            ? { ...feat, choice: option.damageType } : feat) } : {}) })
    }} />
}

function DeityCard({ deity, favoredWeapon }: { deity?: ContentEntry; favoredWeapon?: string }) {
  if (!deity) return null
  const d = deity.data
  const line = (label: string, value: unknown) => value ? <p><b>{label}</b> {String(value)}</p> : null
  return (
    <div className="deity-card">
      <h4>{deityLabel(deity)}</h4>
      {String(d.about || deity.description).split('\n\n').map((p) => <p key={p}>{p}</p>)}
      {line('Category', d.deity_category)}
      {line('Edicts', d.edict)}
      {line('Anathema', d.anathema)}
      {line('Areas of Concern', d.area_of_concern)}
      {line('Religious Symbol', d.religious_symbol)}
      {line('Pantheon Members', d.pantheon_member)}
      <h5>Devotee Benefits</h5>
      {line('Divine Attribute', String(d.attribute ?? '').replace(/, /g, ' or '))}
      {line('Divine Font', String(d.divine_font ?? '').replace(/, /g, ' or '))}
      {line('Divine Sanctification', d.sanctification)}
      {line('Divine Skill', d.skill)}
      {line('Favored Weapon', favoredWeapon ?? String(d.favored_weapon ?? '').replace(/, /g, ' or '))}
      {line('Domains', d.domain_primary ?? d.domain)}
      {line('Alternate Domains', d.domain_alternate)}
      {d.cleric_spells && (
        <>
          <p><b>Cleric Spells</b></p>
          <ul>{String(d.cleric_spells).split('; ').map((s) => <li key={s}>{s}</li>)}</ul>
        </>
      )}
      {d.url && <small><a href={String(d.url)} target="_blank" rel="noreferrer">Archives of Nethys</a></small>}
    </div>
  )
}

function BackgroundDetails({ entry, label = entry.name }: { entry: ContentEntry; label?: string }) {
  const facts = [
    entry.data.attribute && `Attribute boosts: ${entry.data.attribute}`,
    entry.data.skill && `Trained skills: ${entry.data.skill}`,
    entry.data.feat && `Granted skill feat: ${entry.data.feat}`,
  ].filter((fact): fact is string => typeof fact === 'string')
  const source = entry.data.sourceBook
  return <article className="background-entry">
    <h4>{label}</h4>
    {entry.description.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
    {!entry.data.full_description && facts.length > 0 && <p>{facts.join('. ')}.</p>}
    {typeof source === 'string' && source && <small>{source}</small>}
  </article>
}

function AncestryDetails({ entry }: { entry: ContentEntry }) {
  const paragraphs = entry.description.split(/\n\s*\n/).map(paragraph => paragraph.trim()).filter(Boolean)
  if (entry.source === 'official') {
    if (paragraphs[0] === entry.name) paragraphs.shift()
    if (/^Source\b/.test(paragraphs[0] ?? '')) paragraphs.shift()
  }
  const description = entry.kind === 'ancestry' ? [paragraphs.join(' ')] : paragraphs
  return <article className="ancestry-entry" aria-label={entry.name}>
    <p><strong>{entry.name}:</strong>{description[0] && <> {description[0]}</>}</p>
    {description.slice(1).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
  </article>
}

function ancestryFeatureRows(entry: ContentEntry | undefined, c: Character, entries: ContentEntry[]) {
  if (!entry) return []
  const speed = entry.data.speed
  const hp = ancestryHitPointBreakdown(c, entries)
  const facts: [string, string | number | boolean | undefined][] = [
    ['Attribute Boosts', entry.data.attribute],
    ['Attribute Flaw', entry.data.attribute_flaw],
    ['Ancestral Hit Points', entry.data.hp === undefined ? undefined : hp.value],
    ['Languages', entry.data.language],
    ['Size', entry.data.size],
    ['Speed', typeof speed === 'number' || (typeof speed === 'string' && /^\d+$/.test(speed.trim()))
      ? `${speed} feet` : typeof speed === 'string' ? speed : undefined],
    ['Traits', entry.traits.join(', ')],
    ['Senses', entry.data.vision],
  ]
  return facts.flatMap(([name, value]) => (typeof value === 'string' || typeof value === 'number') && String(value).trim()
    ? [{ key: name, name, level: 1, control: <EntryDescription name={`${name}: ${value}`}
      entry={{ ...entry, name, description: name === 'Ancestral Hit Points'
        ? hp.sources.map(source => `${source.name}: ${source.value}`).join('. ') : String(value), data: {} }} className="feat-name" /> }]
    : [])
}

type EquipmentRow = { item: Character['equipment'][number]; index: number; entry?: ContentEntry }
const itemCountLabel = (count: number) => `${count} ${count === 1 ? 'Item' : 'Items'}`
export function sneakAttackerFeature(c: Character): ContentEntry | undefined {
  const feat = c.systems.includes('pf2e') && c.className !== 'Rogue' ? activeFeatsNamed(c, 'Sneak Attacker')[0] : undefined
  if (!feat) return undefined
  return { id: 'sneak-attacker-feature', systems: ['pf2e'], kind: 'classFeature', source: 'official',
    name: 'Sneak Attack', level: featTakenLevel(feat), traits: [], data: {}, effects: [], updatedAt: 0,
    description: `Against an off-guard creature, an agile or finesse melee weapon or unarmed attack, or a ranged weapon or unarmed attack, deals an extra ${c.level >= 6 ? '1d6' : '1d4'} precision damage. A thrown melee weapon must also be agile or finesse.` }
}

export function armorHeaderLabel(c: Character, entries: ContentEntry[]) {
  const worn = wornArmor(c, entries)
  if (!worn) return itemCountLabel(ownedArmors(c, entries).length)
  const entry = armorEntry(c, entries, worn.name, worn.id)
  const name = isSlithermawBane(worn.name) ? "Slithermaw's Bane Elven Chain Shirt"
    : armorDisplayName({ ...worn, name: specificMagicItemName(entry, worn.name, true) }, entry)
  return `${name}${investedArmor(c, entries, worn) ? ' (Invested)' : ''}`
}
const visibleEquipmentGroup = (group: EquipmentGroupName): EquipmentGroupName =>
  ['Rings', 'Scrolls', 'Spell Gems', 'Tattoos', 'Toolkits', 'Grafts', 'Gadgets', 'Grenades', 'Bombs', 'Elixirs', 'Mutagens'].includes(group) ? group : 'Other equipment'

function scaledKillersBeltEntry(entry: ContentEntry | undefined, level: number) {
  if (!entry || !isKillersBelt(entry.name)) return entry
  const grade = killersBeltGrade(level)
  return { ...entry, name: "Killer's Belt",
    description: entry.description.replace(/\+[123](?=\s+(?:item\s+)?bonus to Intimidation)/gi, `+${grade}`)
      .replace(/\b[123]d6\b/gi, `${grade}d6`) }
}

export function ShoantiEmblemSlot({ c, entries, free = 0 }: SectionProps & { free?: number }) {
  const selected = selectedShoantiEmblem(c)
  if (!selected) return null
  return <ul><li>
    <EntryDescription name={selected}
      entry={entries.find(entry => entry.kind === 'item' && entry.name === selected
        && !entry.deleted && entry.systems.includes('pf2e'))} />
    {free > 0 && <SourceNote source={selected} note="Invested without counting against the investment limit." />}
  </li></ul>
}

function EquipmentGroup({ c, entries, save, group, rows, bracelets = [], backpack, backpackIndex = -1, skillItems = [], hideHeading = false, hideAdd = false, prepared }: SectionProps & {
  group: EquipmentGroupName; rows: EquipmentRow[]; bracelets?: string[]; backpack?: string; backpackIndex?: number
  skillItems?: ReturnType<typeof automaticSkillItems>; hideHeading?: boolean; hideAdd?: boolean; prepared?: ReturnType<typeof preparedByCategory>
}) {
  const [adding, setAdding] = useState(false)
  const searchId = useId()
  const addButton = useRef<HTMLButtonElement>(null)
  const itemButtons = ['Toolkits', 'Tattoos', 'Bombs', 'Elixirs', 'Mutagens'].includes(group)
  const munitionsPrepared = group === 'Other equipment' && activeFeatsNamed(c, 'Munitions Crafter').length
    ? preparedByCategory(c, entries, 'Bombs') : undefined
  const snareCrafting = group === 'Toolkits' && c.systems.includes('pf2e')
    && (activeFeatsNamed(c, 'Snare Crafting').length > 0
      || automaticFeatGrants(c, entries).some(feat => feat.name === 'Snare Crafting'))
  const alchemicalCrafting = c.systems.includes('pf2e')
    && (c.className === 'Alchemist' || activeFeatsNamed(c, 'Alchemical Crafting').length > 0
      || automaticFeatGrants(c, entries).some(feat => feat.name === 'Alchemical Crafting'))
  const tattoos = group === 'Tattoos' ? tattooInvestmentDetails(c, entries) : undefined
  const grafts = group === 'Grafts' ? graftInvestmentDetails(c, entries) : undefined
  const eye = group === 'Tattoos' ? historianEyeSlash(c, entries) : undefined
  const multitool = group === 'Toolkits' && c.systems.includes('sf2e')
    ? c.augmentations?.find(item => isQuantumMultitoolAppendage(item.name)) : undefined
  const freeMarker = (key: string) => ((tattoos ?? grafts)?.free.get(key) ?? 0) > 0 ? ' *' : undefined
  const displayed = [
    ...rows.map(row => ({ kind: 'item' as const,
      name: (eye?.index === row.index ? eye.name : undefined)
        ?? skillItems.find(item => item.index === row.index)?.name ?? equipmentDisplayName(row.item.name), row })),
    ...bracelets.map(id => ({ kind: 'bracelet' as const, name: 'Bracelet of Empathy', id })),
    ...(group === 'Other equipment' && c.systems.includes('pf2e') && activeFeatsNamed(c, 'Orc Warmask').length
      ? [{ kind: 'warmask' as const, name: adoptedAncestryText(c, 'Orc Warmask') }] : []),
    ...(group === 'Other equipment' && hasMagicWarriorMask(c)
      && !rows.some(row => row.item.name === SHADOWED_SCALE_MASK && row.item.qty > 0)
      ? [{ kind: 'magic-warrior-mask' as const, name: SHADOWED_SCALE_MASK }] : []),
    ...(group === 'Tattoos' && c.systems.includes('pf2e') && activeFeatsNamed(c, 'Tattooed Historian Dedication').length
      && !c.equipment.some(item => item.name === 'Storied Skin' && item.qty > 0)
      ? [{ kind: 'storied-skin' as const, name: 'Storied Skin' }] : []),
    ...(eye && eye.index < 0 ? [{ kind: 'eye-slash' as const, name: eye.name }] : []),
    ...(backpack && backpackIndex < 0 ? [{ kind: 'backpack' as const, name: backpack }] : []),
    ...skillItems.filter(item => visibleEquipmentGroup(item.group) === group && item.index < 0)
      .map(item => ({ kind: 'skill-item' as const, name: item.name, entry: item.entry })),
    ...(multitool ? ["Infiltrator's Toolkit (Tactical)", "Maker's Toolkit (Tactical)", 'Repair Toolkit (Tactical)']
      .map(name => ({ kind: 'multitool' as const, name })) : []),
  ].sort((a, b) => a.name.localeCompare(b.name))
  const alwaysAvailable = ['Other equipment', 'Rings', 'Grafts', 'Gadgets', 'Grenades', 'Bombs', 'Elixirs', 'Mutagens', 'Scrolls', 'Tattoos', 'Toolkits'].includes(group)
  if (!displayed.length && !alwaysAvailable) return null
  const body = displayed.length > 0 && <ul>
    {displayed.map(display => {
      if (display.kind === 'warmask') return <li key="warmask"><WarmaskGear c={c} entries={entries} save={save} /></li>
      if (display.kind === 'backpack') return <li key="automatic-backpack"><EntryDescription name={display.name}
        entry={entries.find(entry => entry.kind === 'item' && entry.name === display.name && !entry.deleted && entry.systems.includes('pf2e'))}
        buttonSuffix=" (Invested)" className="equipment-name" /></li>
      if (display.kind === 'skill-item') return <li key={display.name}><EntryDescription name={display.name}
        entry={scaledKillersBeltEntry(display.entry, c.level)}
        buttonSuffix={group === 'Tattoos' ? freeMarker(`skill:${display.name}`)
          : hasInvestedTrait(c, display.entry) ? ' (Invested)' : undefined}
        className={itemButtons ? undefined : 'equipment-name'} /><ActionIcon entry={display.entry} />
        <KillersBeltRoll name={display.name} entry={display.entry} level={c.level} /></li>
      if (display.kind === 'multitool') {
        const entry = entries.find(candidate => candidate.kind === 'item' && candidate.name === display.name
          && !candidate.deleted && candidate.systems.includes('sf2e'))
        const bonus = /\(tactical\)$/i.test(multitool?.name ?? '') ? 2 : 1
        return <li key={`multitool:${display.name}`}><EntryDescription name={display.name}
          entry={entry && bonus === 2 ? { ...entry, description: entry.description.replace(/\+1\b/g, '+2') } : entry}
          grantSource="Quantum Multitool Appendage" descriptionNote={`Transforms into one toolkit at a time with an Interact action. Item bonus: +${bonus}.`} /></li>
      }
      if (display.kind === 'storied-skin') return <li key="storied-skin"><EntryDescription name="Storied Skin"
        entry={entries.find(entry => entry.kind === 'item' && entry.name === 'Storied Skin' && !entry.deleted && entry.systems.includes('pf2e'))}
        buttonSuffix={freeMarker('storied-skin')} /></li>
      if (display.kind === 'eye-slash') return <li key="eye-slash"><EntryDescription name={display.name}
        entry={eye?.entry} buttonSuffix={freeMarker('eye-slash')} /></li>
      if (display.kind === 'magic-warrior-mask') {
        const entry = entries.find(entry => entry.kind === 'item' && entry.name === SHADOWED_SCALE_MASK
          && !entry.deleted && entry.systems.includes('pf2e'))
        return <li key="magic-warrior-mask"><EntryDescription name={SHADOWED_SCALE_MASK} entry={entry} className="equipment-name" />
          <ActionIcon entry={entry} /><NamedArmorAbilities entry={entry} /></li>
      }
      if (display.kind === 'bracelet') return <li key={`bracelet-${display.id}`}><EntryDescription name="Bracelet of Empathy"
        entry={entries.find(entry => entry.kind === 'item' && entry.name === 'Collar of Empathy')} buttonSuffix=" (Invested)" className="equipment-name" /></li>
      const { item, index, entry } = display.row
      const autoSkillItem = skillItems.find(automatic => automatic.index === index)
      const belt = isKillersBelt(item.name)
      const autoEye = eye?.index === index ? eye : undefined
      const snareKit = snareCrafting && /^Snare Kit(?: \(Specialist\))?$/.test(item.name)
      const snareKitName = snareKit && item.name === 'Snare Kit' && c.level >= 3 ? 'Snare Kit (Specialist)' : item.name
      const snareKitEntry = snareKitName !== item.name
        ? entries.find(candidate => candidate.kind === 'item' && candidate.name === snareKitName
          && !candidate.deleted && candidate.systems.includes('pf2e')) : undefined
      const displayEntry = scaledKillersBeltEntry(autoEye?.entry ?? autoSkillItem?.entry ?? snareKitEntry ?? entry, c.level)
      const preparedElixir = group === 'Elixirs' && entry && prepared
        && c.dailyCrafting?.[gradedItemBase(entry).trim().toLowerCase()] !== undefined
      const tattooKey = autoEye && tattoos?.grantedEye ? 'eye-slash'
        : item.name === 'Storied Skin' && tattoos?.grantedSkin ? 'storied-skin'
          : autoSkillItem && tattoos?.free.has(`skill:${autoSkillItem.name}`) ? `skill:${autoSkillItem.name}` : `equipment:${index}`
      const locked = item.name === 'Storied Skin' && c.systems.includes('pf2e')
        && activeFeatsNamed(c, 'Tattooed Historian Dedication').length > 0
        || item.name === "Alchemist's Toolkit" && alchemicalCrafting
        || snareKit
        || item.name === SHADOWED_SCALE_MASK && hasMagicWarriorMask(c)
        || (index === backpackIndex || !!autoSkillItem || !!autoEye) && item.qty <= 1
      return <li key={`${item.name}-${index}`}>
      <EntryDescription name={snareKitName !== item.name ? snareKitName : autoEye?.name ?? autoSkillItem?.name ?? (belt ? "Killer's Belt" : item.name)} entry={withBreachingGrenades(c, displayEntry)}
        entries={entries} character={entry && isGadget(entry) ? c : undefined} deferDetails={!!entry && isGadget(entry)}
        buttonSuffix={group === 'Tattoos' ? freeMarker(tattooKey) : freeMarker(`equipment:${index}`) ?? (autoSkillItem ? hasInvestedTrait(c, autoSkillItem.entry) ? ' (Invested)' : undefined
          : entry && isGadget(entry) ? ` (Level ${entry.level})`
          : investedEquipmentQuantity(c, item, entry) > 0 ? ' (Invested)' : undefined)}
        className={entry && isGadget(entry) ? 'spell-action-button' : itemButtons ? undefined : 'equipment-name'} />
      <ActionIcon entry={displayEntry} actions={/^(?:Arctic|Volcanic) Vigor\b/.test(item.name) && c.systems.includes('pf2e') ? 'One Action' : undefined} />{group === 'Grafts' && c.systems.includes('pf2e') && <GraftDaily c={c} save={save} name={item.name} />}{group === 'Tattoos' && c.systems.includes('pf2e') && <TattooDaily c={c} entries={entries} save={save} name={autoSkillItem?.name ?? item.name} />}
      {(group === 'Grafts' || group === 'Tattoos') && c.systems.includes('pf2e') && <EquipmentEffectDamage group={group} name={item.name} />}
      {(group === 'Mutagens' || group === 'Bombs' || preparedElixir || entry && isGadget(entry)) ? null : item.qty > 1 && <span> x{item.qty}</span>}{entry && isGadget(entry) && <BatchStepper c={c} entries={entries} save={save} entry={entry} prepared={prepared} />}<GadgetRoll entry={entry} />{(group === 'Mutagens' || preparedElixir) && entry && <BatchStepper c={c} entries={entries} save={save} entry={entry} prepared={prepared} />}{' '}
      {entry && munitionsPrepared && isMunitionsAmmunition(entry)
        && item.qty === (c.dailyCrafting?.[gadgetBaseName(entry.name).trim().toLowerCase()] ?? 0) * 4
        && <BatchStepper c={c} entries={entries} save={save} entry={entry} prepared={munitionsPrepared} />}
      <KillersBeltRoll name={item.name} entry={entry} level={c.level} />
      {entry && isSupportedMutagen(entry) && <label><input type="checkbox" aria-label={`Active ${gradedItemBase(entry)}`}
        checked={activeMutagens(c, entries).some(mutagen => mutagen.name === gradedItemBase(entry))}
        disabled={canUseTwoMutagens(c, entries) && activeMutagens(c, entries).length >= 2
          && !activeMutagens(c, entries).some(mutagen => mutagen.name === gradedItemBase(entry))}
        onChange={event => save(mutagenChange(c, entries, gradedItemBase(entry), event.target.checked))} /></label>}
      {group === 'Elixirs' && <><CheetahElixirToggle c={c} save={save} name={item.name} /><PotionRolls name={item.name} /></>}
      {entry && <EnergyMutagenActions c={c} entries={entries} save={save} name={gradedItemBase(entry)} />}
      {!locked && <button aria-label="Remove" title="Remove" onClick={() => confirmRemoval(`gear "${item.name}"`, () => {
        const nextMods = { ...c.mechanicGrenadeMods }
        delete nextMods[`equipment:${item.name}`]
        save({ ...(c.mechanicEnduringMod?.kind === 'medic' && c.mechanicEnduringMod.item === item.mechanicItemId
          ? setEnduringMod(c) : {}), equipment: index === backpackIndex || autoSkillItem || autoEye
            ? c.equipment.map((gear, i) => i === index ? { ...gear, qty: gear.qty - 1,
              ...(gear.cheekQty ? { cheekQty: gear.cheekQty - 1 } : {}) } : gear)
            : c.equipment.filter((_, i) => i !== index), mechanicGrenadeMods: nextMods,
          ...(preparedElixir && entry ? { dailyCrafting: { ...c.dailyCrafting,
            [gradedItemBase(entry).trim().toLowerCase()]: 0 } } : {}),
          ...clearItemGlitching(c, 'equipment', item.mechanicItemId),
          ...(c.mechanicEnduringMod?.kind === 'grenade' && c.mechanicEnduringMod.item === `equipment:${item.name}`
            ? { mechanicEnduringMod: undefined } : {}) })
      })}>−</button>}
      <HighTechMedic c={c} save={save} index={index} entry={entry} />
      {(group === 'Scrolls' || group === 'Spell Gems') && <OwnedScrollSpell c={c} entries={entries} save={save} index={index} entry={entry} gem={group === 'Spell Gems'} />}
      {c.systems.includes('sf2e') && group === 'Other equipment' && /^\d+(?:st|nd|rd|th)-rank spell chip$/i.test(item.name)
        && <OwnedSpellChip c={c} entries={entries} save={save} index={index} />}
      {entry?.name === 'Shadowed Scale, the Jungle Secret' && <NamedArmorAbilities entry={entry} />}
      {entry && isGrenade(entry) && c.className === 'Mechanic' && c.systems.includes('sf2e') && <>
        <GrenadeMods c={c} grenade={entry} label={item.name} itemKey={`equipment:${item.name}`} save={save} />
      </>}
      </li>
    })}
  </ul>
  return <div className="equipment-group">
    <div className="equipment-group-heading">
      {!hideHeading && <h4>{group}{tattoos && tattoos.capacity > 0 ? ` (${tattoos.used}/${tattoos.capacity} Free)` : ''}</h4>}
      {group === 'Rings' && <span aria-label="Rings used">{ringCount(c, entries)}/{ringCapacity(c)}</span>}
      {!hideAdd && !['Bombs', 'Elixirs', 'Mutagens', 'Grenades', 'Gadgets'].includes(group) && <button ref={addButton} type="button" className="icon-button" aria-label={`Add ${group}`} title={`Add ${group}`}
        aria-expanded={adding} aria-controls={searchId} onClick={() => setAdding(!adding)}>+</button>}
    </div>
    <div id={searchId} hidden={!adding}>
      {adding && <EquipmentSearch c={c} entries={entries} save={save} category={group === 'Other equipment' ? undefined : group} onClose={() => {
        setAdding(false)
        addButton.current?.focus()
      }} />}
    </div>
    {group === 'Other equipment' && <HandwrapsGear c={c} entries={entries} save={save} />}
    {group === 'Tattoos' && <ShoantiEmblemSlot c={c} entries={entries} save={save}
      free={tattoos?.free.get('shoanti-emblem') ?? 0} />}
    {group === 'Bombs' ? <BombCards c={c} entries={entries} save={save} prepared={prepared} /> : body}
  </div>
}

function EquipmentEffectDamage({ group, name }: { group: EquipmentGroupName; name: string }) {
  if (group === 'Grafts' && name === 'Tomb Jelly')
    return <DamageRoll name="Tomb Jelly" showFormula toggleResult resultOnButton omitDamageLabel
      formulaNote="On creature touch while active"
      damage={{ label: 'Damage', dice: 1, sides: 6, type: 'acid' }} />
  if (group !== 'Tattoos') return null

  if (/^Arctic Vigor(?: \(Greater\))?$/.test(name)) {
    const greater = name.endsWith('(Greater)')
    const dice = greater ? 12 : 7
    const dc = greater ? 34 : 27
    const area = `${greater ? 20 : 10}-Foot Burst`
    return <DamageRoll name="Arctic Vigor" toggleResult preserveDamage showFormula resultOnButton omitDamageLabel
      formulaNote={`DC ${dc} Fortitude ${area}`} buttonLabel={`DC ${dc} Fortitude ${area};`}
      damage={{ label: 'Damage', dice, sides: 6, type: 'cold', note: `${area}; DC ${dc} Fortitude` }} />
  }
  if (/^Volcanic Vigor(?: \(Greater\))?$/.test(name)) {
    const greater = name.endsWith('(Greater)')
    const dice = greater ? 12 : 7
    const dc = greater ? 34 : 27
    const area = greater ? '10-Foot Cylinder' : '5-Foot Cylinder'
    return <DamageRoll name="Volcanic Vigor" toggleResult preserveDamage showFormula resultOnButton omitDamageLabel
      formulaNote={`DC ${dc} Reflex ${area}`} buttonLabel={`DC ${dc} Reflex ${area};`}
      damage={{ label: 'Damage', dice, sides: 6, type: 'fire', note: `${area}; DC ${dc} Reflex` }} />
  }
  if (name === 'Nemesis Name')
    return <DamageRoll name="Nemesis Name" showFormula toggleResult resultOnButton omitDamageLabel
      formulaNote="DC 26 basic Will"
      damage={{ label: 'Damage', dice: 3, sides: 6, type: 'mental' }} />
  if (name === 'Venomed Tongue')
    return <DamageRoll name="Venomed Tongue" showFormula toggleResult resultOnButton omitDamageLabel
      formulaNote="On successful Deception"
      damage={{ label: 'Damage', dice: 2, sides: 6, type: 'persistent poison' }} />
  const aurochs = /^(?:(Lesser|Moderate|Greater) )?Aurochs' Might Tattoo$/.exec(name)
  if (aurochs) {
    const grade = aurochs[1]
    const dice = grade === 'Greater' ? 6 : grade === 'Moderate' ? 4 : 2
    const dc = grade === 'Greater' ? 38 : grade === 'Moderate' ? 30 : 24
    return <DamageRoll name="Aurochs Charge" toggleResult preserveDamage showFormula resultOnButton omitDamageLabel
      formulaNote={`DC ${dc} Fortitude`} buttonLabel={`DC ${dc} Fortitude;`}
      damage={{ label: 'Damage', dice, sides: 6, type: 'bludgeoning' }} />
  }
  const cleft = /^(?:(Lesser|Greater) )?Cleft Head Marking(?: \((Lesser|Greater)\))?$/.exec(name)
  if (cleft) return <DamageRoll name="Unexpected Strike" showFormula toggleResult resultOnButton omitDamageLabel
    damage={{ label: 'Damage', dice: (cleft[1] ?? cleft[2]) === 'Greater' ? 2 : 1, sides: 6, type: 'precision' }} />
  return null
}

function PioneerHumanOptions({ c, save }: Pick<SectionProps, 'c' | 'save'>) {
  if (!isPioneerHuman(c)) return null
  const options = terrainExpertiseOptions(c, 'pioneer')
  const terrain = options.find(terrain => terrain.toLowerCase() === c.pioneerTerrain?.trim().toLowerCase()) ?? c.pioneerTerrain ?? ''
  return <div className="col">
    <div className="row">
      <label>Environmental protection{' '}
        <select aria-label="Pioneer Human environmental protection" value={c.pioneerEnvironment ?? ''} onChange={event => {
          const value = event.target.value
          if (value === '' || value === 'Cold' || value === 'Heat') save({ pioneerEnvironment: value === '' ? undefined : value })
        }}>
          <option value="">* Choose cold or heat</option><option>Cold</option><option>Heat</option>
        </select>
      </label>
      <SearchableSelect label="Terrain Expertise" aria-label="Pioneer Human Terrain Expertise terrain" value={terrain} onChange={event => {
        if (event.target.value && !options.includes(event.target.value)) return
        save({ pioneerTerrain: event.target.value || undefined })
      }}>
        <option value="">* Choose terrain</option>
        {terrain && !options.includes(terrain) && <option disabled>{terrain}</option>}
        {options.map(terrain => <option key={terrain}>{terrain}</option>)}
      </SearchableSelect>
    </div>
  </div>
}

const filteredCatalogs = new WeakMap<ContentEntry[], Map<string, ContentEntry[]>>()
const classCatalogs = new WeakMap<ContentEntry[], Map<string, ContentEntry[]>>()

function characterCatalog(catalog: ContentEntry[], systemsKey: string) {
  let filtered = filteredCatalogs.get(catalog)
  if (!filtered) {
    filtered = new Map()
    filteredCatalogs.set(catalog, filtered)
  }
  let entries = filtered.get(systemsKey)
  if (!entries) {
    const systems = systemsKey.split(',')
    entries = withSpellVariants(catalog.filter(e => e.systems.some(s => systems.includes(s))))
    filtered.set(systemsKey, entries)
  }
  return entries
}

function classCatalog(entries: ContentEntry[], systems: Character['systems'], className: Character['className']) {
  const extras = systems.includes('pf2e') && className === 'Wizard' ? [VERSATILE_THESIS_FEAT]
    : systems.includes('sf2e') && className === 'Technomancer'
      ? [VERSATILE_FIRMWARE_FEAT, GREATER_CROSS_PLATFORM_APPLICATION_FEAT] : undefined
  if (!extras || !className) return entries
  let classes = classCatalogs.get(entries)
  if (!classes) classCatalogs.set(entries, classes = new Map())
  let catalog = classes.get(className)
  if (!catalog) {
    const missing = extras.filter(feat => !entries.some(entry => entry.id === feat.id))
    catalog = missing.length ? [...entries, ...missing] : entries
    classes.set(className, catalog)
  }
  return catalog
}

const languageEntry = (language: TechnomancerProgrammingLanguage): ContentEntry => ({
  id: `technomancer-language-${language}`, systems: ['sf2e'], kind: 'subclass', source: 'official', name: language, level: 1,
  traits: [], description: `Overclock gear: ${TECHNOMANCER_LANGUAGE_RULES[language].gear}`, data: {}, effects: [], updatedAt: 0 })

export function CharacterBuilder({ character, catalog, onClose, deityLores = NONE_LORES }: {
  character: Character; catalog: ContentEntry[]; onClose: () => void; deityLores?: string[]
}) {
  const [pending, setPending] = useState<{ c: Character; seq: number; dbUpdatedAt?: number; quiet?: boolean }>()
  const pendingRef = useRef(pending)
  const saveSeq = useRef(0)
  const latestRaw = useRef(character)
  const [migrationError, setMigrationError] = useState<{ id: string; message: string }>()
  const migrationFailure = useRef<string | undefined>(undefined)
  const showPending = !!pending && (pending.dbUpdatedAt === undefined
    || (pending.quiet ? slotsKey(character) !== slotsKey(pending.c) : character.updatedAt < pending.dbUpdatedAt))
  const shown = showPending ? pending.c : character
  latestRaw.current = shown
  useEffect(() => {
    if (pending && !showPending) {
      pendingRef.current = undefined
      setPending(undefined)
    }
  }, [pending, showPending])
  const normalized = useMemo(() => migrateVersatileRacket(normalizeAcolyte(shown)), [shown])
  const systemsKey = normalized.systems.join()
  const baseEntries = characterCatalog(catalog, systemsKey)
  const c = useMemo(() => {
    const upgraded = withUpgradedCraftedTalismans(withUpgradedGradedGear(normalized, baseEntries), baseEntries)
    const abilities = divineApexAbilities(upgraded, baseEntries)
    return abilities === upgraded.abilities ? upgraded : { ...upgraded, abilities }
  }, [normalized, baseEntries])
  const entries = useMemo(() => classCatalog(baseEntries, c.systems, c.className), [baseEntries, c.className, c.systems])
  const deityLoreKey = JSON.stringify(characterDeityLores([c], deityLores))
  const availableDeityLores = useMemo<string[]>(() => JSON.parse(deityLoreKey), [deityLoreKey])
  const applyPatch = useCallback((current: Character, patch: Partial<Character>) => {
    const next = migrateVersatileRacket(normalizeAcolyte({ ...current, ...patch, updatedAt: Math.max(Date.now(), current.updatedAt + 1) }))
    Object.assign(next, syncClassArchetypeDedication(next, entries))
    Object.assign(next, syncDivineBoonFeats(next))
    Object.assign(next, syncOrderExplorerFeats(next, entries))
    Object.assign(next, faithfulSteedChange(next, entries))
    Object.assign(next, constructCompanionChange(next))
    Object.assign(next, inventiveOffensiveChange(next, entries))
    if (next.activeStance === "Paragon's Guard" && (!equippedShield(next) || !activeFeatsNamed(next, "Paragon's Guard").length))
      next.activeStance = undefined
    if (next.activeStance === 'Thunder and Fang' && !canUseThunderAndFang(next))
      next.activeStance = undefined
    if ((!next.systems.includes('pf2e') || next.className !== 'Investigator') && next.deviseAStratagemActive) {
      next.deviseAStratagemActive = undefined
    }
    if (next.hardenFleshActive && !activeFeatsNamed(next, 'Harden Flesh').length) next.hardenFleshActive = false
    if (next.activeFeatEffects?.includes('Reckless Riding Lunge')
      && (next.mountedCompanionId !== current.mountedCompanionId
        || !next.companions?.some(companion => companion.id === next.mountedCompanionId)
        || !activeFeatsNamed(next, 'Reckless Riding Lunge').length)) {
      next.activeFeatEffects = next.activeFeatEffects.filter(effect => effect !== 'Reckless Riding Lunge')
    }
    if (next.activeFeatEffects?.includes("Giant's Lunge")
      && (!next.raging || !activeFeatsNamed(next, "Giant's Lunge").length)) {
      next.activeFeatEffects = next.activeFeatEffects.filter(effect => effect !== "Giant's Lunge")
    }
    if (next.activeFeatEffects?.includes("Dragon's Rage Wings")
      && (!next.raging || !activeFeatsNamed(next, "Dragon's Rage Wings").length)) {
      next.activeFeatEffects = next.activeFeatEffects.filter(effect => effect !== "Dragon's Rage Wings")
    }
    if (next.giantStature && (!canUseGiantStature(next, entries)
      || next.giantStature === 'Huge' && !activeFeatsNamed(next, "Titan's Stature").length)) next.giantStature = undefined
    if (!next.raging) {
      if (next.elementalExplosionUsed) next.elementalExplosionUsed = false
      if (next.scouringRageUsed) next.scouringRageUsed = false
      next.scouringRageDamage = undefined
    }
    if (!next.raging || !activeFeatsNamed(next, 'Dragon Transformation').length) next.dragonTransformation = undefined
    if (next.animalRageForm && (!next.raging || !activeFeatsNamed(next, 'Animal Rage').length || !next.barbarianAnimal))
      next.animalRageForm = false
    if (next.activeFeatEffects) next.activeFeatEffects = next.activeFeatEffects.filter(effect =>
      !['Desperate Wrath', 'Come and Get Me', "Spirits' Interference", 'Ghost Wrangler'].includes(effect)
        || !!next.raging && !!activeFeatsNamed(next, effect).length)
    if (!next.raging || !activeFeatsNamed(next, 'Animalistic Brutality').length) next.animalisticBrutality = undefined
    if (next.boosts) next.abilities = computeAbilities(next, entries)
    return next
  }, [entries])
  const save = useCallback((patch: Partial<Character>, automatic = false) => {
    const seq = ++saveSeq.current
    const base = pendingRef.current?.c ?? latestRaw.current
    // Show the edit immediately; the database write below reconciles it.
    const optimistic = applyPatch(base, patch)
    pendingRef.current = { c: optimistic, seq }
    setPending(pendingRef.current)
    return db.transaction('rw', db.characters, async () => {
      const current = await db.characters.get(c.id)
      if (!current) throw new Error('Character no longer exists')
      const next = applyPatch(current, patch)
      // No-op saves (e.g. migrations that find nothing to change) must not bump updatedAt and trigger a backup.
      const unchanged = next.picture === current.picture && characterSaveKey(next) === characterSaveKey(current)
      // Adding or removing a blank slot keeps the old stamp so it isn't re-uploaded; the next real edit backs it up.
      const quiet = !unchanged && changesOnlyBlankSlots(current, next)
      if (quiet) next.updatedAt = current.updatedAt
      if (!unchanged) await db.characters.put(next)
      if (pendingRef.current?.seq === seq) {
        pendingRef.current = { ...pendingRef.current, quiet, dbUpdatedAt: unchanged || quiet ? current.updatedAt : next.updatedAt }
        setPending(pendingRef.current)
      }
    }).catch((error: unknown) => {
      if (automatic) {
        migrationFailure.current = c.id
        setMigrationError({ id: c.id, message: error instanceof Error ? error.message : String(error) })
      }
      if (pendingRef.current?.seq === seq) {
        pendingRef.current = undefined
        setPending(undefined)
      }
      if (!automatic) throw error
    })
  }, [c.id, applyPatch])
  // House rules: keep the free Dedications (e.g. Ranger's Snarecrafter) in step with the rule, class and level
  const wanted = activeHomebrewDedications(c)
  const missing = wanted.filter((d) => !c.feats.some((f) => f.slot === d.slot) && entries.some((e) => e.kind === 'feat' && e.name === d.name))
  const stale = c.feats.filter((f) => homebrewDedication(f.slot ?? '') && !wanted.some((d) => d.slot === f.slot))
  const featSlots = plannedSlots(c, entries)
  const unslotted = unslottedFeats(c, entries, featSlots)
  const orphaned = [...unslotted, ...orphanedArchetypeFeats({ ...c, feats: c.feats.filter((f) => !unslotted.includes(f)) }, entries)]
  const missingSteed = faithfulSteedChange(c, entries)
  const missingConstruct = constructCompanionChange(c)
  const requiredDedication = syncClassArchetypeDedication(c, entries)
  useEffect(() => {
    if (migrationFailure.current === c.id) return
    if (migrateVersatileRacket(shown) !== shown) {
      void save({ feats: normalized.feats, extraSlots: normalized.extraSlots }, true)
      return
    }
    if (requiredDedication) {
      void save({}, true)
      return
    }
    if (orphaned.length) {
      const feats = c.feats.filter((f) => !orphaned.includes(f))
      const dropped = new Set(orphaned.map((f) => f.name))
      const kept = new Set(feats.map((f) => f.name))
      const removedIds = new Set(entries.filter((e) => e.kind === 'feat' && dropped.has(e.name) && !kept.has(e.name)).map((e) => e.id))
      void save({ feats, entryIds: c.entryIds.filter((id) => !removedIds.has(id)) }, true)
      return
    }
    if (!missing.length && !stale.length) {
      const migration = migrateAncestralLinguistics(c)
      const adoptedMigration = migrateAdoptedAncestryChoices(c)
      const orderFeats = syncOrderExplorerFeats(c, entries)
      if (adoptedMigration) {
        void save(adoptedMigration, true)
        return
      }
      if (missingSteed || missingConstruct || migration || orderFeats)
        void save({ ...missingSteed, ...missingConstruct, ...migration, ...orderFeats }, true)
      return
    }
    const added = missing.map((d) => ({ d, entry: entries.find((e) => e.kind === 'feat' && e.name === d.name)! }))
    void save({
      feats: [...c.feats.filter((f) => !stale.includes(f)), ...added.map(({ d, entry }) => ({ name: d.name, type: 'Dedication Feat', level: entry.level, slot: d.slot }))],
      entryIds: [...new Set([...c.entryIds, ...added.map(({ entry }) => entry.id)])],
    }, true)
  })
  const section = { c, entries, save }
  const ethnicities = useMemo(() => c.ancestry ? ethnicityOptions(entries, c.ancestry) : [], [entries, c.ancestry])
  const selectedEthnicity = ethnicityLabel(c.ethnicity ?? '', c.ancestry)
  const savedEthnicity = selectedEthnicity.trim().toLowerCase()
  const unavailableEthnicity = !!savedEthnicity && !ethnicities.some(name => name.toLowerCase() === savedEthnicity)
  const { locked: lockedLanguages, slots: languageSlots, slotSources: languageSlotSources } = languageAllowance(c, entries)
  const knownLanguages = [...new Map([...lockedLanguages, ...(migrateAncestralLinguistics(c)?.languages ?? c.languages)].map((l) => [l.toLowerCase(), l])).values()]
  const telepathy = senses(c, entries).find(sense => /\btelepathy\b/i.test(sense.value))
    ?.value.replace(/^Limited\s+/i, '')
  const languageSummary = `${knownLanguages.length}/${lockedLanguages.length + languageSlots}: ${[...knownLanguages].sort((a, b) => a.localeCompare(b)).join(', ')}${telepathy ? `; ${telepathy}` : ''}`
  const of = useMemo(() => {
    const groups = new Map<EntryKind, ContentEntry[]>()
    for (const entry of entries) {
      const group = groups.get(entry.kind)
      if (group) group.push(entry)
      else groups.set(entry.kind, [entry])
    }
    return (kind: EntryKind) => groups.get(kind) ?? NONE
  }, [entries])
  const named = (kind: EntryKind, name?: string) => (name ? of(kind).find((e) => e.name === name) : undefined)
  const deity = named('deity', c.deity)

  const ancestry = named('ancestry', c.ancestry)
  const heritage = named('heritage', c.heritage)
  const subclasses = subclassOptions(c, entries).filter(entry => entry.data.subclass_type !== 'fatal-method')
  const subclassName = selectedSubclass(c, entries)
  const subclass = subclasses.find((entry) => entry.name === subclassName)
  const subclassLabel = c.className === 'Necromancer' ? 'Grim Fascination' : c.className === 'Witch' ? 'Patron' : c.className === 'Rogue' ? 'Racket' : c.className === 'Ranger' ? "Hunter's Edge" : c.className === 'Champion' ? 'Cause' : c.className === 'Barbarian' ? 'Instinct' : c.className === 'Inventor' ? 'Innovation' : c.className === 'Mechanic' ? 'Exocortex' : c.className === 'Envoy' ? 'Leadership style' : c.className === 'Mystic' ? 'Connection' : c.className === 'Operative' ? 'Specialization' : c.className === 'Wizard' && c.systems.includes('pf2e') ? 'Wizard School' : c.className === 'Witchwarper' ? 'Paradox' : c.className === 'Soldier' ? 'Fighting style' : c.className === 'Alchemist' ? 'Research Field' : 'Subclass'
  const investigatorMethodNames = [...new Set([...subclasses.map(method => method.name), ...(subclassName ? [subclassName] : [])])]
  const investigatorMethodVariants = c.className === 'Investigator' ? investigatorMethodNames.flatMap(method => {
    const choice = subclassSkillChoice({ ...c, subclass: method }, entries)
    return choice?.options.length
      ? choice.options.map(skill => ({ value: `${method}|${skill}`, label: `${method} (${skill})` }))
      : [{ value: method, label: method }]
  }) : []
  const additionalInvestigatorMethods = c.className === 'Investigator'
    ? activeFeatsNamed(c, 'Versatile Investigator').flatMap(feat => {
      const method = subclasses.find(entry => entry.name === feat.choice)
      return method ? [method] : []
    }) : []
  const additionalEnvoyStyles = c.className === 'Envoy'
    ? activeFeatsNamed(c, 'Versatile Envoy').flatMap(feat => {
      const style = subclasses.find(entry => entry.name === feat.choice)
      return style ? [style] : []
    }) : []
  const additionalOperativeSpecializations = c.className === 'Operative' && c.systems.includes('sf2e')
    ? activeFeatsNamed(c, 'Versatile Operative').flatMap(feat => {
      const specialization = subclasses.find(entry => entry.name === feat.choice)
      return specialization ? [specialization] : []
    }) : []
  const fatalMethods = fatalMethodOptions(entries)
  const fatalMethod = selectedFatalMethod(c)
  const sanctification = deitySanctification(c, entries)
  const sanctificationOptions: ContentEntry[] = sanctification.options.map(option => ({ id: `sanctification:${option}`, systems: ['pf2e'],
    kind: 'classFeature', source: 'official', name: option, level: 1, traits: [option], data: {}, effects: [], updatedAt: 0,
    description: `You gain the ${option.toLowerCase()} trait.` }))
  const blessingDescriptions: Record<string, string> = {
    'Blessed Armament': "Select one weapon or handwraps of mighty blows. You gain that armament's critical specialization effect, and you grant it a property rune of your choice: fearsome, ghost touch, returning, shifting, or vitalizing. You can change the armament, rune, or both during daily preparations.",
    'Blessed Shield': 'In your hands, a shield gains the minor reinforcing rune, scaling with your level. If it already has the appropriate rune, or is a sturdy shield of the same level, its Hardness instead increases by 1.',
    'Blessed Swiftness': "You gain a +5-foot status bonus to Speed (or your mount does, if mounted). When an ally's movement in your aura triggers an enemy's reaction, the ally gains a +2 status bonus to all defenses against it.",
  }
  const takenBlessings = c.feats.flatMap(feat => ['Second Blessing', 'Third Blessing'].includes(feat.name) && feat.choice ? [feat.choice] : [])
  const blessingOptions: ContentEntry[] = DEVOTED_BLESSINGS.filter(name => !takenBlessings.includes(name)).map(name => ({
    id: `blessing:${name}`, systems: ['pf2e'], kind: 'classFeature', source: 'official', name, level: 3, traits: [], data: {}, effects: [],
    updatedAt: 0, description: blessingDescriptions[name] }))
  const devotionOptions: ContentEntry[] = championDevotionOptions(c, entries).map(name => entries.find(entry => entry.kind === 'spell' && entry.name === name && !entry.deleted && entry.systems.includes('pf2e'))
    ?? { id: `devotion:${name}`, systems: ['pf2e'], kind: 'spell', source: 'official', name, level: 1, traits: ['Focus'], data: {}, effects: [], updatedAt: 0, description: '' })
  const arcaneTheses = arcaneThesisOptions(entries)
  const arcaneThesis = selectedArcaneThesis(c)
  const subclassChoice = subclassSkillChoice(c, entries)
  const choiceValue = subclassChoice ? c.subclassSkillChoices?.[subclassChoice.key] ?? '' : ''
  const methodPickerValue = subclassName && subclassChoice?.options.length
    ? choiceValue ? `${subclassName}|${choiceValue}` : subclassName : subclassName ?? ''
  const background = named('background', c.background)
  const backgroundLabel = (name: string) => {
    const lore = c.backgroundLores?.[name]?.filter(Boolean).join(', ')
      || (c.backgroundTerrainLore?.[name] ? `${c.backgroundTerrainLore[name]} Lore` : '')
    return lore ? `${name} (${lore})` : name
  }
  const equipmentEntries = useMemo(() => {
    const items = new Map<string, ContentEntry>()
    const fallback = new Map<string, ContentEntry>()
    for (const entry of entries) {
      if (entry.kind === 'item' && !items.has(entry.name)) items.set(entry.name, entry)
      else if ((entry.kind === 'weapon' || entry.kind === 'armor') && !fallback.has(entry.name)) fallback.set(entry.name, entry)
    }
    return { items, fallback }
  }, [entries])
  const backpack = automaticBackpack(c, entries)
  const backpackIndex = automaticBackpackIndex(c, entries)
  const settings = getSettings()
  const skillItems = useMemo(() => settings.automaticGear ? automaticSkillItems(c, entries) : [], [c, entries, settings])
  const equipmentGroups = useMemo(() => {
    const groups: Record<EquipmentGroupName, EquipmentRow[]> = {
      Arrows: [], Bolts: [], Bombs: [], Bullets: [], Elixirs: [], Gadgets: [], Grafts: [], Grenades: [], Mutagens: [], 'Other equipment': [], Poisons: [], Scrolls: [], 'Spell Gems': [], Tattoos: [], Toolkits: [],
      Arms: [], Backpacks: [], Belt: [], Body: [], Boots: [], Bracelets: [], Chest: [], Cloaks: [], Clothing: [],
      Eyes: [], Eyewear: [], Face: [], Feet: [], Gloves: [], Hands: [], Handwraps: [], Head: [], Headband: [], Headwear: [],
      Mask: [], Neck: [], Necklaces: [], Rings: [], Shoulders: [], Throat: [], Torso: [], Wrists: [], 'Other Worn Items': [],
    }
    c.equipment.forEach((item, index) => {
      const entry = equipmentEntries.items.get(item.name) ?? equipmentEntries.fallback.get(item.name)
      const actualGroup = index === backpackIndex ? 'Backpacks' : skillItems.find(automatic => automatic.index === index)?.group
        ?? (item.name === 'Storied Skin' && c.systems.includes('pf2e')
        && activeFeatsNamed(c, 'Tattooed Historian Dedication').length ? 'Tattoos' : equipmentGroupName(entry, item.name, item.group)
        )
      groups[visibleEquipmentGroup(actualGroup)].push({ item, index, entry })
    })
    Object.values(groups).forEach(rows => rows.sort((a, b) => a.item.name.localeCompare(b.item.name)))
    return groups
  }, [c, equipmentEntries, backpackIndex, skillItems])
  const freeHeart = activeFeatsNamed(c, 'Free Heart')[0]
  const freeHeartOptions = freeHeart ? new Set(featChoiceOptions('Free Heart', c, entries, freeHeart.slot ?? '') ?? []) : undefined
  const extraBackground = freeHeartBackground(c, entries)
  const flaws = ancestryFlaws(c, entries)
  const defense = defenseSummary(c, entries)
  const temporaryHp = temporaryHpGrant(c, entries)
  const parry = parryValue(c, entries)
  const stanceParry = twinnedDefenseActive(c, entries)
  const shield = equippedShield(c)
  const shieldCantrip = knowsSpell(c, entries, 'Shield')
  const boneShield = boneShieldActive(c)
  const strayEquipment = useMemo(() => withoutStrayBatchEquipment(c, entries), [c, entries])
  const alchemyMigration = useMemo(() => migrateAlchemyItemCounts(c, entries), [c, entries])
  const elixirMigration = useMemo(() => migratePreparedElixirs({ ...c, ...alchemyMigration,
    ...(strayEquipment ? { equipment: strayEquipment } : {}) }, entries), [c, entries, alchemyMigration, strayEquipment])
  useEffect(() => {
    if (migrationFailure.current !== c.id && (strayEquipment || alchemyMigration || elixirMigration))
      void save({ ...(strayEquipment ? { equipment: strayEquipment } : {}), ...alchemyMigration, ...elixirMigration }, true)
  }, [c.id, strayEquipment, alchemyMigration, elixirMigration, migrationError, save])
  const groupQuantity = (group: EquipmentGroupName) => equipmentGroups[group].reduce((total, row) => total + Math.max(0, row.item.qty), 0)
  const allOwnedWeapons = ownedWeapons(c, entries)
  const weaponCount = allOwnedWeapons.filter(weapon => !(weapon.attachedTo && ['Bayonet', 'Reinforced Stock'].includes(weapon.name)
    && allOwnedWeapons.some(source => source.id === weapon.attachedTo && source.attachedWeapon === weapon.name))).length
  const preparationCounts = preparedByCategories(c, entries)
  const bombsPrepared = preparationCounts.Bombs
  const elixirsPrepared = preparationCounts.Elixirs
  const mutagensPrepared = preparationCounts.Mutagens
  const grenadesPrepared = preparationCounts.Grenades
  const gadgetsPrepared = preparationCounts.Gadgets
  const consumableGroupSummary = (group: 'Bombs' | 'Mutagens') => groupQuantity(group)
  const automaticQuantity = (group: EquipmentGroupName) => skillItems.filter(item => item.index < 0 && visibleEquipmentGroup(item.group) === group).length
  const eye = historianEyeSlash(c, entries)
  const emblem = selectedShoantiEmblem(c)
  const tattooCount = groupQuantity('Tattoos') + automaticQuantity('Tattoos')
    + Number(c.systems.includes('pf2e') && activeFeatsNamed(c, 'Tattooed Historian Dedication').length > 0
      && !c.equipment.some(item => item.name === 'Storied Skin' && item.qty > 0))
    + Number(!!eye && eye.index < 0)
    + Number(!!emblem && !c.equipment.some(item => item.name === emblem && item.qty > 0))
  const toolkitCount = groupQuantity('Toolkits') + automaticQuantity('Toolkits')
    + (c.systems.includes('sf2e') && c.augmentations?.some(item => isQuantumMultitoolAppendage(item.name)) ? 3 : 0)
  const grenadePreparationLimit = grenadeLimits(c, entries)?.prepared ?? 0
  const grenadeCount = groupQuantity('Grenades') + (c.grenadePreparations ?? []).slice(0, grenadePreparationLimit)
    .filter((name, index) => name && !c.grenadeUsed?.[index]).length
  const pairedEmpathyBracelets = companionEmpathyBracelets(c, entries)
  const potionCount = craftedPotionCount(c, entries)
  const elixirCount = groupQuantity('Elixirs') + craftedElixirCount(c, entries)
  const craftingSources = dailyCraftingSources(c, entries)
  const potionSource = craftingSources.find(source => source.kind === 'potion')
  const talismanSources = craftingSources.filter(source => source.kind === 'talisman')
  const talismanPreparationLimit = talismanSources.reduce((sum, source) => sum + source.count * source.quantity, 0)
  const talismansPrepared = talismanSources.reduce((sum, source) => sum + dailyPreparationCount(c, source), 0)
  const scrollSources = craftingSources.filter(source => source.ranks)
  const scrollPreparationLimit = scrollSources.reduce((sum, source) => sum + source.count * source.quantity, 0)
  const craftedCount = craftedItemCount(c) - potionCount - craftedElixirCount(c, entries)
  const preparedScrolls = (c.scrollAdeptPreparations ?? []).filter(scroll => scroll && !scroll.used).length + craftedItemCount(c, true)
  const preparedGems = Object.values(c.viperSpellGems ?? {}).filter(gem => !gem.used).length
  const scrollCount = groupQuantity('Scrolls') + preparedScrolls
  const gemCount = groupQuantity('Spell Gems') + preparedGems
  const equipmentCount = (['Other equipment', 'Rings', 'Scrolls', 'Spell Gems'] as const)
    .reduce((total, group) => total + groupQuantity(group) + automaticQuantity(group), 0)
    + preparedScrolls + preparedGems + craftedCount
    + Number(!!backpack && backpackIndex < 0) + pairedEmpathyBracelets.length
    + Number(c.systems.includes('pf2e') && activeFeatsNamed(c, 'Orc Warmask').length > 0)
    + Number(hasMagicWarriorMask(c) && !equipmentGroups['Other equipment'].some(row => row.item.name === SHADOWED_SCALE_MASK && row.item.qty > 0))
    + (hasPersonalUpgradeSlot(c) ? (c.personalUpgrades?.length ?? 0) : 0)
  const handsUsed = equippedHands(c, entries)
  const handLimit = totalHandCapacity(c)
  const bulk = carriedBulk(c, entries)
  const featGrants = featSectionGrants(c, entries, ['skill', 'general'], featSlots)
  const archetypeGrants = featSectionGrants(c, entries, ['archetype'], featSlots)
  const ancestryGrants = featSectionGrants(c, entries, ['ancestry'], featSlots)
  const ancestrySlots = featSlots.filter(slot => slot.category === 'ancestry')
  const ancestryGranted = ancestryGrants.backgroundFeats.length + ancestryGrants.automaticFeats.length + ancestryGrants.memories.length
  const ancestryFilled = ancestrySlots.filter(slot => c.feats.some(feat => feat.slot === slot.key)).length + ancestryGranted
  const classSlots = featSlots.filter(slot => (slot.displayCategory ?? slot.category) === 'class')
  const classFilled = classSlots.filter(slot => c.feats.some(feat => feat.slot === slot.key)).length

  const featSection = (category: 'general' | 'skill' | 'archetype') => {
    const title = { general: 'General Feats', skill: 'Skill Feats', archetype: 'Dedications' }[category]
    const slots = [...featSlots, ...(category === 'archetype' ? classArchetypeSlotViews(c, entries, featSlots) : [])]
      .filter((slot) => (slot.displayCategory ?? slot.category) === category)
    const filled = slots.filter((slot) => c.feats.some((f) => f.slot === slot.key) || c.skippedFeatSlots?.includes(slot.key)).length
    const granted = category === 'archetype' ? archetypeGrants.automaticFeats.length
      : [...featGrants.backgroundFeats, ...featGrants.automaticFeats]
        .filter(feat => featGrants.grantedType(feat.name) === `${category === 'skill' ? 'Skill' : 'General'} Feat`).length
        + (category === 'skill' ? featGrants.memories.length : 0)
    return (
      <DeferredDetails>
        <summary className="character-section-summary">
          <strong>{title}</strong>
          <span>{filled + granted}/{slots.length + granted}</span>
          {category === 'archetype' && sneakAttackerFeature(c) && <span className="combat-summary-toggles" onClick={event => event.stopPropagation()}>
            <label><input type="checkbox" aria-label="Sneak Attack active (summary)" checked={isFeatEffectActive(c, 'Sneak Attacker')} disabled={sneakAttackLocked(c)}
              onChange={event => save(featEffectChange(c, 'Sneak Attacker', event.target.checked))} /> Sneak Attack</label>
          </span>}
        </summary>
        <div className="character-section-content">
          {category === 'archetype' && sneakAttackerFeature(c) && <EntryDescription name="Sneak Attack" entry={sneakAttackerFeature(c)!} className="feat-name" />}
          <SearchableFeatSlots {...section} categories={[category]} title={title} bare plannedFeatSlots={featSlots} />
          {category === 'archetype' && slots.length === 0 && (
            <button type="button" onClick={() => save({ extraSlots: [...c.extraSlots, { category: 'archetype', level: Math.max(2, c.level), count: 1 }] })}>
              Add Dedication feat slot
            </button>
          )}
        </div>
      </DeferredDetails>
    )
  }

  return (
    <section className="col">
      {migrationError?.id === c.id && <p role="alert">Could not update character: {migrationError.message}{' '}
        <button type="button" onClick={() => { migrationFailure.current = undefined; setMigrationError(undefined) }}>Retry</button></p>}
      <div className="row">
        <h2>{c.name}</h2>
        <button onClick={onClose}>Close</button>
      </div>
      {!entries.some((e) => e.kind === 'class') && <p>No class data yet. Official content is still loading.</p>}

      <div className="row">
        <label>Name <input key={`${c.id}:${c.name}`} defaultValue={c.name}
          onBlur={(e) => { if (e.currentTarget.value !== c.name) void save({ name: e.currentTarget.value }) }} /></label>
          <label>Level <input key={`${c.id}:${c.level}`} aria-label="Character level" type="number" min={1} max={20}
            defaultValue={c.level} onBlur={(e) => {
              const level = Math.min(20, Math.max(1, +e.currentTarget.value || 1))
              e.currentTarget.value = String(level)
              if (level !== c.level) void save({ level })
            }} /></label>
      </div>
      <DeferredDetails>
        <summary className="character-section-summary"><strong>Ability Scores</strong></summary>
        <AbilitiesContent {...section} c={{ ...c, abilities: normalized.abilities }} />
      </DeferredDetails>
      <DeferredDetails>
        <summary className="character-section-summary">
          <strong>Ancestry</strong>
          <span>{characterAncestryLabel(c, entries) || 'Choose ancestry'}
            {ancestrySlots.length + ancestryGranted > 0 && ` (${ancestryFilled}/${ancestrySlots.length + ancestryGranted})`}</span>
        </summary>
        <DeferredContent>{() => <div className="character-section-content">
          <div className="row">
            <Pick label="Ancestry" kind="ancestry" value={c.ancestry} options={of('ancestry')} onChange={(v) => save({ ancestry: v, heritage: undefined, ethnicity: undefined, testSubjectAdaptation: undefined, stellarNomadLore: undefined })} />
            <HeritagePick {...section} />
              {ethnicities.length > 0 && <SearchableSelect label="Ethnicity" aria-label="Ethnicity" value={selectedEthnicity} onChange={(e) => save({ ethnicity: e.target.value || undefined })}>
                <option value="">Not specified</option>
                {selectedEthnicity && !ethnicities.includes(selectedEthnicity) && <option value={selectedEthnicity} disabled={unavailableEthnicity}>
                  {selectedEthnicity}{unavailableEthnicity ? ` (not available for ${c.ancestry ?? 'this ancestry'})` : ''}
                </option>}
                {ethnicities.map(name => <option key={name}>{name}</option>)}
              </SearchableSelect>}
          </div>
          {ancestry && <AncestryDetails entry={ancestry} />}
          {heritage && <AncestryDetails entry={heritage} />}
          {(c.systems.includes('sf2e') && c.ancestry === 'Ysoki' && c.heritage === 'Test-Subject Ysoki')
            && <Info label="Test-Subject Ysoki">
              <a href="https://2e.aonsrd.com/heritages/141-test-subject-ysoki" target="_blank" rel="noreferrer">Heritage rules</a>
            </Info>}
          {hasCyborgHeritage(c) && <Info label="Cyborg">
            <a href="https://2e.aonsrd.com/traits/342-cyborg" target="_blank" rel="noreferrer">Cyborg trait</a>
          </Info>}
          {(hasCyborgHeritage(c) || testSubjectAdaptation(c) === 'Cybernetic Augmentation') && !activeFeatsNamed(c, 'Biotech Os Upgrade').length && <Info label="Tech">
              <a href="https://2e.aonsrd.com/traits/179-tech" target="_blank" rel="noreferrer">Tech trait</a>
            </Info>}
          {!!activeFeatsNamed(c, 'Biotech Os Upgrade').length && <Info label="Biotech">
            <a href="https://2e.aonsrd.com/traits/216-biotech" target="_blank" rel="noreferrer">Biotech trait</a>
          </Info>}
          {!!activeFeatsNamed(c, 'Eva Module').length && <Info label="Cosmic">
            <a href="https://2e.aonsrd.com/traits/52-cosmic" target="_blank" rel="noreferrer">Cosmic trait</a>
          </Info>}
          <PioneerHumanOptions {...section} />
          {flaws.length > 0 && <small>Ancestry flaw: {flaws.map((a) => a.toUpperCase()).join(', ')}</small>}
          <SearchableFeatSlots {...section} categories={['ancestry']} bare plannedFeatSlots={featSlots}
            selectors={ancestryFeatureRows(ancestry, c, entries)} />
        </div>}</DeferredContent>
      </DeferredDetails>

      <DeferredDetails>
        <summary className="character-section-summary"><strong>Armor</strong><span>{armorHeaderLabel(c, entries)}</span></summary>
        <DeferredContent>{() => <div className="character-section-content">
          <ArmorProficiency c={c} entries={entries} />
          <ArmorList {...section} part="armor" />
        </div>}</DeferredContent>
      </DeferredDetails>

      {(c.systems.includes('sf2e') || settings.autorecognitionLens) && <DeferredDetails>
        <summary className="character-section-summary"><strong>Augmentations</strong>
          <span>{c.systems.includes('sf2e') ? <AugmentationCapacity c={c} /> : augmentationCount(c)}</span></summary>
        <div className="character-section-content">
          <Augmentations {...section} hideHeading />
        </div>
      </DeferredDetails>}

      <DeferredDetails>
        <summary className="character-section-summary">
          <strong>Background</strong>
          <span>{c.background ? backgroundLabel(c.background) : 'Choose background'}</span>
        </summary>
        <div className="character-section-content">
          <Pick label="Background" kind="background" value={c.background} options={of('background')} terrainLore={c.backgroundTerrainLore}
            backgroundLores={c.backgroundLores} deityLores={availableDeityLores} deities={of('deity')}
            onChange={(background, terrain, lore, custom) => save({ background, ...(background && terrain
              ? { backgroundTerrainLore: { ...c.backgroundTerrainLore, [background]: terrain } } : {}),
            ...(background && (lore || custom) ? { backgroundLores: { ...c.backgroundLores, [background]: [lore ?? ''] } } : {}) })} />
          {background && <BackgroundDetails entry={background} label={backgroundLabel(background.name)} />}
          {freeHeart && <Pick label="Free Heart background" kind="background" value={freeHeart.choice}
            options={of('background').filter(entry => freeHeartOptions?.has(entry.name))}
            terrainLore={c.backgroundTerrainLore} backgroundLores={c.backgroundLores} deityLores={availableDeityLores} deities={of('deity')}
            onChange={(choice, terrain, lore, custom) => save({ feats: c.feats.map(feat => feat === freeHeart ? { ...feat, choice } : feat),
              ...(choice && terrain ? { backgroundTerrainLore: { ...c.backgroundTerrainLore, [choice]: terrain } } : {}),
              ...(choice && (lore || custom) ? { backgroundLores: { ...c.backgroundLores, [choice]: [lore ?? ''] } } : {}) })} />}
          {extraBackground && <BackgroundDetails entry={extraBackground} label={`Free Heart: ${extraBackground.name}`} />}
          <Achievements {...section} />
        </div>
      </DeferredDetails>

      {c.systems.includes('pf2e') && groupQuantity('Bombs') > 0 && <DeferredDetails>
        <summary className="character-section-summary"><strong>Bombs</strong><span>{bombsPrepared ? `${bombsPrepared.used}/${bombsPrepared.limit} Prepared` : consumableGroupSummary('Bombs')}</span></summary>
        <div className="character-section-content">
          <EquipmentGroup {...section} group="Bombs" rows={equipmentGroups.Bombs} prepared={bombsPrepared} hideHeading />
        </div>
      </DeferredDetails>}

      <DeferredDetails>
        <summary className="character-section-summary">
          <strong>Class</strong>
          <span>{classLabel(c, entries) || 'Choose class'}{classSlots.length > 0 && `, ${classFilled}/${classSlots.length}`}</span>
          <RageToggle {...section} summary />
          <AimToggle {...section} summary />
          <HuntPreyToggle {...section} summary />
          <DeviseAStratagemToggle {...section} summary />
        </summary>
        <DeferredContent>{() => <div className="character-section-content">
          <div className="row">
            <ClassPick c={c} entries={entries} save={save} options={of('class')} />
          </div>
          <TechnomancerFeatures {...section} />
          <SearchableFeatSlots {...section} categories={['class']} title="Class Features & Feats" bare plannedFeatSlots={featSlots}
            selectors={[
              ...thaumaturgeBuildChoices(section),
              ...classFeatureBuildChoices(section),
              ...droneBuildChoices(section),
              ...turretBuildChoices(section),
              ...runesmithBuildChoices(section),
              ...(c.className === 'Witchwarper' && c.systems.includes('sf2e') ? [{
                key: 'witchwarper:anchor', level: 1, name: c.witchwarper?.anchor ?? 'Anchor',
                control: <WitchwarperAnchor {...section} />,
              }] : []),
              ...(characterClassSkills(c, entries).choices.length ? [{ key: 'class:skill', level: 1, name: 'Class skill',
                control: <ClassChoiceSlot {...section} label="Class skill" value={c.classSkill}
                  options={[...characterClassSkills(c, entries).choices].sort((a, b) => a.localeCompare(b))}
                  onChange={value => save({ classSkill: value || undefined })} />,
              }] : []),
              ...(subclassChoice && (c.className !== 'Investigator' || !subclassChoice.options.length || choiceValue === 'Lore') ? [{
                key: 'subclass:skill', level: 1, name: subclassChoice.label, control: <>
                  {c.className !== 'Investigator' && subclassChoice.options.length > 0
                    && <ClassChoiceSlot {...section} label={subclassChoice.label} value={choiceValue}
                      options={subclassChoice.options}
                      onChange={value => save({ subclassSkillChoices: { ...c.subclassSkillChoices, [subclassChoice.key]: value } })} />}
                  {(subclassChoice.options.length === 0 || choiceValue === 'Lore') && <label>Lore specialty{' '}
                    <input aria-label={`${subclassChoice.label} specialty`} key={`${subclassChoice.key}:${choiceValue}`}
                      defaultValue={c.subclassSkillChoices?.[subclassChoice.options.length ? `${subclassChoice.key}:lore` : subclassChoice.key]?.replace(/ Lore$/i, '') ?? ''}
                      onBlur={event => {
                        const name = event.target.value.trim().replace(/\s+Lore$/i, '')
                        const key = subclassChoice.options.length ? `${subclassChoice.key}:lore` : subclassChoice.key
                        save({ subclassSkillChoices: { ...c.subclassSkillChoices, [key]: name ? `${name} Lore` : '' } })
                      }} />
                  </label>}
                </>,
              }] : []),
              ...additionalInvestigatorMethods.flatMap(method => {
                const choice = subclassSkillChoice({ ...c, subclass: method.name }, entries)
                const value = choice ? c.subclassSkillChoices?.[choice.key] ?? '' : ''
                if (!choice || choice.options.length && value !== 'Lore') return []
                const level = Math.min(...activeFeatsNamed(c, 'Versatile Investigator')
                  .filter(feat => feat.choice?.split('|')[0] === method.name).map(featTakenLevel))
                return [{ key: `methodology:lore:${method.id}`, level, name: `${method.name} Lore specialty`,
                  control: <label>{method.name} Lore specialty{' '}
                    <input aria-label={`${method.name} methodology Lore specialty`} key={`${choice.key}:${value}`}
                      defaultValue={c.subclassSkillChoices?.[choice.options.length ? `${choice.key}:lore` : choice.key]?.replace(/ Lore$/i, '') ?? ''}
                      onBlur={event => {
                        const name = event.target.value.trim().replace(/\s+Lore$/i, '')
                        const key = choice.options.length ? `${choice.key}:lore` : choice.key
                        save({ subclassSkillChoices: { ...c.subclassSkillChoices, [key]: name ? `${name} Lore` : '' } })
                      }} />
                  </label>,
                }]
              }),
              ...(!c.boosts ? (() => {
                const choices = boostSlots(c, entries).find(slot => slot.key === 'class')?.options
                return choices ? [{ key: 'class:key-attribute', level: 1, name: 'Class key attribute',
                  control: <ClassChoiceSlot {...section} label="Class key attribute" value={c.classKeyAbility} options={choices}
                    displayName={ability => {
                      const choice = choices.find(choice => choice === ability)
                      return choice ? ABILITY_LABEL[choice] : ability
                    }}
                    onChange={value => save({ classKeyAbility: choices.find(ability => ability === value) })} />,
                }] : []
              })() : []),
              ...(c.className === 'Technomancer' && c.systems.includes('sf2e') && c.technomancerProgrammingLanguage && c.level >= 3
                ? [{ key: 'jailbreak', level: 3, name: 'Jailbreak', control: <span className="feat-name">
                  <strong>Jailbreak</strong>: {TECHNOMANCER_LANGUAGE_RULES[c.technomancerProgrammingLanguage].jailbreak}
                </span> }] : []),
              ...(c.className === 'Technomancer' && c.systems.includes('sf2e') && c.technomancerProgrammingLanguage && c.level >= 8
                ? [{ key: 'advanced-jailbreak', level: 8, name: 'Advanced Jailbreak', control: <span className="feat-name">
                  <strong>Advanced Jailbreak</strong>: {TECHNOMANCER_LANGUAGE_RULES[c.technomancerProgrammingLanguage].advancedJailbreak}
                </span> }] : []),
              ...(c.className !== 'Druid' && c.className !== 'Investigator' && subclasses.length > 0 ? [{ key: 'subclass-choice', level: 1, name: subclass ? subclassDisplayName(c, subclass) : subclassLabel, control: <SubclassSlot c={c} entries={entries}
                label={subclassLabel} disabled={!!selectedClassArchetype(c, entries)} selected={subclass}
                options={subclasses.filter(entry => c.className !== 'Inventor'
                  || !c.feats.some(feat => ['Second Innovation', 'Third Innovation'].includes(feat.name) && feat.choice === entry.name))}
                displayName={entry => subclassDisplayName(c, entry)}
                describe={entry => LEVELED_SUBCLASS_CLASSES.includes(c.className ?? '') && c.systems.includes('pf2e')
                  ? { ...entry, description: subclassBaseDescription(entry) } : entry}
                onChange={name => save({ subclass: name ?? '' })} /> }] : []),
              ...(c.systems.includes('pf2e') && (c.className === 'Cleric' || c.className === 'Champion') && sanctificationOptions.length ? [{
                key: 'sanctification', level: 1, name: sanctification.selected ?? 'Sanctification', control: <SubclassSlot c={c} entries={entries}
                  label="Sanctification" options={sanctificationOptions} disabled={!!sanctification.required
                    || c.feats.some(feat => feat.name === 'Vow of Mortal Defiance')}
                  selected={sanctificationOptions.find(entry => entry.name === sanctification.selected)}
                  onChange={name => save({ sanctification: name === 'Holy' || name === 'Unholy' ? name : undefined })} /> }] : []),
              ...(c.systems.includes('pf2e') && c.className === 'Champion' && c.level >= 3 ? [{
                key: 'blessing', level: 3, name: championBlessing(c) ?? 'Blessing of the Devoted', control: <SubclassSlot c={c} entries={entries}
                  label="Blessing of the Devoted" options={blessingOptions}
                  selected={blessingOptions.find(entry => entry.name === championBlessing(c))}
                  onChange={name => save({ blessing: DEVOTED_BLESSINGS.find(blessing => blessing === name) ?? '' })} /> }] : []),
              ...(c.systems.includes('pf2e') && c.className === 'Champion' ? [{
                key: 'devotion-spell', level: 1, name: c.devotionSpell ?? 'Devotion Spell', control: <SubclassSlot c={c} entries={entries}
                  label="Devotion Spell" options={devotionOptions}
                  selected={devotionOptions.find(entry => entry.name === c.devotionSpell)}
                  onChange={name => save({ devotionSpell: championDevotionOptions(c, entries).find(option => option === name) })} /> }] : []),
              ...(c.className === 'Technomancer' && c.systems.includes('sf2e') ? [{ key: 'programming-language', level: 1,
                name: c.technomancerProgrammingLanguage ?? 'Programming Language', control: <SubclassSlot c={c} entries={entries}
                  label="Programming Language" options={TECHNOMANCER_PROGRAMMING_LANGUAGES.map(languageEntry)}
                  selected={c.technomancerProgrammingLanguage ? languageEntry(c.technomancerProgrammingLanguage) : undefined}
                  onChange={name => save({ technomancerProgrammingLanguage: TECHNOMANCER_PROGRAMMING_LANGUAGES.find(language => language === name) })} /> }] : []),
              ...(c.className === 'Wizard' && c.systems.includes('pf2e') ? [{ key: 'arcane-thesis', level: 1,
                name: arcaneThesis ?? 'Arcane Thesis', control: <SubclassSlot c={c} entries={entries}
                  label="Arcane Thesis" options={arcaneTheses.filter(entry => entry.name === arcaneThesis
                    || !getSettings().wizardVersatileThesis || !c.feats.some(feat => feat.name === VERSATILE_THESIS_FEAT.name && feat.choice === entry.name))}
                  selected={arcaneTheses.find(entry => entry.name === arcaneThesis)}
                  onChange={name => save({ arcaneThesis: name as ArcaneThesis | undefined })} /> }] : []),
              ...((c.className === 'Druid' || c.className === 'Investigator' && (subclasses.length > 0 || !!subclassName) || c.className === 'Necromancer')
              ? [{ key: 'class-choice', level: 1, control: <>
          {c.className === 'Investigator' && (subclasses.length > 0 || !!subclassName) && <>
            {c.className === 'Investigator' ? <ClassChoiceSlot c={c} entries={entries} label="Methodology"
              value={methodPickerValue} options={investigatorMethodVariants.map(option => option.value)}
              displayName={value => investigatorMethodVariants.find(option => option.value === value)?.label ?? value}
              entryFor={value => subclasses.find(entry => entry.name === value.split('|')[0])}
              disabled={!!selectedClassArchetype(c, entries)} onChange={value => {
                const separator = value.indexOf('|')
                const method = separator < 0 ? value : value.slice(0, separator)
                const skill = separator < 0 ? undefined : value.slice(separator + 1)
                if (method && !investigatorMethodNames.includes(method)) return
                const choice = method ? subclassSkillChoice({ ...c, className: 'Investigator', subclass: method }, entries) : undefined
                if (choice?.options.length && (!skill || !choice.options.includes(skill))) return
                save({ subclass: method, ...(choice ? {
                  subclassSkillChoices: { ...c.subclassSkillChoices, [choice.key]: skill ?? '' },
                } : {}) })
              }} /> : null}
          </>}
          {c.className === 'Necromancer' && <>
            <ClassChoiceSlot c={c} entries={entries} label="Fatal Method" value={fatalMethod}
              options={fatalMethods.map(entry => entry.name)} entryFor={name => fatalMethods.find(entry => entry.name === name)}
              onChange={value => save({ fatalMethod: value ? value as FatalMethod : undefined })} />
          </>}
          {c.className === 'Druid' && (
              <ClassChoiceSlot c={c} entries={entries} label="Druidic Order" value={subclassName}
                options={Object.keys(DRUID_ORDERS).filter(o => o === subclassName || !c.feats.some(f => f.name === 'Order Explorer'
                  && (f.choice === o || o === 'Wild' && f.choice === 'Untamed')))
                  .sort((a, b) => (a === 'Wild' ? 'Untamed' : a).localeCompare(b === 'Wild' ? 'Untamed' : b))}
                displayName={name => name === 'Wild' ? 'Untamed' : name}
                entryFor={name => subclasses.find(entry => entry.name === name || name === 'Wild' && entry.name === 'Untamed')}
                onChange={value => save({ order: value })} />
          )}
            </> }] : []),
            ]}
            features={[...[
              ...rogueRackets(c, entries).filter(racket => racket !== subclassName).flatMap(racket => {
                const entry = subclasses.find(candidate => candidate.name === racket)
                return entry ? [{ entry, label: `${racket} Racket (Versatile Racket)` }] : []
              }),
              ...additionalInvestigatorMethods.map(entry => ({ entry, label: `${entry.name} Methodology (Versatile Investigator)` })),
              ...additionalEnvoyStyles.map(entry => ({ entry, label: `${entry.name} Leadership Style (Versatile Envoy)` })),
              ...alchemistFields(c, entries).filter(field => field !== subclassName).flatMap(field => {
                const entry = subclasses.find(candidate => candidate.name === field)
                const taken = activeFeatsNamed(c, 'Versatile Researcher')
                  .filter(feat => feat.choice === field).reduce((level, feat) => Math.min(level, featTakenLevel(feat)), Infinity)
                return entry && Number.isFinite(taken) ? [
                  { entry: { ...entry, description: subclassBaseDescription(entry) }, label: `${field} Research Field (Versatile Researcher)`, level: taken },
                  ...subclassFeatureRows(entry).map(row => ({
                    entry: { ...entry, description: row.description, data: { ...entry.data, ...(row.actions ? { actions: row.actions } : {}) } },
                    label: `${row.name} (${field})`, level: Math.max(taken, row.level),
                  })).filter(row => row.level <= c.level),
                ] : []
              }),
              ...c.feats.filter(feat => ['Second Innovation', 'Third Innovation'].includes(feat.name)).flatMap(feat => {
                const entry = subclasses.find(candidate => candidate.name === feat.choice)
                return entry ? [{ entry, label: `${entry.name} Innovation (${feat.name})` }] : []
              }),
              ...c.feats.filter(feat => feat.name === 'Order Explorer').flatMap(feat => {
                const order = feat.choice === 'Untamed' ? 'Wild' : feat.choice
                const entry = subclasses.find(candidate => candidate.name === order || candidate.name === feat.choice)
                return entry ? [{ entry, label: `${feat.choice} Order (Order Explorer)` }] : []
              }),
              ...(c.systems.includes('pf2e') && subclass && LEVELED_SUBCLASS_CLASSES.includes(c.className ?? '')
                ? subclassFeatureRows(subclass).filter(row => row.level <= c.level).map(row => ({
                  entry: { ...subclass, description: row.description, data: { ...subclass.data, ...(row.actions ? { actions: row.actions } : {}) } }, label: c.className === 'Ranger' && row.name === 'Masterful Hunter' ? `Masterful ${subclass.name} Edge` : `${row.name} (${subclass.name})`, level: row.level })) : []),
              ...(c.systems.includes('pf2e') && c.className === 'Gunslinger' ? activeFeatsNamed(c, 'Versatile Gunslinger').flatMap(feat => {
                const way = subclasses.find(entry => entry.name === feat.choice)
                const taken = featTakenLevel(feat)
                return way ? subclassFeatureRows(way).map(row => ({ row, way, level: Math.max(row.level, taken) })).filter(({ level }) => level <= c.level)
                  .map(({ row, way, level }) => ({ entry: { ...way, description: row.description, data: { ...way.data, ...(row.actions ? { actions: row.actions } : {}) } },
                    label: `${row.name} (${way.name})`, level })) : []
              }) : []),
              ...(c.className === 'Mystic' && c.systems.includes('sf2e') && subclass && MYSTIC_CONNECTIONS[subclass.name] ? [
                { entry: { ...subclass, description: MYSTIC_CONNECTIONS[subclass.name].harmony }, label: `${subclass.name} Harmony`, level: 1 },
                { entry: { ...subclass, description: MYSTIC_CONNECTIONS[subclass.name].perfectHarmony }, label: `${subclass.name} Perfect Harmony`, level: 19 },
              ].filter(row => row.level <= c.level) : []),
              ...(c.className === 'Operative' && c.systems.includes('sf2e') ? [{ entry: AIM, label: 'Aim', level: 1 }] : []),
              ...(c.className === 'Operative' && c.systems.includes('sf2e') ? [
                ...(subclass ? [{ entry: subclass, level: 1 }] : []),
                ...additionalOperativeSpecializations.map(entry => ({ entry, level: featTakenLevel(
                  c.feats.find(feat => feat.name === 'Versatile Operative' && feat.choice === entry.name) ?? { level: 1 } as Character['feats'][number]) })),
              ].flatMap(({ entry, level }) => {
                const exploit = OPERATIVE_EXPLOITS[entry.name]
                const enhancedLevel = Math.max(9, level)
                return exploit ? [
                  { entry: { ...entry, description: exploit.exploit }, label: `${entry.name} Exploit`, level },
                  ...(exploit.exploitAction ? [{ entry: { ...entry, description: exploit.exploitAction.description, data: { ...entry.data, actions: exploit.exploitAction.actions } },
                    label: `${exploit.exploitAction.name} (${entry.name})`, level }] : []),
                  { entry: { ...entry, description: exploit.enhanced }, label: `${entry.name} Enhanced Exploit`, level: enhancedLevel },
                  ...(exploit.enhancedAction ? [{ entry: { ...entry, description: exploit.enhancedAction.description, data: { ...entry.data, actions: exploit.enhancedAction.actions } },
                    label: `${exploit.enhancedAction.name} (${entry.name})`, level: enhancedLevel }] : []),
                ].filter(row => row.level <= c.level) : []
              }) : []),
            ].map(({ entry, label, level }: { entry: ContentEntry; label: string; level?: number }) => ({ ...entry, id: `${entry.id}:${label}`, name: label, description: /^Trained in [^.]*\.\s*$/.test(entry.description ?? '') ? '' : entry.description, level: level ?? (/\((Versatile |Second Innovation|Third Innovation|Order Explorer)/.test(label)
              ? featTakenLevel(c.feats.find(feat => (feat.name.startsWith('Versatile ') || /Innovation|Order Explorer/.test(feat.name)) && (feat.choice === entry.name || feat.choice === 'Untamed' && entry.name === 'Wild')) ?? { level: 1 } as Character['feats'][number]) : 1) })), ...(c.className ? classFeatures(entries, c) : [])]} prelude={<ClassFeatures {...section} />} />
        </div>}</DeferredContent>
      </DeferredDetails>

      {featSection('archetype')}
      <DeferredDetails>
        <summary className="character-section-summary">
          <strong>Defense</strong>
          <span>Armor Class <TotalBreakdown label="Armor Class" breakdown={armorClassBreakdown(c, entries)} />
            {fastHealing(c).map(healing => <span key={healing.source}>, Fast Healing {healing.value}
              {healing.source === 'Sanguine Mastery' && ' (conditional)'}
              <SourceNote source={healing.source} note={healing.note ?? `Grants fast healing ${healing.value}.`} /></span>)}, Hit Points {defense.hp}
            {temporaryHp && `+${temporaryHp.value}`}</span>
          <span onClick={event => { if (event.target instanceof Element && event.target.closest('button')) event.stopPropagation() }}>
            <ResistanceSummary c={c} entries={entries} />
          </span>
          {(parry > 0 || hasDermalPlating(c)) && <span className="combat-summary-toggles" onClick={(event) => event.stopPropagation()}>
            <DermalPlatingToggle c={c} save={save} context="(summary)" />
            {parry > 0 && showParryControl(c, shield) && <span><input type="checkbox" aria-label="Parry active (summary)" checked={!!c.parrying || stanceParry}
              disabled={stanceParry} onChange={(event) => { if (!stanceParry) save({ parrying: event.target.checked }) }} />{' '}
              <EntryDescription name="Parry" entry={parryTrait(c, entries, parry)} character={c} entries={entries} deferDetails /> (+{parry} AC)</span>}
          </span>}
        </summary>
        <div className="character-section-content">
          <SkillsSection {...section} part="defense" />
        </div>
      </DeferredDetails>
      <DeferredDetails>
        <summary className="character-section-summary">
          <strong>Deity</strong>
          <span>{deity ? deityLabel(deity) : c.deity || 'Optional'}</span>
        </summary>
        <div className="character-section-content">
          <Pick label="Deity" kind="deity" value={c.deity} options={of('deity')} onChange={(v) => save({ deity: v })} />
          <DeityCard deity={deity} favoredWeapon={deityFavoredWeapons(c, entries).join(' or ')} />
          {deity && <DivineIntercessions deity={deity} selected={c.divineIntercessions?.[deity.name] ?? []}
            onChange={selected => save({ divineIntercessions: { ...c.divineIntercessions, [deity.name]: selected } })}
            mutation={c.lamashtuMutation} onMutationChange={mutation => save({ lamashtuMutation: mutation })} />}
        </div>
      </DeferredDetails>

      {c.systems.includes('pf2e') && elixirCount > 0 && <DeferredDetails>
        <summary className="character-section-summary"><strong>Elixirs</strong><span>{elixirsPrepared
          ? `${elixirsPrepared.used}/${elixirsPrepared.limit} Prepared` : itemCountLabel(elixirCount)}</span></summary>
        <div className="character-section-content">
          <EquipmentGroup {...section} group="Elixirs" rows={equipmentGroups.Elixirs} prepared={elixirsPrepared} hideHeading />
          <DailyCraftedInventory {...section} category="Elixirs" hideHeading />
        </div>
      </DeferredDetails>}
      <DeferredDetails>
        <summary className="character-section-summary">
          <strong>Equipment</strong>
          <span>{itemCountLabel(equipmentCount)}, {bulk.bulk === undefined ? '?' : String(bulk.bulk).padStart(2, '0')}/{bulk.maximum} Bulk, {handsUsed}/{handLimit} Hands{c.systems.includes('pf2e') && `, ${investedItemCount(c, entries)}/${investedItemLimit(c)} Invested`}</span>
        </summary>
        <DeferredContent>{() => <div className="character-section-content">
          <BulkLimits {...section} />
          {hasPersonalUpgradeSlot(c) && <h4>Personal Upgrade</h4>}
          <PersonalUpgradeSlot {...section} />
          <EquipmentGroup {...section} group="Other equipment" rows={equipmentGroups['Other equipment']}
            backpack={backpack} backpackIndex={backpackIndex} bracelets={pairedEmpathyBracelets} skillItems={skillItems} />
          <EquipmentGroup {...section} group="Rings" rows={equipmentGroups.Rings} skillItems={skillItems} />
          <EquipmentSearch {...section} />
        </div>}</DeferredContent>
      </DeferredDetails>

      {craftedCount > talismansPrepared && <DailyCraftedInventory {...section} category="Other" sectioned />}
      {hasFormulaSection(c, entries) && <DeferredDetails>
        <FormulasSummary {...section} />
        <FormulasContent {...section} />
        <div className="character-section-content"><ScrollAdept {...section} /><ViperSpellGems {...section} />
          <DailyCraftingPreparations {...section} excludeDirect />
          {grenadeCount === 0 && <GrenadeSpecialist {...section} />}
        </div>
      </DeferredDetails>}
      {groupQuantity('Gadgets') > 0 && <DeferredDetails>
        <summary className="character-section-summary"><strong>Gadgets</strong><span>{gadgetsPrepared ? `${gadgetsPrepared.used}/${gadgetsPrepared.limit} Prepared` : groupQuantity('Gadgets')}</span></summary>
        <div className="character-section-content">
          <EquipmentGroup {...section} group="Gadgets" rows={equipmentGroups.Gadgets} prepared={gadgetsPrepared} hideHeading />
        </div>
      </DeferredDetails>}
      {featSection('general')}
      {c.systems.includes('pf2e') && <DeferredDetails>
        <summary className="character-section-summary"><strong>Grafts</strong><span>{groupQuantity('Grafts')}{(() => {
          const grafts = graftInvestmentDetails(c, entries)
          return grafts.capacity > 0 ? <>, <span>{grafts.used}/{grafts.capacity} Free</span></> : null
        })()}</span></summary>
        <div className="character-section-content">
          <EquipmentGroup {...section} group="Grafts" rows={equipmentGroups.Grafts} hideHeading />
        </div>
      </DeferredDetails>}
      {grenadeCount > 0 && <DeferredDetails>
        <summary className="character-section-summary"><strong>Grenades</strong><span>{grenadePreparationLimit > 0 ? `${Math.max(grenadesPrepared?.used ?? 0, (c.grenadePreparations ?? []).slice(0, grenadePreparationLimit).filter(Boolean).length)}/${grenadePreparationLimit} Prepared` : grenadeCount}</span></summary>
        <div className="character-section-content">
          <GrenadeSpecialist {...section} />
          <EquipmentGroup {...section} group="Grenades" rows={equipmentGroups.Grenades} hideHeading />
        </div>
      </DeferredDetails>}
      <DeferredDetails>
        <summary className="character-section-summary">
          <strong>Languages</strong>
          <span>{languageSummary}{languageSlotSources.length > 0 && <span onClick={event => event.stopPropagation()}>
            <SourceNote source="Language slots" note={languageSlotSources.map(item => `${item.value > 0 ? '+' : ''}${item.value} ${item.source}`).join('; ')} />
          </span>}</span>
        </summary>
        <div className="character-section-content">
          <LanguagesSection {...section} />
        </div>
      </DeferredDetails>
      <DeferredDetails>
        <MinionsSummary {...section} />
        <MinionsContent {...section} />
      </DeferredDetails>
      {c.systems.includes('pf2e') && groupQuantity('Mutagens') > 0 && <DeferredDetails>
        <summary className="character-section-summary"><strong>Mutagens</strong><span>{mutagensPrepared ? `${mutagensPrepared.used}/${mutagensPrepared.limit} Prepared` : consumableGroupSummary('Mutagens')}</span></summary>
        <div className="character-section-content">
          <EquipmentGroup {...section} group="Mutagens" rows={equipmentGroups.Mutagens} prepared={mutagensPrepared} hideHeading />
        </div>
      </DeferredDetails>}
      <DeferredDetails>
        <summary className="character-section-summary"><strong>Picture</strong><span>{c.picture ? 'Added' : 'None'}</span></summary>
        <DeferredContent>{() => <CharacterPictures picture={c.picture}
          save={picture => save({ picture })} />}</DeferredContent>
      </DeferredDetails>
      {potionCount > 0 && <DeferredDetails>
        <summary className="character-section-summary"><strong>Potions</strong><span>{potionSource
          ? `${dailyPreparationCount(c, potionSource)}/${potionSource.count * potionSource.quantity} Prepared`
          : itemCountLabel(potionCount)}</span></summary>
        <DeferredContent>{() => <div className="character-section-content">
          <DailyCraftedInventory {...section} category="Potions" hideHeading />
        </div>}</DeferredContent>
      </DeferredDetails>}
      {(scrollCount > 0 || scrollPreparationLimit > 0) && <DeferredDetails>
        <summary className="character-section-summary"><strong>Scrolls</strong><span>{scrollPreparationLimit > 0
          ? `${scrollSources.reduce((sum, source) => sum + dailyPreparationCount(c, source), 0)}/${scrollPreparationLimit} Prepared`
          : itemCountLabel(scrollCount)}</span></summary>
        <div className="character-section-content">
          <EquipmentGroup {...section} group="Scrolls" rows={equipmentGroups.Scrolls} hideHeading hideAdd={scrollSources.length > 0} />
          <ScrollAdept {...section} inventory />
          <DailyCraftedInventory {...section} scrolls />
          {scrollSources.map(source => <DailyCraftingAdd {...section} key={source.id} source={source} />)}
        </div>
      </DeferredDetails>}
      <DeferredDetails>
        <SensesAndSpeedSummary {...section} />
        <div className="character-section-content">
          <SensesAndSpeed {...section} />
        </div>
      </DeferredDetails>
      <DeferredDetails>
        <ShieldSummary {...section} />
        <DeferredContent>{() => <div className="character-section-content">
          {boneShield ? <label><input type="checkbox" aria-label="Raise Bone Shield (shield)"
            checked={!!c.boneShieldRaised} onChange={event => save({ boneShieldRaised: event.target.checked })} /> Raise Bone Shield (+2 AC)</label>
          : shieldCantrip && <span><input type="checkbox" aria-label="Raise Shield Cantrip (shield)"
            checked={isSpellActive(c, entries, 'Shield')}
            onChange={event => save(spellActiveChange(c, 'Shield', event.target.checked))} />{' '}
            <ShieldCantripDescription c={c} entries={entries} /></span>}
          <ArmorList {...section} part="shield" hideSummaryShieldHeader />
        </div>}</DeferredContent>
      </DeferredDetails>
      {featSection('skill')}
      <DeferredDetails>
        <SkillsSummary {...section} />
        <div className="character-section-content">
          <SkillsSection {...section} deityLores={availableDeityLores} />
        </div>
      </DeferredDetails>
      {hasBuiltSnares(section) && <DeferredDetails>
        <SnaresSummary {...section} />
        <SnaresContent {...section} />
      </DeferredDetails>}
      {gemCount > 0 && <DeferredDetails>
        <summary className="character-section-summary"><strong>Spell Gems</strong><span>{itemCountLabel(gemCount)}</span></summary>
        <div className="character-section-content">
          <EquipmentGroup {...section} group="Spell Gems" rows={equipmentGroups['Spell Gems']} hideHeading />
          <ViperSpellGems {...section} inventory />
        </div>
      </DeferredDetails>}
      <SpellsPanel {...section} />
      <DeferredDetails>
        <StatusesSummary {...section} />
        <StableStatusesContent {...section} settings={getSettings()} featSlots={featSlots} />
      </DeferredDetails>
      {talismanPreparationLimit > 0 && <DeferredDetails>
        <summary className="character-section-summary"><strong>Talismans</strong>
          <span>{talismansPrepared}/{talismanPreparationLimit} Prepared</span>
        </summary>
        <div className="character-section-content">
          <DailyCraftedInventory {...section} category="Talismans" hideHeading />
          {talismanSources.map(source => <DailyCraftingAdd {...section} key={source.id} source={source} />)}
        </div>
      </DeferredDetails>}
      {tattooCount > 0 && <DeferredDetails>
        <summary className="character-section-summary"><strong>Tattoos</strong>
          <span>{tattooCount}{(() => {
            const tattoos = tattooInvestmentDetails(c, entries)
            return tattoos.capacity > 0 ? <>, <span>{tattoos.used}/{tattoos.capacity} Free</span></> : null
          })()}</span>
        </summary>
        <div className="character-section-content">
          <EquipmentGroup {...section} group="Tattoos" rows={equipmentGroups.Tattoos} skillItems={skillItems} hideHeading />
        </div>
      </DeferredDetails>}
      {toolkitCount > 0 && <DeferredDetails>
        <summary className="character-section-summary"><strong>Toolkits</strong><span>{toolkitCount}</span></summary>
        <div className="character-section-content">
          <EquipmentGroup {...section} group="Toolkits" rows={equipmentGroups.Toolkits} skillItems={skillItems} hideHeading />
        </div>
      </DeferredDetails>}
      <DeferredDetails>
        <summary className="character-section-summary"><strong>Weapons</strong>
          <span>{weaponCount} Weapons, {handsUsed}/{handLimit} Hands</span>
        </summary>
        <DeferredContent>{() => <div className="character-section-content">
          <SkillsSection {...section} part="offense" editableWeapons />
        </div>}</DeferredContent>
      </DeferredDetails>
    </section>
  )
}

function subclassDisplayName(c: Character, entry: ContentEntry) {
  return c.className === 'Ranger' ? `${entry.name} Edge`
    : c.className === 'Barbarian' && c.systems.includes('pf2e') && !/\bInstinct$/i.test(entry.name) ? `${entry.name} Instinct` : entry.name
}

function GadgetRoll({ entry }: { entry?: ContentEntry }) {
  if (!entry || !isGadget(entry)) return null
  const match = /\b(?:dealing|deals) (\d+)d(\d+) ([a-z]+) damage/i.exec(entry.description)
  return match ? <DamageRoll name={entry.name} actions={String(entry.data.actions ?? '') || undefined}
    damage={{ label: 'Damage', dice: Number(match[1]), sides: Number(match[2]), type: match[3].toLowerCase() }}
    toggleResult showFormula preserveDamage resultOnButton omitDamageLabel /> : null
}

function KillersBeltRoll({ name, entry, level }: { name: string; entry?: ContentEntry; level: number }) {
  return isKillersBelt(name) && entry ? <DamageRoll name="Bleeding Rubies" actions="Single Action"
    damage={{ label: 'Persistent bleed', dice: killersBeltGrade(level), sides: 6, type: 'persistent bleed' }} /> : null
}
