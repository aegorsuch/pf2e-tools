import { Fragment, useEffect, useId, useMemo, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { confirmRemoval } from './confirmRemoval'
import { EntryDescription } from './EntryDescription'
import { ActionIcon } from './ActionIcon'
import { RUNESMITH_RUNES } from './runesmithRunes'
import { DamageRoll, MultipleDamageRoll, rollSpellDamage, rollTreehealerHealing } from './SpellDamage'
import { PickerDialog } from './PickerDialog'
import { SpellTraitFilter } from './SpellTraitFilter'
import { GearSystemFilter } from './GearSystemFilter'
import { dedicationKeyAbilities, KEY_ABILITY_OPTIONS, matchesKeyAbilities } from './keyAbilityFilter'
import { ClassChoiceSlot } from './ClassChoiceSlot'
import { wanderingHeartHeritages } from './heritages'
import { DeferredContent, DeferredDetails } from './DeferredDetails'
import { sortPickerOptions } from './PickerSort'
import { CLASS_FEAT_GRANTS, MONK_PATHS, MASTERMIND_SKILLS, abilityMod, activeFeatsNamed, ancestryFeatTraits, archetypesOf, automaticFeatGrants, byName, canUseGiantStature, cannyAcumenOptions, clanLoreLabel, conditionValue, eligibleFeats, enhancedSensesChoice, featByName, featChoiceOptions, classDifficultyClass, spellDifficultyClass, featSkillChoiceLabel, featEffectChange, featSelectionPrerequisiteChecker, featSelectionLevel, featTakenLevel, featType, giantStatureChange, giantStatureSize, homebrewDedication, investigatorSkillfulLessonSkills, skillMasterySkills, isFeatEffectActive, isGrantedSlot, knownSpellNames, matchesSkill, ownedWeapons, plannedSlots, ranksAt, selectedClassArchetype, selectedFavoredTerrain, selectedFeatEntry, statDefs, subclassOptions, subclassSkillChoice, temporarySkillTrainings, weaponAttack, weaponHeld, type PlannedSlot, type SectionProps } from './builder'
import { AutomaticFeatChoice, CarryTheirMemoriesChoice, FeatChoice, StarfinderFieldAgentLoreChoice } from './FeatChoice'
import { isFixedAncestralWeaponFamiliarity } from './weaponFamiliarity'
import { featPrerequisiteSources, featPrerequisiteSuggestions, featSynergySuggestions } from './featPrerequisites'
import { actionOptionLabel } from './actionCost'
import { corpsefolkAttackChoice } from './corpsefolk'
import { adoptedAncestryText, compareFeatSelections, featDisplayName } from './featChoices'
import { featAccess, featRarity, type FeatAccessCheck } from './featAccess'
import { DOMAIN_FEATS, QI_SPELL_FEATS, arcaneTattooSchools, automaticFeatChoiceKey, domainSpellDescription, featSpellOptions, fixedAncestralCantrip, isInnateSpellChoice, widespreadFascinationOptions } from './featSpells'
import type { Character, ContentEntry, FeatSlotCategory, GameSystem } from './types'
import type { PrerequisiteCheck } from './featPrerequisites'
import { getSettings, updateSettings, useSettings } from './settings'
import { requestDeferredPrerequisite } from './deferredPrerequisites'
import { TORAG_BOON_FEAT_SLOT } from './divineIntercessions'
import { hellknightTrainingBenefit, ORDER_TRAINING_FEATS } from './hellknight'
import { ALTERATION_ARRAY_TRAITS, ENHANCED_ARRAY_TRAITS, ENHANCED_ARRAY_SINGLE_TRAITS, alterationArrayTraits } from './builder'
import { isReplacedNomadAssurance } from './builder'
import { FLESHWARP_LIVING_WEAPONS } from './supplemental'
import { PoisonWeaponCheckbox } from './GearSection'

function AlterationArrayControls({ c, save }: Pick<SectionProps, 'c' | 'save'>) {
  const config = c.alterationArray ?? {}
  const selected = config.traits ?? []
  const enhanced = activeFeatsNamed(c, 'Enhanced Nanite Armaments').length > 0
  const regular: readonly string[] = enhanced ? [...ALTERATION_ARRAY_TRAITS, ...ENHANCED_ARRAY_TRAITS] : ALTERATION_ARRAY_TRAITS
  const single = enhanced && (ENHANCED_ARRAY_SINGLE_TRAITS as readonly string[]).includes(selected[0] ?? '')
  return <span className="feat-choice">
    <select aria-label="Alteration Array damage type" value={config.damageType ?? 'Bludgeoning'} onChange={event => {
      const damageType = (['Bludgeoning', 'Piercing', 'Slashing'] as const).find(type => type === event.target.value)
      save({ alterationArray: { ...config, damageType, active: false } })
    }}>{['Bludgeoning', 'Piercing', 'Slashing'].map(type => <option key={type}>{type}</option>)}</select>
    {[0, 1].filter(index => index === 0 || !single).map(index => <select key={index}
      aria-label={`Alteration Array trait ${index + 1}`} value={selected[index] ?? ''} onChange={event => {
        const value = event.target.value
        const traits = index === 0 && (ENHANCED_ARRAY_SINGLE_TRAITS as readonly string[]).includes(value)
          ? [value] : index === 0 ? [value, selected[1] === value ? '' : selected[1] ?? ''] : [selected[0] ?? '', value]
        save({ alterationArray: { ...config, traits, active: false } })
      }}>
      <option value="">Choose trait</option>
      {[...regular, ...(index === 0 && enhanced ? ENHANCED_ARRAY_SINGLE_TRAITS : [])]
        .filter(trait => trait === selected[index] || trait !== selected[1 - index])
        .map(trait => <option key={trait}>{trait}</option>)}
    </select>)}
    <button type="button" className="spell-action-button" aria-label="Alteration Array active"
      title="Alteration Array lasts 1 minute" disabled={!config.active && !alterationArrayTraits(c).length}
      onClick={() => save({ alterationArray: { ...config, active: !config.active } })}>
      {config.active ? 'End' : <ActionIcon actions="Single Action" showOther />}
    </button>
  </span>
}

interface FeatSlotsProps extends SectionProps {
  categories?: FeatSlotCategory[]
  title?: string
  bare?: boolean
  // Per-slot search text, held by the parent so this stays a pure render
  search?: Record<string, string>
  onSearch?: (key: string, text: string) => void
  pickerEligibility?: (slot: PlannedSlot, system?: GameSystem) => ContentEntry[]
  pickerVariantCache?: Map<string, FeatOption[]>
  closedRowCache?: Map<string, ReactNode>
  plannedFeatSlots?: PlannedSlot[]
  features?: ContentEntry[]
  prelude?: ReactNode
  selectors?: { key: string; level: number; name?: string; control: ReactNode }[]
}

const standardFeatKeysCache = new WeakMap<Character, { settings: ReturnType<typeof getSettings>; keys: Set<string> }>()
function standardFeatKeys(c: Character) {
  let cached = standardFeatKeysCache.get(c)
  const settings = getSettings()
  if (!cached || cached.settings !== settings) {
    cached = { settings, keys: new Set(plannedSlots({ ...c, extraSlots: [] }).map(slot => slot.key)) }
    standardFeatKeysCache.set(c, cached)
  }
  return cached.keys
}

export function WhirlingThrowRoll({ c }: Pick<SectionProps, 'c'>) {
  const strength = abilityMod(c.abilities.str)
  const maximum = Math.max(0, 10 + 5 * strength)
  const [distance, setDistance] = useState(maximum)
  const [obstacle, setObstacle] = useState(false)
  const thrown = Math.min(distance, maximum)
  const damageDistance = obstacle && thrown >= 10 ? maximum : thrown
  return <span>
    <label>Distance{' '}<select aria-label="Whirling Throw distance" value={thrown}
      onChange={event => {
        const next = Number(event.target.value)
        setDistance(next)
        if (next < 10) setObstacle(false)
      }}>
      {Array.from({ length: Math.floor(maximum / 5) + 1 }, (_, index) => index * 5).map(feet =>
        <option key={feet} value={feet}>{feet} feet</option>)}
    </select></label>
    <label><input type="checkbox" aria-label="Whirling Throw solid obstacle" checked={obstacle && thrown >= 10}
      disabled={thrown < 10} onChange={event => setObstacle(event.target.checked)} /> Solid obstacle</label>
    <DamageRoll name="Whirling Throw" actions="Single Action" toggleResult
      damage={{ label: 'Damage', dice: Math.floor(damageDistance / 10), sides: 6, bonus: strength, type: 'bludgeoning' }} />
  </span>
}

function ConstellationVortexRoll({ c, entries }: Pick<SectionProps, 'c' | 'entries'>) {
  const [weapons, setWeapons] = useState(1)
  const [result, setResult] = useState<{ damage: number; type: string; fire?: number; shatter: number }>()
  const solarWeapon = ownedWeapons(c, entries).find(weapon => weapon.id === 'sf2e:solarian:solar-weapon')
  const damage = solarWeapon && /^(\d+)d(\d+)(?:[+-]\d+)?\s+(\w+)/i.exec(weaponAttack(c, entries, solarWeapon).damage)
  const roll = (count: number) => {
    if (!damage) return
    const scaling = Math.floor((c.level - 6) / 3)
    const photon = c.solarianAttunement === 'Photon'
    const bonus = (count - 1) * (1 + 2 * scaling) + (photon ? 0 : count * (2 + scaling))
    setResult({ damage: rollSpellDamage({ label: 'Vortex damage', dice: Number(damage[1]), sides: Number(damage[2]),
      type: damage[3], bonus }), type: damage[3], ...(photon ? { fire: count * (1 + scaling) } : {}),
      shatter: c.level + count })
  }
  return <span>
    <button type="button" className="spell-action-button" disabled={!damage && !result}
      aria-label={result ? 'Hide Constellation Vortex results' : 'Roll Constellation Vortex: Damage'}
      onClick={() => { if (result) setResult(undefined); else roll(weapons) }}><ActionIcon actions="Single Action" /></button>
    {result && <>
      <label>Weapons{' '}<select aria-label="Constellation Vortex weapons" value={weapons} onChange={event => {
        const count = Number(event.target.value)
        if (count >= 1 && count <= 3 && Number.isInteger(count)) { setWeapons(count); roll(count) }
      }}>{[1, 2, 3].map(count => <option key={count} value={count}>{count}</option>)}</select></label>
      <output aria-live="polite" aria-label="Constellation Vortex: Damage results">
        {' '}Vortex damage: {result.damage} {result.type}{result.fire !== undefined && ` + ${result.fire} fire`};
        {' '}Shatter damage: {result.shatter} {result.type}
      </output>
    </>}
  </span>
}

function TreehealerRoll() {
  const [result, setResult] = useState<{ target: number; self: number }>()
  return <span>
    <button type="button" className="spell-action-button"
      aria-label={result ? 'Hide Treehealer healing' : 'Roll Treehealer: Healing'} aria-expanded={!!result}
      title={result ? 'Hide healing result' : '10 minutes; Healing: 7d8+56 HP; you regain half the amount'}
      onClick={() => setResult(current => current ? undefined : rollTreehealerHealing())}>
      {result ? result.target : '7d8+56'}
    </button>
  </span>
}

function BattlePrayerRoll({ c, entries }: Pick<SectionProps, 'c' | 'entries'>) {
  const [result, setResult] = useState<{ check: number; success: number; critical: number }>()
  const rank = Math.max(ranksAt(c, entries).Religion ?? 0,
    ...temporarySkillTrainings(c, entries).filter(training => training.skill === 'Religion').map(training => training.rank))
  const dice = rank >= 4 ? 3 : 1
  return <span>
    <button type="button" className="spell-action-button" aria-label={result ? 'Hide Battle Prayer result' : 'Roll Battle Prayer'}
      onClick={() => {
        if (result) { setResult(undefined); return }
        const check = rollSpellDamage({ label: 'Religion', dice: 1, sides: 20, type: '' })
        const success = rollSpellDamage({ label: 'Damage', dice, sides: 6, type: '' })
        const critical = success + rollSpellDamage({ label: 'Damage', dice, sides: 6, type: '' })
        setResult({ check, success, critical })
      }}><ActionIcon actions="Single Action" /> {result ? 'Hide damage' : 'Roll damage'}</button>
    {result && <output aria-live="polite" aria-label="Battle Prayer result">
      {' '}Religion d20: {result.check} (add Religion modifier; compare with Will DC); success: {result.success} alignment damage;
      {' '}critical success: {result.critical} alignment damage
    </output>}
  </span>
}

const PAGE = 100
const INITIAL_PICKER_PAGE = 40

const classNamesCache = new WeakMap<ContentEntry[], Set<string>>()
function classNamesFor(entries: ContentEntry[]) {
  let names = classNamesCache.get(entries)
  if (!names) {
    names = new Set(entries.filter(entry => entry.kind === 'class').map(entry => entry.name))
    classNamesCache.set(entries, names)
  }
  return names
}

const selectedCheckCaches = new WeakMap<ContentEntry[], { context: string; checks: Map<string, PrerequisiteCheck> }>()
function selectedChecks(c: Character, entries: ContentEntry[]) {
  // Empty-slot layout and save timestamps do not affect a selected feat's prerequisites.
  const context = JSON.stringify([{ ...c, extraSlots: undefined, dismissedFeatSlots: undefined, updatedAt: undefined }, getSettings()])
  let cache = selectedCheckCaches.get(entries)
  if (!cache || cache.context !== context) {
    cache = { context, checks: new Map() }
    selectedCheckCaches.set(entries, cache)
  }
  return cache.checks
}

let prerequisiteObserver: IntersectionObserver | undefined
const prerequisiteTargets = new Map<Element, () => void>()
function observePrerequisite(target: Element, ready: () => void) {
  prerequisiteObserver ??= new IntersectionObserver(changes => {
    for (const change of changes) if (change.isIntersecting) prerequisiteTargets.get(change.target)?.()
  }, { rootMargin: '300px' })
  prerequisiteTargets.set(target, ready)
  prerequisiteObserver.observe(target)
  return () => {
    prerequisiteTargets.delete(target)
    prerequisiteObserver?.unobserve(target)
    if (!prerequisiteTargets.size) {
      prerequisiteObserver?.disconnect()
      prerequisiteObserver = undefined
    }
  }
}

export function SelectedFeatDescription({ character, entries, slot, checkEntry, checks, deferCheck, prerequisites, ...props }:
  ComponentProps<typeof EntryDescription> & {
    character: Character; entries: ContentEntry[]; slot: PlannedSlot; checkEntry?: ContentEntry
    checks: Map<string, PrerequisiteCheck>; deferCheck: boolean
  }) {
  const [, refresh] = useState(0)
  const button = useRef<HTMLButtonElement>(null)
  const key = checkEntry && JSON.stringify([slot, checkEntry])
  let result = prerequisites ?? (key ? checks.get(key) : undefined)
  if (!result && checkEntry && key && !deferCheck) {
    result = featSelectionPrerequisiteChecker(character, entries, slot)(checkEntry)
    checks.set(key, result)
  }
  useEffect(() => {
    if (!deferCheck || !checkEntry || !key || prerequisites || checks.has(key)) return
    let cancelScheduled = () => {}
    let cancelCheck = () => {}
    const check = () => {
      const finish = (result: PrerequisiteCheck) => {
        if (!checks.has(key)) checks.set(key, result)
        refresh(value => value + 1)
      }
      const fallback = () => finish(featSelectionPrerequisiteChecker(character, entries, slot)(checkEntry))
      if (checks.has(key)) { refresh(value => value + 1); return }
      const cancel = requestDeferredPrerequisite(character, entries, slot, checkEntry, finish, fallback)
      if (cancel) cancelCheck = cancel
      else fallback()
    }
    let stopObserving = () => {}
    const schedule = () => {
      stopObserving()
      if (typeof window.requestIdleCallback === 'function') {
        const idle = window.requestIdleCallback(check)
        cancelScheduled = () => window.cancelIdleCallback(idle)
      } else {
        const timer = setTimeout(check, 0)
        cancelScheduled = () => clearTimeout(timer)
      }
    }
    if (typeof IntersectionObserver !== 'undefined' && button.current)
      stopObserving = observePrerequisite(button.current, schedule)
    else schedule()
    return () => { stopObserving(); cancelScheduled(); cancelCheck() }
  }, [character, entries, slot, checkEntry, checks, deferCheck, key, prerequisites])
  const pending = deferCheck && !!checkEntry && !result
  return <EntryDescription {...props} buttonRef={button} character={character} entries={entries} prerequisites={result}
    buttonSuffix={pending ? ' …' : props.buttonSuffix} />
}

const LABEL: Record<FeatSlotCategory, string> = {
  class: 'Class', ancestry: 'Ancestry', skill: 'Skill', general: 'General', archetype: 'Dedication', bonus: 'Bonus',
}

type FeatOption = { entry: ContentEntry; choice?: string; mastermindSkill?: string; methodologySkill?: string; gunslingerSkill?: string; value: string; label: string; disabled?: boolean; prerequisites: PrerequisiteCheck; access?: FeatAccessCheck }

function FeatVariantGroup({ summary, autoOpen, count, renderOptions }: {
  summary: ReactNode; autoOpen: boolean; count: number; renderOptions: (limit: number) => ReactNode
}) {
  const [expanded, setExpanded] = useState(autoOpen)
  const [limit, setLimit] = useState(PAGE)
  return <details className="feat-variant-group" open={autoOpen} onToggle={event => {
    if (event.target === event.currentTarget) setExpanded(event.currentTarget.open)
  }}>
    <summary>{summary}</summary>
    {(expanded || autoOpen) && <ul className="feat-variant-list">
      {renderOptions(limit)}
      {count > limit && <li><button type="button" onClick={() => setLimit(previous => previous + PAGE)}>
        Show more ({count - limit} left, or use search)
      </button></li>}
    </ul>}
  </details>
}

const FEAT_ACTION_CONTROLS = new Set(["Giant's Lunge", 'Desperate Wrath', 'Come and Get Me', "Giant's Stature", "Infused with Belkzen's Might", 'Heroic Defiance', 'Torch Goblin', 'Mutate Weapon', 'Augment Senses', 'Gaping Flesh'])
const FEAT_ACTION_TITLES: Record<string, string> = {
  "Giant's Lunge": 'Melee reach becomes at least 10 feet until Rage ends.',
  'Desperate Wrath': 'Activate when your turn starts at half HP or less; ends above half HP or when Rage ends.',
  'Come and Get Me': 'While active, you are off-guard and attacks against you gain +2 circumstance damage.',
  "Infused with Belkzen's Might": 'Expend one use of Living History; lasts until the end of your next turn.',
  'Heroic Defiance': 'Activate when you gain doomed; lasts 1 minute. Once per 10 minutes.',
  'Torch Goblin': 'Active while taking persistent fire damage. Roll the recovery flat check each round.',
  'Augment Senses': 'Ends at the start of your next turn.',
}
const MUTANTEST_NOTES: Record<string, string> = {
  Bioelectricity: 'Gain a 1d4 electricity bioshock unarmed attack in the shock group with finesse and nonlethal.',
  Chromatophores: 'Gain Stealth training (or another skill if already trained in Stealth) and Terrain Stalker for bright artificial light.',
  'Extra Limbs': 'Gain a second pair of arms and access to All Hands on Deck and Double Draw.',
  Flight: 'Gain a 20-foot fly Speed.',
  Gills: 'Gain a 25-foot swim Speed and breathe underwater for up to 1 minute.',
  'Limited Telepathy': 'Communicate mentally within 15 feet with creatures that share a language; this cannot read thoughts.',
  'Mutant Magic': 'Gain caustic blast as a primal innate cantrip without the manipulate trait.',
  Suckers: 'Gain a 20-foot climb Speed.',
}

function FeatActionControls({ c, entries, save, entry }: SectionProps & { entry?: ContentEntry }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const name = entry?.name
  if (!entry || !name || !FEAT_ACTION_CONTROLS.has(name) || !activeFeatsNamed(c, name).length) return null
  const actions = typeof entry.data.actions === 'string' ? entry.data.actions : ''
  const giantStature = name === "Giant's Stature"
  const canGrow = giantStature && canUseGiantStature(c, entries)
  const size = giantStature ? giantStatureSize(c, entries) : undefined
  return <>
    <button type="button" className="spell-action-button" aria-label={`${name} options`} aria-haspopup="dialog"
      onClick={() => { dialog.current?.showModal(); dialog.current?.querySelector('h4')?.focus() }}>
      {actions ? <ActionIcon actions={actions} showOther /> : 'Options'}
    </button>
    <dialog ref={dialog} className="entry-dialog" aria-labelledby={titleId}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <h4 id={titleId} tabIndex={-1}>{name}</h4>
      {name === 'Gaping Flesh' ? <label>
        <input type="checkbox" aria-label="Gaping Flesh used" checked={!!c.dailyFeatUses?.['Gaping Flesh']}
          onChange={event => save({ dailyFeatUses: { ...c.dailyFeatUses, 'Gaping Flesh': event.target.checked } })} /> Used
      </label> : name === 'Mutate Weapon' ? <div title="Ends at the end of your turn">
        {FLESHWARP_LIVING_WEAPONS.filter(weapon => (weapon.name !== 'Spider Leg' || getSettings().spiderLegLivingWeapon) && activeFeatsNamed(c, 'Living Weapon')
          .some(feat => feat.type === 'Ancestry Feat' && feat.choice === weapon.name)).map(weapon =>
          <label key={weapon.id}>{weapon.name}{' '}
            <select aria-label={`Mutate Weapon ${weapon.name}`} value={c.mutateWeapon?.[weapon.id] ?? ''}
              onChange={event => {
                const value = event.target.value
                if (value !== '' && value !== 'reach' && value !== 'attack') return
                const next = { ...c.mutateWeapon }
                if (value) next[weapon.id] = value
                else delete next[weapon.id]
                save({ mutateWeapon: next })
              }}>
              <option value="">Inactive</option>
              <option value="reach">10-foot reach</option>
              <option value="attack">+1 status to attack</option>
            </select>
          </label>)}
      </div> : giantStature ? <label>Size{' '}
        <select aria-label="Giant's Stature size" value={size ?? ''} disabled={!canGrow || !!size}
          onChange={event => {
            const value = event.target.value
            if (!canGrow || size || value !== 'Large' && value !== 'Huge'
              || value === 'Huge' && !activeFeatsNamed(c, "Titan's Stature").length) return
            save(giantStatureChange(c, value))
          }}>
          <option value="">Normal size</option>
          <option value="Large">Large</option>
          {!!activeFeatsNamed(c, "Titan's Stature").length && <option value="Huge">Huge</option>}
        </select>
      </label> : <label title={FEAT_ACTION_TITLES[name]}>
        <input type="checkbox" aria-label={`${name} active`} checked={isFeatEffectActive(c, name)}
          disabled={name !== "Infused with Belkzen's Might" && name !== 'Heroic Defiance' && name !== 'Torch Goblin' && name !== 'Augment Senses' && !c.raging && !isFeatEffectActive(c, name)}
          onChange={event => save(featEffectChange(c, name, event.target.checked))} /> {name} active
      </label>}
      <form method="dialog"><button autoFocus>Close</button></form>
    </dialog>
  </>
}

export function SearchableFeatSlots(props: Omit<FeatSlotsProps, 'search' | 'onSearch' | 'pickerEligibility'>) {
  const [search, setSearch] = useState<Record<string, string>>({})
  const pickerEligibility = useMemo(() => featPickerEligibility(props.c, props.entries), [props.c, props.entries])
  const settings = JSON.stringify(useSettings())
  const cache = useMemo(() => ({
    context: [props.c, props.entries, settings] as const,
    options: new Map<string, FeatOption[]>(),
  }), [props.c, props.entries, settings])
  const pickerVariantCache = cache.options
  // Reuse closed rows only while parent props and rules are unchanged.
  const closedRowCache = useMemo(() => ({
    context: [props, settings] as const,
    rows: new Map<string, ReactNode>(),
  }), [props, settings]).rows
  const body = () => <FeatSlots {...props} bare search={search} pickerEligibility={pickerEligibility} pickerVariantCache={pickerVariantCache} closedRowCache={closedRowCache}
    onSearch={(key, text) => setSearch(previous => ({ ...previous, [key]: text }))} />
  if (props.bare) return body()
  const allSlots = props.plannedFeatSlots ?? plannedSlots(props.c, props.entries)
  const slots = [...allSlots, ...(props.categories?.includes('archetype') ? classArchetypeSlotViews(props.c, props.entries, allSlots) : [])]
    .filter(slot => !props.categories || props.categories.includes(slot.displayCategory ?? slot.category))
  const { backgroundFeats, automaticFeats, memories } = featSectionGrants(props.c, props.entries, props.categories, allSlots)
  const grantedCount = backgroundFeats.length + automaticFeats.length + memories.length
  const filled = slots.filter(slot => props.c.feats.some(feat => feat.slot === slot.key)).length + grantedCount
  return <DeferredDetails className="character-subsection">
    <summary><h4>{props.title ?? 'Feat slots'} {filled}/{slots.length + grantedCount}</h4></summary>
    <DeferredContent>{body}</DeferredContent>
  </DeferredDetails>
}

export function featPickerEligibility(c: Character, entries: ContentEntry[]) {
  let previousSettings = getSettings()
  const cached = new Map<string, ContentEntry[]>()
  return (slot: PlannedSlot, system?: GameSystem) => {
    const key = JSON.stringify([slot, system])
    const settings = getSettings()
    if (settings !== previousSettings) {
      cached.clear()
      previousSettings = settings
    }
    const previous = cached.get(key)
    if (previous) {
      cached.delete(key)
      cached.set(key, previous)
      return previous
    }
    const result = eligibleFeats(entries, c, slot, { includeUnmetPrerequisites: true, system })
    if (cached.size >= 32) cached.delete(cached.keys().next().value!)
    cached.set(key, result)
    return result
  }
}

export function featSectionGrants(c: Character, entries: ContentEntry[], categories?: FeatSlotCategory[], allSlots = plannedSlots(c, entries)) {
  const featsByName = featByName(entries)
  const grantedType = (name: string) => {
    const entry = featsByName.get(name)
    if (name === 'Starfinder Field Agent Dedication' || name === 'Pathfinder Agent Dedication') return 'Dedication Feat'
    if (MONK_PATHS.some(path => path.name === name)) return 'Class Feat'
    return entry ? featType(entry, c) : ['Untrained Improvisation', 'Shield Block', 'Augmented Body',
      'Prescient Planner', 'Prescient Consumable', 'Tattooed Body'].includes(name) ? 'General Feat' : 'Skill Feat'
  }
  const background = byName(entries, 'background', c.background)
  const backgroundFeats = typeof background?.data.feat === 'string'
    ? background.data.feat.split(',').flatMap((name) => {
      const feat = byName(entries, 'feat', name.trim())
      if (c.systems.includes('pf2e') && ['Pathfinder Hopeful', 'Returned'].includes(background.name) && feat?.name === 'Additional Lore') return []
      if (c.systems.includes('pf2e') && background.name === 'Nomad' && feat?.name === 'Assurance') return []
      return feat && !allSlots.some(slot => slot.grantedBy === background?.name && slot.grantedFeat === feat.name)
        && (!categories || categories.some((category) => featType(feat, c) === `${LABEL[category]} Feat`))
        ? [feat] : []
    }) : []
  const grants = !categories || categories.some(category => ['class', 'skill', 'general', 'ancestry', 'archetype'].includes(category))
    ? automaticFeatGrants(c, entries) : []
  const automaticFeats = grants.filter((grant) =>
      (!categories || categories.some(category => grantedType(grant.name) === `${LABEL[category]} Feat`))
      && (grant.name === 'Additional Lore' || grant.name === 'Augmented Body' && !getSettings().singleAugmentedBody || grant.name === 'Assurance' && (grant.source === 'Nomad' || grant.source === 'Quah Bond' || grant.source.startsWith('Exceptional Artisan (') || grant.source === 'Test-Subject Ysoki' || grant.source === 'Gnome Obsession' || grant.source === 'From the Shadows Leadership Perk' || grant.source.startsWith('Effortless Influencer ('))
        || grant.name === 'Battle Medicine' && grant.source === 'Patch and Set'
        || grant.name === 'Pathfinder Agent Dedication' && !c.feats.some(feat => feat.name === grant.name && featTakenLevel(feat) <= grant.level)
        || !c.feats.some((feat) => feat.name === grant.name && featTakenLevel(feat) <= c.level))
      && (grant.name === 'Assurance' && grant.source === 'Quah Bond' || grant.name === 'Battle Medicine' && grant.source === 'Patch and Set'
        || !backgroundFeats.some((feat) => feat.name === grant.name)))
    .map(grant => ({ ...grant, fixedLore: grant.name === 'Additional Lore' && !!grant.choice
      && !(grant.source === 'Ancestral Skills' && c.ancestry === 'Ysoki' && c.systems.includes('sf2e')
        && getSettings().ysokiAncestralLorePlaces
        && ['Ysoki', 'Akiton', 'Golarion', 'Absalom Station'].includes(grant.choice)), choice: grant.source === 'Quah Bond' && grant.name === 'Assurance' ? grant.choice
      : grant.choice ?? c.automaticFeatChoices?.[grant.choiceKey ?? automaticFeatChoiceKey(grant.source, grant.name)] }))
    .filter((grant, index, all) => {
      if (grant.name === 'Shield Block') {
        const earliest = all.filter(other => other.name === grant.name)
          .reduce((first, other) => other.level < first.level ? other : first)
        return all.indexOf(earliest) === index
      }
      if (grant.name === 'Augmented Body' && getSettings().singleAugmentedBody)
        return all.findIndex(other => other.name === grant.name) === index
      if (grant.name !== 'Additional Lore' || !grant.choice) return true
      const key = grant.choice.trim().replace(/\s+lore$/i, '').toLowerCase()
      const matches = all.filter(other => other.name === 'Additional Lore'
        && other.choice?.trim().replace(/\s+lore$/i, '').toLowerCase() === key)
      const preferred = matches.find(other => other.source === 'Ancestral Skills' && !other.fixedLore)
        ?? matches.find(other => other.source !== 'Ancestral Skills') ?? matches[0]
      return all.indexOf(preferred) === index
    })
  if (categories?.includes('general') && !categories.includes('archetype') && c.systems.includes('pf2e')
    && (activeFeatsNamed(c, 'Tattooed Dedication').length || activeFeatsNamed(c, 'Tattooed Historian Dedication').length)) {
    const body = c.feats.find(feat => feat.name === 'Tattooed Body' && feat.slot?.startsWith('archetype:')
      && featTakenLevel(feat) <= c.level)
    if (body) automaticFeats.push({ name: body.name, source: 'Dedication feat', level: featTakenLevel(body), fixedLore: false, choice: body.choice })
  }
  const memories = !categories || categories.includes('skill')
    ? c.feats.flatMap((feat, index) => feat.name === 'Carry Their Memories' && featTakenLevel(feat) <= c.level
      ? [{ kind: 'memory' as const, level: featTakenLevel(feat), index, feat: { name: 'Assurance', choice: feat.choice } }] : [])
    : []
  return { background, backgroundFeats, grants, automaticFeats, memories, grantedType }
}

function arcanaChoiceCandidates(entries: ContentEntry[], name: string) {
  const matches = entries.filter(entry => entry.kind === 'feat' && !entry.deleted && entry.name === name && entry.systems.includes('pf2e'))
  const wizard = matches.filter(entry => entry.traits.some(trait => trait.toLowerCase() === 'wizard'))
  const pool = wizard.length ? wizard : matches
  return pool.find(entry => entry.description.trim()) ?? pool[0]
}

export function classArchetypeSlotViews(c: Character, entries: ContentEntry[], slots: PlannedSlot[]) {
  const archetype = selectedClassArchetype(c, entries)?.name
  if (!['Warrior of Legend', 'Avenger'].includes(archetype ?? '')) return []
  return slots.filter(slot => slot.category === 'class' && !slot.displayCategory && !slot.grantedBy
    && (archetype !== 'Avenger' || slot.level >= 4)
    && !c.feats.some(feat => feat.slot === slot.key) && !c.skippedFeatSlots?.includes(slot.key))
    .map(slot => ({ ...slot, displayCategory: 'archetype' as const }))
}

const rowCollator = new Intl.Collator()

function wrathDcProps(c: Character, entries: ContentEntry[]) {
  const dcs = [classDifficultyClass(c, entries), spellDifficultyClass(c, entries)].filter((dc): dc is number => dc !== undefined)
  if (!dcs.length) return { buttonLabel: '30-Foot Cone;', formulaNote: '30-Foot Cone' }
  const label = `DC ${Math.max(...dcs)} Will 30-Foot Cone`
  return { buttonLabel: `${label};`, formulaNote: label }
}

export function FeatSlots({ c, entries, save, categories, title = 'Feat slots', bare, search = {}, onSearch,
  pickerEligibility, pickerVariantCache, closedRowCache, plannedFeatSlots, features = [], prelude, selectors = [] }: FeatSlotsProps) {
  const checks = selectedChecks(c, entries)
  const deferSelectedChecks = !!onSearch && c.feats.length >= 80
  const allSlots = plannedFeatSlots ?? plannedSlots(c, entries)
  const allSlotsByKey = new Map<string, PlannedSlot>()
  for (const slot of allSlots) if (!allSlotsByKey.has(slot.key)) allSlotsByKey.set(slot.key, slot)
  const featBySlot = new Map<string | undefined, Character['feats'][number]>()
  const featIndexBySlot = new Map<string | undefined, number>()
  c.feats.forEach((feat, index) => {
    if (!featBySlot.has(feat.slot)) {
      featBySlot.set(feat.slot, feat)
      featIndexBySlot.set(feat.slot, index)
    }
  })
  const featsByName = featByName(entries)
  const { background, backgroundFeats, grants, automaticFeats, memories, grantedType } = featSectionGrants(c, entries, categories, allSlots)
  const slots = [...allSlots, ...(categories?.includes('archetype') ? classArchetypeSlotViews(c, entries, allSlots) : [])]
    .filter((slot) => !categories || categories.includes(slot.displayCategory ?? slot.category))
    .sort((a, b) => {
      if (a.level !== b.level) return a.level - b.level
      const aFeat = featBySlot.get(a.key)
      const bFeat = featBySlot.get(b.key)
      if (!aFeat || !bFeat) return Number(!aFeat) - Number(!bFeat)
      return compareFeatSelections(aFeat, bFeat)
    })
  const knownFeats = [...c.feats.filter(feat => featTakenLevel(feat) <= c.level).map(feat => feat.name),
    ...grants.map(feat => feat.name), ...String(background?.data.feat ?? '').split(',').map(name => name.trim())]
  const suggestions = slots.some(slot => ['general', 'skill'].includes(slot.category)
    && (!onSearch || search[`${slot.key}:open`] === '1'))
    ? featPrerequisiteSuggestions(entries, { className: c.className, ancestryTraits: ancestryFeatTraits(c), knownFeats,
      additionalFeatNames: c.systems.includes('pf2e') && activeFeatsNamed(c, 'Rogue Dedication').length ? ['Plant Evidence'] : [] })
    : new Map<string, string[]>()
  const synergies = slots.some(slot => ['general', 'skill'].includes(slot.category)
    && (!onSearch || search[`${slot.key}:open`] === '1'))
    ? featSynergySuggestions(entries, { knownFeats, systems: c.systems })
    : new Map<string, string[]>()
  const matches = (o: ContentEntry, query: string, unlocks: string[] = []) => !query
    || [o.name, adoptedAncestryText(c, featDisplayName(o)), String(o.data.archetype ?? ''), ...o.traits, ...unlocks].some((t) => t.toLowerCase().includes(query))
  const isDedication = (o?: ContentEntry) => !!o?.traits.some((t) => /^dedication$/i.test(t))
  const classArchetype = selectedClassArchetype(c, entries)?.name
  const isClassArchetypeFeat = (entry: ContentEntry) => !!classArchetype
    && entry.traits.some(trait => /^archetype$/i.test(trait)) && archetypesOf(entry).includes(classArchetype)
  const standardKeys = standardFeatKeys(c)
  const aboveLevel = c.feats.filter((f) => {
    if (!f.slot || isReplacedNomadAssurance(c, f)) return false
    const category = f.slot.split(':')[0] as FeatSlotCategory
    return (!categories || categories.includes(allSlotsByKey.get(f.slot)?.displayCategory ?? category))
      && !allSlotsByKey.has(f.slot)
  })
  const classNames = classNamesFor(entries)
  const displayName = (name: string) => adoptedAncestryText(c, featDisplayName(featsByName.get(name), name === 'Living Weapon Joust' ? 'Living Weapon Jousting' : name))
    .replace(/ \(([^)]+)\)$/, (suffix, label: string) =>
      classNames.has(label) || label === c.className || label === classArchetype ? '' : suffix)
  const fixedLabel = (name: string, sourceId?: string) => {
    if (name === 'Ancestral Cantrip') {
      const spell = fixedAncestralCantrip(c, entries, sourceId)
      return spell && (entries.find(entry => entry.kind === 'spell' && entry.name.toLowerCase() === spell.toLowerCase())?.name
        ?? spell.replace(/\b\w/g, char => char.toUpperCase()))
    }
    if (name !== 'Creature Speech') return undefined
    const source = selectedFeatEntry(c, entries, name, sourceId)
    const option = /Option\(s\):\s*([^\n]+)/i.exec(source?.description ?? '')?.[1]?.trim()
    return option && (source?.traits.some(trait => trait.toLowerCase() === 'ysoki') && option.toLowerCase() === 'rodents'
      ? 'Rats' : option.replace(/^[a-z]/, char => char.toUpperCase()))
  }
  const choiceLabel = (name: string, choice: string) => name === 'Researched Spell Resistance' ? choice.split(',').map(value => value.trim()).sort().join(', ')
    : name === 'Clan Lore' ? clanLoreLabel(choice)
    : name === 'Widespread Fascination' ? entries.find(entry => entry.kind === 'subclass'
      && entry.data.class === 'Necromancer' && entry.data.grants_focus_spells === choice)?.name ?? choice
    : name === 'Bone Magic' ? choice.replace(/^occult\|Void Warp$/, 'primal|Void Warp')
      .replace(/^(occult|primal)\|/, (_, tradition: string) => `${tradition[0].toUpperCase()}${tradition.slice(1)}: `)
    : name === 'Order Explorer' || name === 'Order Magic' ? `${choice} Order` : featSkillChoiceLabel(name, choice)
  const subclassDescription = (name: string, choice?: string) => {
    const classes: Record<string, string> = { 'Versatile Racket': 'Rogue', 'Versatile Investigator': 'Investigator', 'Multifarious Muse': 'Bard',
      'Versatile Gunslinger': 'Gunslinger', 'Versatile Envoy': 'Envoy', 'Versatile Operative': 'Operative', 'Versatile Researcher': 'Alchemist',
      'Second Innovation': 'Inventor', 'Third Innovation': 'Inventor', 'Order Explorer': 'Druid' }
    const className = classes[name]
    if (!choice || !className) return undefined
    const names = [choice, `${choice} Order`, ...(choice === 'Wild' ? ['Untamed', 'Untamed Order'] : [])]
    const entry = name === 'Versatile Envoy' || name === 'Versatile Operative'
      ? subclassOptions({ ...c, className }, entries).find(candidate => names.includes(candidate.name))
      : entries.find(candidate => !candidate.deleted && candidate.data.class === className
        && (candidate.kind === 'subclass' || candidate.kind === 'classFeature') && names.includes(candidate.name))
    return entry?.description ? `${choiceLabel(name, choice)}: ${entry.description}`
      : `${choiceLabel(name, choice)} description unavailable in loaded content.`
  }
  let cannyOptions: Set<string> | undefined
  let knownSpells: Set<string> | undefined
  const prerequisiteChecks = new Map<string, ReturnType<typeof featSelectionPrerequisiteChecker>>()
  const prerequisitesFor = (entry: ContentEntry, slot: PlannedSlot) => {
    let check = prerequisiteChecks.get(slot.key)
    if (!check) {
      check = featSelectionPrerequisiteChecker(c, entries, slot)
      prerequisiteChecks.set(slot.key, check)
    }
    return check(entry)
  }
  const optionsFor = (entry: ContentEntry, slot: PlannedSlot, skill = ''): FeatOption[] => {
    const prerequisites = prerequisitesFor(entry, slot)
    const unmet = prerequisites.missing.length > 0
    const access = featAccess(c, entry)
    const details = { prerequisites, access }
    const rarity = featRarity(entry)
    const accessMissing = access && !access.automatic && !access.approved
    const unlocks = ['general', 'skill'].includes(slot.category) ? suggestions.get(entry.name) : undefined
    const pairs = ['general', 'skill'].includes(slot.category) ? synergies.get(entry.name) : undefined
    const fixed = fixedLabel(entry.name, entry.id)
    const label = `${actionOptionLabel(displayName(entry.name), entry)}${fixed ? ` (${fixed})` : ''}${unlocks?.length ? ` (Unlocks ${unlocks.map(displayName).join(', ')})` : ''}${pairs?.length ? ` (Pairs with ${pairs.map(displayName).join(', ')})` : ''}${rarity ? ` (${rarity})` : ''}${unmet ? ` * Missing ${prerequisites.missing.join('; ')}` : prerequisites.manual.length ? ' (check prerequisites)' : ''}${accessMissing
      ? ` * Access: ${access.requirement}` : ''}`
    const ysokiLoreVariants = entry.name === 'Ancestral Skills' && c.systems.includes('sf2e')
      && c.ancestry === 'Ysoki' && getSettings().ysokiAncestralLorePlaces
      && entry.traits.some(trait => trait.toLowerCase() === 'ysoki')
    const allChoices = ysokiLoreVariants ? ['Ysoki Lore', 'Akiton Lore', 'Golarion Lore', 'Absalom Station Lore']
      : entry.name === 'Arcane Tattoos' && getSettings().remasteredArcaneTattoos
      ? arcaneTattooSchools(entries).map(school => school.name)
      : ['Ancestral Magic', 'Arcane Tattoos', 'Ornate Tattoo', 'Virtue-Forged Tattoos'].includes(entry.name)
      ? [...new Set((featSpellOptions(c, entries, { name: entry.name, type: 'Ancestry Feat', level: entry.level,
        slot: slot.key, takenLevel: slot.level, sourceId: entry.id }) ?? []).map(spell => spell.name))]
      : ['Ancestral Cantrip', 'Otherworldly Acumen', 'Otherworldly Magic'].includes(entry.name) ? undefined
      : ['Free Heart', 'Ancestral Linguistics', 'Ancestral Longevity', 'Expert Longevity'].includes(entry.name)
      ? undefined : featChoiceOptions(entry.name, c, entries, slot.key, undefined, slot.category)
    const lessonSkills = slot.grantedBy === "Investigator's Skillful Lessons"
      ? investigatorSkillfulLessonSkills(c, entries, slot.level) : undefined
    const masterySkills = slot.grantedBy === 'Skill Mastery' ? skillMasterySkills(c, entries, slot.key) : undefined
    const savedChoice = c.feats.find(feat => feat.slot === slot.key && feat.name === entry.name)?.choice
    const currentChoice = entry.name === 'Biting Corpsefolk' && savedChoice
      ? corpsefolkAttackChoice(savedChoice) : savedChoice
    const choices = allChoices?.filter(choice => (!QI_SPELL_FEATS[entry.name] || choice === currentChoice
      || !c.feats.some(feat => feat.name === entry.name && feat.slot !== slot.key && feat.choice?.toLowerCase() === choice.toLowerCase()))
      && (!['Ancestral Cantrip', 'Touch of the Sea', 'Improved Invigorating Elixir'].includes(entry.name) || choice === currentChoice
        || !c.feats.some(feat => feat.name === entry.name && feat.slot !== slot.key && feat.choice?.toLowerCase() === choice.toLowerCase()))
      && (!getSettings().uniqueInnateSpellChoices || !isInnateSpellChoice(entry) && !QI_SPELL_FEATS[entry.name]
      || choice === currentChoice || !(knownSpells ??= knownSpellNames(c, entries)).has(choice.replace(/^(?:occult|primal)\|/i, '').toLowerCase()))
      && (!skill || entry.name !== 'Skill Training' || choice === skill)
      && (!['Palewatch Initiate', 'Rugged Survivalist', 'Broken Hand Technique'].includes(slot.grantedBy ?? '') || !slot.redundantFeat
        || !['Assurance', 'Skill Training'].includes(entry.name) || choice === slot.grantedSkill)
      && (!lessonSkills || lessonSkills.some(lessonSkill => choice === lessonSkill
        || /Lore$/i.test(lessonSkill) && /^Lore$/i.test(choice)))
      && (!masterySkills || entry.name !== 'Assurance' || masterySkills.includes(choice)))
    if (choices?.length === 0 && unmet) return [{ entry, value: entry.name, disabled: true, label, ...details }]
    return choices !== undefined
      ? choices.flatMap((choice) => {
        const noImprovement = entry.name === 'Canny Acumen'
          && !(cannyOptions ??= new Set(cannyAcumenOptions(c, entries))).has(choice)
        const disabled = unmet || !!accessMissing || noImprovement
        if (entry.name === 'Versatile Racket' && choice === 'Mastermind') return MASTERMIND_SKILLS.map(mastermindSkill => ({
          entry, choice, mastermindSkill, disabled, value: JSON.stringify([entry.name, choice, mastermindSkill]), ...details,
          label: `${label} (Mastermind - ${mastermindSkill})`,
        }))
        if (entry.name === 'Versatile Investigator') {
          const skillChoice = subclassSkillChoice({ ...c, className: 'Investigator', subclass: choice }, entries)
          if (skillChoice?.options.length) return skillChoice.options.map(methodologySkill => ({
            entry, choice, methodologySkill, disabled, value: JSON.stringify([entry.name, choice, methodologySkill]), ...details,
            label: `${label} (${choice} - ${methodologySkill})`,
          }))
        }
        if (entry.name === 'Versatile Gunslinger') {
          const skillChoice = subclassSkillChoice({ ...c, className: 'Gunslinger', subclass: choice }, entries)
          if (skillChoice?.options.length) return skillChoice.options.map(gunslingerSkill => ({
            entry, choice, gunslingerSkill, disabled, value: JSON.stringify([entry.name, choice, gunslingerSkill]), ...details,
            label: `${label} (${choice} - ${gunslingerSkill})`,
          }))
        }
        return [{ entry, choice, disabled, value: JSON.stringify([entry.name, choice]), label: `${label} (${choiceLabel(entry.name, choice)}${noImprovement ? ' - no improvement' : ''})`, ...details }]
      })
      : [{ entry, value: entry.name, label, disabled: unmet || !!accessMissing, ...details }]
  }
  const cachedOptionsFor = (entry: ContentEntry, slot: PlannedSlot, skill = '') => {
    if (!pickerVariantCache) return optionsFor(entry, slot, skill)
    const key = JSON.stringify([slot.key, entry.id, skill, suggestions.get(entry.name) ?? [], synergies.get(entry.name) ?? []])
    const cached = pickerVariantCache.get(key)
    if (cached) {
      pickerVariantCache.delete(key)
      pickerVariantCache.set(key, cached)
      return cached
    }
    const result = optionsFor(entry, slot, skill)
    if (pickerVariantCache.size >= 4096) pickerVariantCache.delete(pickerVariantCache.keys().next().value!)
    pickerVariantCache.set(key, result)
    return result
  }
  const saveFeatChanges = (patch: Partial<Character>) => {
    const next = { ...c, ...patch }
    const savedLevel = Math.max(next.level, ...next.feats.map(featTakenLevel))
    let feats = next.feats
    let keys: Set<string>
    for (;;) {
      keys = new Set(plannedSlots({ ...next, feats, level: savedLevel, dismissedFeatSlots: [] }, entries).map((slot) => slot.key))
      const retained = feats.filter((feat) => !feat.slot || !isGrantedSlot(feat.slot) || keys.has(feat.slot))
      if (retained.length === feats.length) break
      feats = retained
    }
    const remaining = new Set(feats.map((feat) => feat.name))
    const removed = new Set(c.feats.filter((feat) => !remaining.has(feat.name)).map((feat) => feat.name))
    const removedIds = new Set(entries.filter((entry) => entry.kind === 'feat' && removed.has(entry.name)).map((entry) => entry.id))
    const visibleKeys = new Set(plannedSlots({ ...next, feats }, entries).map((slot) => slot.key))
    save({
      ...patch, feats, entryIds: next.entryIds.filter((id) => !removedIds.has(id)),
      ...(next.mutateWeapon && { mutateWeapon: Object.fromEntries(Object.entries(next.mutateWeapon).filter(([id]) =>
        feats.some(feat => feat.name === 'Mutate Weapon')
        && FLESHWARP_LIVING_WEAPONS.some(weapon => weapon.id === id
          && feats.some(feat => feat.name === 'Living Weapon' && feat.type === 'Ancestry Feat' && feat.choice === weapon.name)))) }),
      featAccessOverrides: next.featAccessOverrides?.filter(id => !removedIds.has(id)),
      skippedFeatSlots: next.skippedFeatSlots?.filter(key => !isGrantedSlot(key) || keys.has(key)),
      dismissedFeatSlots: (next.dismissedFeatSlots ?? []).filter((key) => !visibleKeys.has(key) && (!isGrantedSlot(key) || keys.has(key))),
    })
  }
  const choose = (key: string, category: FeatSlotCategory, level: number, name: string, sourceId?: string, system?: GameSystem) => {
    const slot = allSlots.find((slot) => slot.key === key) ?? { key, category, level }
    if (slot.grantedBy === 'Eldritch Trickster' && name === 'N/A') return
    const wantedName = name.startsWith('[') ? (JSON.parse(name) as string[])[0] : name
    const option = eligibleFeats(entries, c, slot, { name: wantedName, system }).filter(entry => entry.name === wantedName)
      .flatMap((entry) => cachedOptionsFor(entry, slot))
      .find((option) => option.value === name && !option.disabled && (!sourceId || option.entry.id === sourceId))
    if (name && name !== 'N/A' && !option) return
    const changedAncestry = ['Social Chameleon', 'Cultural Adaptability'].includes(slot.grantedBy ?? '') && category === 'general'
      && c.feats.find(feat => feat.slot === key)?.choice !== option?.choice
    const ancestryKey = key.replace(/^general:/, 'ancestry:')
    const previous = c.feats.find(feat => feat.slot === key)
    const feats = c.feats.filter((f) => f.slot !== key && !(changedAncestry && f.slot === ancestryKey))
    const entryIds = [...c.entryIds]
    if (option) {
      const { entry, choice } = option
      feats.push({ name: entry.name, type: `${LABEL[category]} Feat`, level: entry.level, slot: key,
        ...(category === 'ancestry' || category === 'archetype' && !!system || entries.some(candidate => candidate.id.startsWith('homebrew:gunslinger-') && candidate.name === entry.name)
          || entry.traits.some(trait => trait.toLowerCase() === 'skill')
          || ['Ancestral Cantrip', 'Ancestral Magic', 'Ancestral Weapon Familiarity'].includes(entry.name) ? { sourceId: entry.id } : {}),
        ...(key === 'ancestry:1:elders-deeds'
          ? { takenLevel: featTakenLevel(activeFeatsNamed(c, "Inscribed with Elders' Deeds")[0]) }
          : slot.level !== Number(key.split(':')[1]) ? { takenLevel: slot.level } : {}),
        ...(entry.name === 'Arcane Tattoos' && previous?.name === entry.name && previous.choice === choice && previous.spellChoice
          ? { spellChoice: previous.spellChoice } : {}),
        ...(entry.name === 'Ancestral Skills' && choice && / Lore$/.test(choice)
          ? previous?.name === entry.name && previous.choice ? { choice: previous.choice } : {}
          : choice ? { choice } : {}) })
      if (!entryIds.includes(entry.id)) entryIds.push(entry.id)
    }
    const skippedFeatSlots = (c.skippedFeatSlots ?? []).filter((slot) => slot !== key)
    if ((category === 'archetype' || category === 'ancestry' || key === 'skill:4:0') && name === 'N/A') skippedFeatSlots.push(key)
    saveFeatChanges({ feats, entryIds, skippedFeatSlots,
      ...(option?.entry.name === 'Ancestral Skills' && option.choice && / Lore$/.test(option.choice)
        ? { automaticFeatChoices: { ...c.automaticFeatChoices,
          [automaticFeatChoiceKey('Ancestral Skills', 'Additional Lore')]: option.choice.replace(/ Lore$/, '') } } : {}),
      ...(option?.mastermindSkill ? { rogueRacketSkills: { ...c.rogueRacketSkills, Mastermind: option.mastermindSkill } } : {}),
      ...(option?.methodologySkill && option.choice ? {
        subclassSkillChoices: { ...c.subclassSkillChoices, [`Investigator:${option.choice}`]: option.methodologySkill },
      } : {}),
      ...(option?.gunslingerSkill && option.choice ? {
        subclassSkillChoices: { ...c.subclassSkillChoices, [`Gunslinger:${option.choice}`]: option.gunslingerSkill },
      } : {}) })
  }
  const removeExtra = (category: FeatSlotCategory, level: number, key: string) => {
    const index = c.extraSlots.findIndex((slot) => slot.category === category && slot.level === level && slot.count > 0)
    if (index < 0) return
    const extraSlots = c.extraSlots.flatMap((slot, i) =>
      i !== index ? [slot] : slot.count > 1 ? [{ ...slot, count: slot.count - 1 }] : [])
    const prefix = `${category}:${level}:`
    const removedIndex = Number(key.slice(prefix.length))
    const feats = c.feats.filter((feat) => feat.slot !== key).map((feat) => {
      if (!feat.slot?.startsWith(prefix)) return feat
      const slotIndex = Number(feat.slot.slice(prefix.length))
      return slotIndex > removedIndex ? { ...feat, slot: `${prefix}${slotIndex - 1}` } : feat
    })
    const skippedFeatSlots = (c.skippedFeatSlots ?? []).filter((slot) => slot !== key).map((slot) => {
      if (!slot.startsWith(prefix)) return slot
      const slotIndex = Number(slot.slice(prefix.length))
      return slotIndex > removedIndex ? `${prefix}${slotIndex - 1}` : slot
    })
    saveFeatChanges({ extraSlots, feats, skippedFeatSlots })
  }
  const addSlot = (category: FeatSlotCategory, level: number) => {
    const dismissed = c.dismissedFeatSlots?.length ? plannedSlots({ ...c, dismissedFeatSlots: [] }, entries).find((slot) =>
      slot.category === category && slot.level === level && c.dismissedFeatSlots?.includes(slot.key) && !allSlots.some((visible) => visible.key === slot.key)) : undefined
    if (dismissed) save({ dismissedFeatSlots: c.dismissedFeatSlots?.filter((key) => key !== dismissed.key) })
    else save({ extraSlots: [...c.extraSlots, { category, level, count: 1 }] })
  }
  const removeSlot = (slot: PlannedSlot, extra: boolean) => {
    const selection = c.feats.find((feat) => feat.slot === slot.key)
    const remove = () => {
      if (slot.key === 'skill:4:0' || slot.key === 'class:2:bloodrager' || slot.grantedFeat || slot.redundantFeat || slot.grantedAncestry || slot.grantedBy === 'Versatile Racket' || slot.grantedBy === 'Eldritch Trickster' || slot.grantedBy === 'Order Explorer' || slot.grantedBy === "Officer's Education" || slot.grantedBy === "Mechanic's Ingenuity" || slot.grantedBy === "Operative's Specialization" || slot.grantedBy === 'Versatile Operative' || slot.grantedBy === 'Versatile Thesis' || slot.grantedBy === 'Sniper' || ['Social Chameleon', 'Cultural Adaptability'].includes(slot.grantedBy ?? '') || slot.grantedBy === 'Natural Performer' || slot.grantedBy === 'Pitborn' || slot.grantedBy === 'Captain Dedication' || slot.grantedBy === 'Rogue Dedication' || slot.grantedBy === 'Skill Mastery' || slot.grantedBy === 'Scion of Many Planes' || slot.grantedBy === 'Corpsefolk Scion' || slot.grantedBy === 'In Another Life'
        || allSlots.filter((other) => other.category === slot.category && other.level === slot.level).length === 1) {
        choose(slot.key, slot.category, slot.level, '')
      } else if (extra) {
        removeExtra(slot.category, slot.level, slot.key)
      } else {
        saveFeatChanges({
          dismissedFeatSlots: [...(c.dismissedFeatSlots ?? []), slot.key],
          feats: c.feats.filter((feat) => feat.slot !== slot.key),
          skippedFeatSlots: c.skippedFeatSlots?.filter((key) => key !== slot.key),
        })
      }
      onSearch?.(`${slot.key}:open`, '')
    }
    if (selection) confirmRemoval(`${selection.name} feat selection${extra ? ' and extra slot' : ''}`, remove)
    else remove()
  }

  const slotCounts = new Map<string, number>()
  for (const slot of slots) {
    const key = `${slot.category}:${slot.level}`
    slotCounts.set(key, (slotCounts.get(key) ?? 0) + 1)
  }
  const ancestryTraitsByLevel = new Map<number, string[]>()
  const multi = new Set(slots.map((slot) => slot.category)).size > 1
  const grantedCount = backgroundFeats.length + automaticFeats.length + memories.length
  const wanderingHeartChoices = c.systems.includes('pf2e') && c.ancestry === 'Elf'
    && (!categories || categories.includes('ancestry'))
    ? c.feats.flatMap((feat, index) => {
      if (feat.name !== 'Wandering Heart') return []
      const options = wanderingHeartHeritages(c, entries).filter(entry => entry.name !== c.heritage)
      return [{ key: `wandering-heart:${index}`, level: featTakenLevel(feat), name: feat.choice ?? 'Wandering Heart Heritage',
        control: <ClassChoiceSlot c={c} entries={entries} label="Wandering Heart Heritage" value={feat.choice}
          options={options.map(entry => entry.name).sort((a, b) => a.localeCompare(b))}
          entryFor={name => entries.find(entry => entry.kind === 'heritage' && entry.name === name
            && !entry.deleted && entry.systems.includes('pf2e'))}
          onChange={choice => save({ feats: c.feats.map((existing, i) => i === index
            ? { ...existing, choice: choice || undefined } : existing) })} /> }]
    }) : []
  const rows = [
    ...[...selectors, ...wanderingHeartChoices].map(selector => ({ kind: 'selector' as const, level: selector.level, selector })),
    ...features.map(feature => ({ kind: 'feature' as const, level: feature.level ?? 1, feature })),
    ...backgroundFeats.map(feat => ({ kind: 'background' as const, level: 1, feat })),
    ...automaticFeats.map(feat => ({ kind: 'automatic' as const, level: feat.level, feat })),
    ...memories,
    ...slots.map((slot, index) => ({ kind: 'slot' as const,
      level: ['Social Chameleon', 'Cultural Adaptability'].includes(slot.grantedBy ?? '')
        && slot.category === 'ancestry' ? 1 : slot.level, slot, index })),
  ].map(row => {
    const selected = row.kind === 'slot' ? featBySlot.get(row.slot.key) : undefined
    const feat = row.kind === 'slot' ? selected : row.kind === 'feature' || row.kind === 'memory' || row.kind === 'selector' ? undefined : row.feat
    const name = row.kind === 'selector' ? row.selector.name ?? '\0' : row.kind === 'feature' ? row.feature.name
      : row.kind === 'slot' ? selected?.name : row.kind === 'memory' ? 'Assurance' : row.feat.name
    return { row, feat, sortName: name ? displayName(name) : undefined }
  }).sort((a, b) => {
    if (a.row.level !== b.row.level) return a.row.level - b.row.level
    if (!a.sortName || !b.sortName) return Number(!a.sortName) - Number(!b.sortName)
    return rowCollator.compare(a.sortName, b.sortName) || (a.feat && b.feat ? compareFeatSelections(a.feat, b.feat) : 0)
  }).map(({ row }) => row)
  const Wrapper = bare ? 'div' : 'details'
  return (
    <Wrapper className={bare ? undefined : 'character-subsection'}>
      {!bare && <summary><h4>{title} {slots.filter(slot => featBySlot.has(slot.key)).length + grantedCount}/{slots.length + grantedCount}</h4></summary>}
      {prelude}
      <ul className="feat-slot-list">
        {rows.map((row, rowIndex) => {
          const rowCacheKey = row.kind === 'slot' ? JSON.stringify([row.slot.key, row.slot.displayCategory, rowIndex]) : undefined
          const cachedRow = row.kind === 'slot' && search[`${row.slot.key}:open`] !== '1' && rowCacheKey
            ? closedRowCache?.get(rowCacheKey) : undefined
          if (cachedRow) return cachedRow
          const newLevel = rowIndex === 0 || rows[rowIndex - 1].level !== row.level
          const heading = newLevel
            ? <li className="feat-level-heading">Level {String(row.level).padStart(2, '0')}</li> : null
          if (row.kind === 'memory') return <Fragment key={`memory:${row.index}`}>
            {heading}
            <li className={`feat-slot-row automatic-feat-row${multi && rowIndex > 0 && newLevel ? ' feat-level-start' : ''}`}>
              <EntryDescription character={c} name="Assurance" entry={featsByName.get('Assurance')} entries={entries}
                className="feat-name" grantSource="Carry Their Memories (temporary)" deferDetails={!!onSearch} />
              <CarryTheirMemoriesChoice c={c} entries={entries} save={save} index={row.index} />
              <button type="button" aria-label={`Add L${String(row.level).padStart(2, '0')} Skill feat slot`}
                onClick={() => addSlot('skill', row.level)}>+</button>
            </li>
          </Fragment>
          if (row.kind === 'selector') return <Fragment key={`selector:${row.selector.key}`}>
            {heading}
            <li className={`feat-slot-row automatic-feat-row${multi && rowIndex > 0 && newLevel ? ' feat-level-start' : ''}`}>
              {row.selector.control}
            </li>
          </Fragment>
          if (row.kind === 'feature') return <Fragment key={`feature:${row.feature.id}`}>
            {heading}
            <li className={`feat-slot-row automatic-feat-row${multi && rowIndex > 0 && newLevel ? ' feat-level-start' : ''}`}>
              <EntryDescription character={c} name={row.feature.name} entry={row.feature} entries={entries}
                className="feat-name" deferDetails={!!onSearch} />
              {!(c.systems.includes('pf2e') && c.className === 'Gunslinger' && ['Spinning Crush', 'Siegebreaker'].includes(row.feature.name))
                && <> <ActionIcon entry={row.feature} /></>}
              {c.systems.includes('pf2e') && c.className === 'Gunslinger' && row.feature.name === 'Spinning Crush' && (() => {
                const weapons = ownedWeapons(c, entries)
                const striking = Math.min(3, Math.max(0, ...(weapons.some(weapon => weaponHeld(c, entries, weapon))
                  ? weapons.filter(weapon => weaponHeld(c, entries, weapon)) : weapons).map(weapon => weapon.striking)))
                return <DamageRoll name="Spinning Crush" actions="Three Actions" toggleResult
                  damage={{ label: 'Damage', dice: 4 + 2 * striking, sides: 6, bonus: abilityMod(c.abilities.str), type: 'bludgeoning' }} />
              })()}
              {c.systems.includes('pf2e') && c.className === 'Gunslinger' && row.feature.name === 'Siegebreaker'
                && <DamageRoll name="Siegebreaker" actions="Two Actions" toggleResult
                  damage={{ label: 'Additional damage', dice: 3, sides: 8, type: 'bludgeoning' }} />}
            </li>
          </Fragment>
          if (row.kind !== 'slot') {
            const { feat } = row
            const background = row.kind === 'background'
            const baseEntry = background ? row.feat : featsByName.get(feat.name)
            const entry = row.kind === 'automatic' && row.feat.source === 'Patch and Set' && baseEntry
              ? { ...baseEntry, description: `${baseEntry.description.replace(/\bBattle Medicine\b|\bMedicine\b/g, match => match === 'Medicine' ? 'Survival' : match)}\n\nWhen you use Battle Medicine on yourself in this way, you regain additional Hit Points equal to twice your level.`,
                data: { ...baseEntry.data, prerequisite: 'trained in Survival' } } : baseEntry
            const category = (['class', 'ancestry', 'skill', 'general', 'archetype', 'bonus'] as const)
              .find(category => grantedType(feat.name) === `${LABEL[category]} Feat`) ?? 'bonus'
            return <Fragment key={`${row.kind}:${feat.name}:${row.kind === 'automatic' ? row.feat.choiceKey ?? `${row.feat.source}:${row.feat.choice ?? ''}` : ''}`}>
              {heading}
              <li className={`feat-slot-row ${background ? 'background' : 'automatic'}-feat-row${multi && rowIndex > 0 && newLevel ? ' feat-level-start' : ''}`}>
                {!(row.kind === 'automatic' && feat.name === 'Additional Lore'
                  && (row.feat.source === 'Nephilim Lore' || row.feat.source === 'Ancestral Skills' && !row.feat.fixedLore
                    && c.ancestry === 'Ysoki' && c.systems.includes('sf2e') && getSettings().ysokiAncestralLorePlaces
                    && ['Ysoki', 'Akiton', 'Golarion', 'Absalom Station'].includes(row.feat.choice ?? '')))
                  && <EntryDescription character={c} name={`${displayName(feat.name)}${row.kind === 'automatic' && row.feat.choice ? ` (${row.feat.choice})` : ''}`}
                  entry={entry} choice={row.kind === 'automatic' ? row.feat.choice : undefined} entries={entries} className="feat-name" access={entry ? featAccess(c, entry) : undefined}
                  grantSource={row.kind === 'automatic' ? row.feat.source : c.background} deferDetails={!!onSearch} />}
                {row.kind === 'automatic' && !row.feat.fixedLore && <AutomaticFeatChoice c={c} entries={entries} save={save}
                  name={feat.name} source={row.feat.source} choice={row.feat.choice}
                  choiceKey={row.feat.choiceKey} choiceIndex={row.feat.choiceIndex} />}
                {row.kind === 'automatic' && feat.name === 'Additional Lore'
                  && row.feat.source === 'Starfinder Field Agent Dedication'
                  && <StarfinderFieldAgentLoreChoice c={c} entries={entries} save={save} />}
                <button type="button" aria-label={`Add L${String(row.level).padStart(2, '0')} ${LABEL[category]} feat slot`}
                  onClick={() => addSlot(category, row.level)}>+</button>
              </li>
            </Fragment>
          }
          const { slot: s } = row
          const houseDedication = homebrewDedication(s.key)
          const current = featBySlot.get(s.key)?.name ?? (c.skippedFeatSlots?.includes(s.key) ? 'N/A' : '')
          const featIndex = featIndexBySlot.get(s.key) ?? -1
          const selection = c.feats[featIndex]
          const selectedChoices = selection ? featChoiceOptions(selection.name, c, entries, s.key, featIndex, s.category) : undefined
          const selectedChoice = selection && (['Loaner Spell', 'Ubiquitous Gadgets', 'Wayfinder Resonance Tinkerer', 'Rogue Dedication', 'Skill Mastery', 'Skill Mastery (Rogue)', 'Wandering Heart'].includes(selection.name) && c.systems.includes('pf2e')
            || ['Elemental Wrath', 'Ancestral Linguistics', 'Ancestral Longevity', 'Expert Longevity', 'Tattooed Historian Dedication', 'Captain Dedication', 'Carry Their Memories',
            'Cite the Deep Lore', "Diplomat's Facade", 'Broken Hand Technique', 'Spelunker', 'Core Attunement', 'Divine Warrior', 'Primal Warrior', 'Eye for Treasure', 'Expressive Face', "Officer's Medical Training", 'Shiny', 'Additional Arms', 'Augmented Body', 'Historian', 'Distant Telepath', 'Beastie Blood'].includes(selection.name)
            || c.systems.includes('sf2e') && ['Lashunta', 'Shirren'].includes(c.ancestry ?? '') && ['Creature Shape', 'Creature Ally'].includes(selection.name)
            || isFixedAncestralWeaponFamiliarity(c, entries, selection)) ? undefined
            : selection?.name === 'Ancestral Skills' && c.ancestry === 'Ysoki' && c.systems.includes('sf2e')
              && getSettings().ysokiAncestralLorePlaces && (!selection.sourceId
                || entries.some(entry => entry.id === selection.sourceId && entry.traits.some(trait => trait.toLowerCase() === 'ysoki')))
              ? `${c.automaticFeatChoices?.[automaticFeatChoiceKey('Ancestral Skills', 'Additional Lore')] ?? 'Ysoki'} Lore`
            : selection?.name === 'Quah Bond' ? selection.choice?.split(' - ')[0]
            : selection?.name === 'Adaptive Visual Receptors' ? ['Low-Light Vision', 'Darkvision'].includes(selection.choice ?? '')
              ? selection.choice : selectedChoices?.length === 1 ? selectedChoices[0] : undefined
            : selection?.name === 'Enhanced Senses' ? enhancedSensesChoice(c, entries, featIndex) ?? selection.choice
              : selection?.name === 'Favored Terrain' ? selectedFavoredTerrain(c) ?? selection.choice
                : selection?.name === 'Biting Corpsefolk' && selection.choice
                  ? corpsefolkAttackChoice(selection.choice) : selection?.choice
          const selectedLabel = selection?.name === 'Versatile Racket' && selectedChoice === 'Mastermind' && c.rogueRacketSkills?.Mastermind
            ? `Mastermind - ${c.rogueRacketSkills.Mastermind}`
            : selection?.name === 'Versatile Investigator' && selectedChoice && c.subclassSkillChoices?.[`Investigator:${selectedChoice}`]
              ? `${selectedChoice} - ${c.subclassSkillChoices[`Investigator:${selectedChoice}`]}`
              : selection?.name === 'Versatile Gunslinger' && selectedChoice && c.subclassSkillChoices?.[`Gunslinger:${selectedChoice}`]
                ? `${selectedChoice} - ${c.subclassSkillChoices[`Gunslinger:${selectedChoice}`]}`
              : selectedChoice && choiceLabel(selection?.name ?? '', selectedChoice)
          const fixedOrSelectedLabel = selection && (fixedLabel(selection.name, selection.sourceId) ?? selectedLabel)
          const selectedName = selection
            ? `${displayName(selection.name)}${fixedOrSelectedLabel ? ` (${fixedOrSelectedLabel})` : ''}${
              selection.name === 'Gorge' && c.systems.includes('sf2e') && featTakenLevel(selection) <= c.level
                ? ` (${10 + Math.floor(c.level / 2)})` : ''}` : current
          const ancestryLevel = Math.min(c.level, s.level)
          if (selection && s.category === 'ancestry' && !ancestryTraitsByLevel.has(ancestryLevel))
            ancestryTraitsByLevel.set(ancestryLevel, ancestryFeatTraits({ ...c, level: ancestryLevel }))
          const sources = selection ? featPrerequisiteSources(entries, {
            name: current, entryIds: c.entryIds, className: c.className, ancestry: c.ancestry, heritage: c.heritage,
            category: s.category, ancestryTraits: ancestryTraitsByLevel.get(ancestryLevel),
          }) : []
          const currentEntry = sources.find(source => source.id === selection?.sourceId) ?? sources[0] ?? featByName(entries).get(current)
          const arcanaChoiceEntry = selection && !!CLASS_FEAT_GRANTS[selection.name]
            && selection.choice ? arcanaChoiceCandidates(entries, selection.choice) : undefined
          const descriptionEntry = arcanaChoiceEntry ?? currentEntry
          const descriptionName = arcanaChoiceEntry ? displayName(arcanaChoiceEntry.name) : selectedName
          const showFeatActionControls = !!currentEntry && FEAT_ACTION_CONTROLS.has(currentEntry.name)
            && !!activeFeatsNamed(c, currentEntry.name).length
          const showWrathRoll = currentEntry?.name === 'Wrath of the Hold' && !!activeFeatsNamed(c, currentEntry.name).length
          const showRevivifyingMutagen = c.systems.includes('pf2e') && currentEntry?.name === 'Revivifying Mutagen'
            && !!activeFeatsNamed(c, currentEntry.name).length
          const showConsumeFlesh = c.systems.includes('sf2e') && currentEntry?.name === 'Consume Flesh'
            && !!activeFeatsNamed(c, currentEntry.name).length
          const showRegurgitateMutagen = c.systems.includes('pf2e') && currentEntry?.name === 'Regurgitate Mutagen'
            && !!activeFeatsNamed(c, currentEntry.name).length
          const showNumbingSpice = c.systems.includes('pf2e') && currentEntry?.name === 'Numbing Spice Exhalation'
            && !!activeFeatsNamed(c, currentEntry.name).length
          const showTreehealerRoll = c.systems.includes('pf2e') && currentEntry?.name === 'Treehealer'
            && !!activeFeatsNamed(c, currentEntry.name).length
          const showBattlePrayerRoll = c.systems.includes('pf2e') && currentEntry?.name === 'Battle Prayer'
            && !!activeFeatsNamed(c, currentEntry.name).length
          const showPiercingDoom = c.systems.includes('pf2e') && currentEntry?.name === 'Piercing Doom'
            && !!activeFeatsNamed(c, currentEntry.name).length
          const showInscribedBlast = c.systems.includes('pf2e') && currentEntry?.name === 'Inscribed Blast' && !!activeFeatsNamed(c, currentEntry.name).length
          const showCoreCannon = c.systems.includes('pf2e') && currentEntry?.name === 'Core Cannon' && !!activeFeatsNamed(c, currentEntry.name).length
          const showAlterationArray = c.systems.includes('sf2e') && currentEntry?.name === 'Alteration Array' && !!activeFeatsNamed(c, currentEntry.name).length
          const showNaniteWave = c.systems.includes('sf2e') && currentEntry?.name === 'Nanite Wave' && !!activeFeatsNamed(c, currentEntry.name).length
          const showCorrosiveArray = c.systems.includes('sf2e') && currentEntry?.name === 'Corrosive Array' && !!activeFeatsNamed(c, currentEntry.name).length
          const tattooRune = c.systems.includes('pf2e') && currentEntry?.name === 'Runic Tattoo' && activeFeatsNamed(c, currentEntry.name).length
            ? RUNESMITH_RUNES.find(rune => rune.name === selection?.choice) : undefined
          const showAcidicSpitRoll = c.systems.includes('sf2e') && currentEntry?.name === 'Acidic Spit'
            && !!activeFeatsNamed(c, currentEntry.name).length
          const showDisruptQiRoll = c.systems.includes('pf2e') && currentEntry?.name === 'Disrupt Qi'
          const showTenthLifeRoll = c.systems.includes('sf2e') && currentEntry?.name === 'Tenth Life'
            && !!activeFeatsNamed(c, currentEntry.name).length
          const solarDamage = c.systems.includes('sf2e') && currentEntry
            && ['Black Hole', 'Supernova', 'Plasma Ejection', 'Constellation Vortex', 'Big Bang', 'Singularity'].includes(currentEntry.name)
            && activeFeatsNamed(c, currentEntry.name).length ? currentEntry.name : undefined
          const perfectlyAttuned = !!solarDamage && c.solarianAttunement !== 'Unattuned' && activeFeatsNamed(c, 'Perfectly-Attuned').length > 0
          const attunedTo = (kind: 'Graviton' | 'Photon') => perfectlyAttuned || (c.solarianAttunement ?? 'Graviton') === kind
          const access = currentEntry ? featAccess(c, currentEntry) : undefined
          const ambiguous = new Set(sources.map((entry) => String(entry.data.prerequisite ?? ''))).size > 1
          const ruleGranted = activeFeatsNamed(c, current).some(feat => feat.slot === s.key)
            && (homebrewDedication(s.key)?.name === current || s.key === 'class:2:0' && s.grantedFeat === current)
          const prerequisites = ambiguous && !ruleGranted ? { missing: [], manual: [`Verify source version of ${current}`] }
            : undefined
          const picksType = s.category === 'archetype'
          const popup = !!onSearch || picksType
          const multiclassOnly = s.grantedBy === 'Multitalented' || s.grantedBy === 'Eldritch Trickster' || s.grantedBy === 'Ancient Elf'
          const type = multiclassOnly ? 'dedication'
            : search[`${s.key}:type`] || (currentEntry ? (isDedication(currentEntry) ? 'dedication' : 'archetype') : 'archetype')
          const open = search[`${s.key}:open`] === '1'
          const keyAbilities = open && picksType && type === 'dedication'
            ? (search[`${s.key}:keyAbilities`] ?? '').split(',').filter(Boolean) : []
          const systemChoice = search[`${s.key}:system`]
          const dedicationSystem = open && picksType && type === 'dedication' && (systemChoice === 'pf2e' || systemChoice === 'sf2e')
            ? systemChoice : undefined
          const classEntries = keyAbilities.length ? entries.filter(entry => entry.kind === 'class' && !entry.deleted) : []
          const lazy = !!onSearch && !open
          const slotQuery = (open ? search[`${s.key}:query`] ?? '' : '').trim().toLowerCase()
          const investigatorLessonSkills = s.grantedBy === "Investigator's Skillful Lessons"
            ? investigatorSkillfulLessonSkills(c, entries, s.level) : undefined
          const skill = s.category === 'skill' && open ? search[`${s.key}:skill`] ?? '' : ''
          const suggestible = ['general', 'skill'].includes(s.category)
          const matchesEntry = (entry: ContentEntry) => matches(entry, slotQuery,
            suggestible ? [...(suggestions.get(entry.name) ?? []), ...(synergies.get(entry.name) ?? [])] : undefined)
          const meetsOnly = open && getSettings().featPickerEligibleOnly
          const variantCache = new Map<string, FeatOption[]>()
          const variantsFor = (entry: ContentEntry) => {
            let variants = variantCache.get(entry.id)
            if (!variants) {
              variants = cachedOptionsFor(entry, s, skill)
                .filter(variant => (matchesEntry(entry) || variant.label.toLowerCase().includes(slotQuery))
                  && (!meetsOnly || variant.prerequisites.missing.length === 0
                    && (!variant.access || variant.access.automatic || variant.access.approved)))
              variantCache.set(entry.id, variants)
            }
            return variants
          }
          const options = lazy ? [] : (pickerEligibility
            ? pickerEligibility(s, dedicationSystem) : eligibleFeats(entries, c, s, { includeUnmetPrerequisites: true, system: dedicationSystem })).filter((o) =>
            matchesSkill(o, skill, featsByName)
            && (classArchetype !== 'Warrior of Legend' || s.category !== 'class' || s.grantedFeat || (s.displayCategory === 'archetype'
              ? isClassArchetypeFeat(o) : !isClassArchetypeFeat(o)))
            && (classArchetype !== 'Avenger' || s.category !== 'class' || s.grantedFeat || (s.displayCategory === 'archetype'
              ? o.id === 'homebrew:dervish-dance-avenger' : o.id !== 'homebrew:dervish-dance-avenger'))
            && (!picksType || (type === 'dedication') === isDedication(o))
            && (!keyAbilities.length || matchesKeyAbilities(dedicationKeyAbilities(o, classEntries), keyAbilities))
            && (meetsOnly ? variantsFor(o).length > 0 : matchesEntry(o) || variantsFor(o).length > 0)
            && (!skill || o.name !== 'Skill Training' || cachedOptionsFor(o, s, skill).length > 0))
          const sortValue = search[`${s.key}:sort`]
          const sort = sortValue === 'name' || sortValue === 'level' || sortValue === 'level-desc' ? sortValue
            : picksType && type === 'dedication' ? 'name' : suggestible ? 'suggested' : 'level'
          const optionLevels = new Map<string, number>()
          const byLevel = (option: ContentEntry) => {
            let level = optionLevels.get(option.id)
            if (level === undefined) {
              level = featSelectionLevel(option, c, entries, s.category, s)
              optionLevels.set(option.id, level)
            }
            return level
          }
          const orderedOptions = popup || suggestible ? sortPickerOptions(options, sort === 'name' ? 'name' : sort === 'level-desc' ? 'level-desc' : 'level',
            option => displayName(option.name), byLevel) : options
          if (sort === 'suggested') orderedOptions.sort((a, b) =>
            Number(suggestions.has(b.name) || synergies.has(b.name)) - Number(suggestions.has(a.name) || synergies.has(a.name)))
          const shown = popup ? orderedOptions.slice(0, Number(search[`${s.key}:limit`]) || INITIAL_PICKER_PAGE) : orderedOptions
          const names = new Set<string>()
          const sourceVariants = new Set<string>()
          for (const option of options) {
            if (names.has(option.name) && (option.traits.some(trait => trait.toLowerCase() === 'skill')
              || options.some(candidate => candidate.name === option.name && candidate.id.startsWith('homebrew:gunslinger-')))) sourceVariants.add(option.name)
            names.add(option.name)
          }
          const optionsByLevel = new Map<number, FeatOption[]>()
          const suggested: FeatOption[] = []
          const paired: FeatOption[] = []
          const suggestedValues = new Set<string>()
          const pairedValues = new Set<string>()
          for (const option of shown) {
            if (suggestible && synergies.has(option.name)) {
              for (const variant of variantsFor(option)) {
                const key = JSON.stringify([variant.entry.id, variant.value, variant.label, variant.disabled])
                if (pairedValues.has(key)) continue
                pairedValues.add(key)
                paired.push(variant)
              }
              continue
            }
            if (suggestible && suggestions.has(option.name)) {
              for (const variant of variantsFor(option)) {
                const key = JSON.stringify([variant.entry.id, variant.value, variant.label, variant.disabled])
                if (suggestedValues.has(key)) continue
                suggestedValues.add(key)
                suggested.push(variant)
              }
              continue
            }
            const level = byLevel(option)
            const variants = variantsFor(option)
            const bucket = optionsByLevel.get(level)
            if (bucket) bucket.push(...variants)
            else optionsByLevel.set(level, [...variants])
          }
          const granted = isGrantedSlot(s.key)
          const training = selection && featTakenLevel(selection) <= c.level
            ? hellknightTrainingBenefit(c, selection.name, selection.choice) : undefined
          const extra = !standardKeys.has(s.key) && !granted
          const label = `L${String(row.level).padStart(2, '0')} ${LABEL[s.displayCategory ?? s.category]}`
          const grantSource = s.key === TORAG_BOON_FEAT_SLOT ? 'Torag boon'
            : s.key === 'class:2:0' && s.grantedBy === 'Avenger' && current === s.grantedFeat ? c.className
              : s.redundantFeat ? s.grantedBy : undefined
          const requiresAdoptedAncestry = s.category === 'general' && (s.grantedFeat === 'Adopted Ancestry'
            || ['Social Chameleon', 'Cultural Adaptability'].includes(s.grantedBy ?? ''))
          const emptyLabel = requiresAdoptedAncestry ? 'Adopted Ancestry ()'
            : grantSource ? `Empty (${grantSource})`
            : s.redundantFeat || s.grantedAncestry && !['Social Chameleon', 'Cultural Adaptability'].includes(s.grantedBy ?? '') ? `Empty (${s.grantedBy})`
              : s.grantedFeat === 'Canny Acumen' ? '- empty -' : s.grantedFeat || '- empty -'
          const lastSlot = slotCounts.get(`${s.category}:${s.level}`) === 1
          const classDedication = s.key === 'class:2:0' && !!s.grantedFeat
          const resetBloodragerChoice = classDedication && selection?.name === 'Bloodrager Dedication' && !!selection.choice
          const locked = !!houseDedication || classDedication
          const requiredGrant = s.key === 'skill:4:0' || s.key === 'class:2:bloodrager' || !!s.grantedFeat || !!s.redundantFeat || !!s.grantedAncestry || s.grantedBy === 'Versatile Racket' || s.grantedBy === 'Versatile Investigator' || s.grantedBy === "Investigator's Skillful Lessons" || s.grantedBy === 'Eldritch Trickster' || s.grantedBy === 'Order Explorer' || s.grantedBy === "Officer's Education" || s.grantedBy === "Mechanic's Ingenuity" || s.grantedBy === "Operative's Specialization" || s.grantedBy === 'Versatile Operative' || s.grantedBy === 'Versatile Thesis' || s.grantedBy === 'Sniper' || ['Social Chameleon', 'Cultural Adaptability'].includes(s.grantedBy ?? '') || s.grantedBy === 'Natural Performer' || s.grantedBy === 'Pitborn' || s.grantedBy === 'Captain Dedication' || s.grantedBy === 'Rogue Dedication' || s.grantedBy === 'Skill Mastery' || s.grantedBy === 'Scion of Many Planes' || s.grantedBy === 'Corpsefolk Scion' || s.grantedBy === 'In Another Life'
          const automaticOrderFeat = s.grantedBy === 'Order Explorer' && !!current
            && (() => {
              const eligible = eligibleFeats(entries, c, s)
              return eligible.length === 1 && eligible[0].name === current
            })()
          const optionLabel = (option: FeatOption) => sourceVariants.has(option.entry.name)
            ? `${option.label} (${option.entry.source === 'homebrew' ? 'Homebrew'
              : option.entry.systems.map(system => system === 'pf2e' ? 'PF2e' : 'SF2e').join('/')})` : option.label
          const popupOption = (option: FeatOption) => <li key={`${option.entry.id}:${option.value}`} className="picker-option-row">
            <button type="button" aria-label={`${label}: ${optionLabel(option)}`} disabled={option.disabled}
              className={option.entry.name === current ? 'active' : undefined}
              onClick={() => { choose(s.key, s.category, s.level, option.value, option.entry.id, dedicationSystem); onSearch?.(`${s.key}:open`, '') }}>
              {optionLabel(option)}
            </button>
            <EntryDescription character={c} name={`${displayName(option.entry.name)}${DOMAIN_FEATS.includes(option.entry.name) && option.choice ? ` (${option.choice})` : ''}`}
              entry={option.entry} choice={option.choice} entries={entries} buttonLabel="Details" className="picker-details" deferDetails
              displayLevel={byLevel(option.entry)}
              prerequisites={option.prerequisites} access={option.access}
              descriptionNote={option.entry.name === 'Elemental Wrath' ? 'House rule: grants Caustic Blast with its normal acid damage; no damage type selection.'
                : DOMAIN_FEATS.includes(option.entry.name) && option.choice
                  ? domainSpellDescription(c, entries, option.entry.name, option.choice)
                  : subclassDescription(option.entry.name, option.choice)} />
          </li>
          const popupOptions = (options: FeatOption[]) => {
            const groups = new Map<string, FeatOption[]>()
            for (const option of options) {
              const variants = groups.get(option.entry.id) ?? []
              variants.push(option)
              groups.set(option.entry.id, variants)
            }
            return [...groups].flatMap(([id, variants]) => {
              const entry = variants[0].entry
              const collapse = variants.length > 10 || variants.length > 1
                && ['Unconventional Weaponry', 'Adopted Ancestry'].includes(entry.name)
              return collapse ? [<li key={id}>
                <FeatVariantGroup autoOpen={!!slotQuery && !matchesEntry(entry)}
                  count={variants.length}
                  summary={<>{displayName(entry.name)} ({variants.length} choices)</>}
                  renderOptions={limit => variants.slice(0, limit).map(popupOption)} />
              </li>] : variants.map(popupOption)
            })
          }
          const rendered = (
            <Fragment key={s.key}>
            {heading}
            <li className={`feat-slot-row${multi && rowIndex > 0 && newLevel ? ' feat-level-start' : ''}`}>
              {houseDedication ? (
                <SelectedFeatDescription character={c} name={houseDedication.name} entry={currentEntry} entries={entries} className="feat-name"
                  slot={s} checkEntry={prerequisites ? undefined : currentEntry} checks={checks} deferCheck={deferSelectedChecks}
                  grantSource={'className' in houseDedication ? houseDedication.className
                    : houseDedication.setting === 'orcTattooedHistorian' ? 'Orc' : undefined}
                  prerequisites={prerequisites} access={access} deferDetails={!!onSearch} />
              ) : current ? (
                current === 'N/A' ? <span>N/A</span> : <>
                  {current === 'Poison Weapon' && c.systems.includes('pf2e') && !!activeFeatsNamed(c, 'Poison Weapon').length
                    && <PoisonWeaponCheckbox c={c} save={save} label="Poison Weapon active (feat)" />}
                  <SelectedFeatDescription character={c} name={descriptionName} entry={descriptionEntry}
                    choice={arcanaChoiceEntry ? undefined : selection?.choice} entries={entries} className="feat-name"
                    displayLevel={descriptionEntry && featSelectionLevel(descriptionEntry, c, entries, s.category, s)}
                    slot={s} checks={checks} deferCheck={deferSelectedChecks}
                    checkEntry={arcanaChoiceEntry ?? (prerequisites ? undefined : currentEntry)}
                    prerequisites={arcanaChoiceEntry ? undefined : prerequisites}
                    access={descriptionEntry ? featAccess(c, descriptionEntry) : access}
                    grantSource={arcanaChoiceEntry ? CLASS_FEAT_GRANTS[selection!.name] === 'Cleric' ? undefined : selection?.name : grantSource}
                    deferDetails={!!onSearch}
                    buttonActions={training?.actions} hideButtonActions={!!solarDamage || showFeatActionControls || showWrathRoll || showRevivifyingMutagen || showConsumeFlesh || showRegurgitateMutagen || showTreehealerRoll || showBattlePrayerRoll || showPiercingDoom || showAcidicSpitRoll || showTenthLifeRoll || showDisruptQiRoll || showInscribedBlast || showCoreCannon || showAlterationArray || showNaniteWave || showCorrosiveArray || !!selection && current === 'Whirling Throw' && c.systems.includes('pf2e') && featTakenLevel(selection) <= c.level}
                    descriptionNote={selection?.name === 'Mutantest Goblin' && selection.choice ? MUTANTEST_NOTES[selection.choice]
                      : selection?.name === 'Elemental Wrath' ? 'House rule: grants Caustic Blast with its normal acid damage; no damage type selection.'
                      : selection?.choice && DOMAIN_FEATS.includes(selection.name)
                        ? domainSpellDescription(c, entries, selection.name, selection.choice)
                        : subclassDescription(selection?.name ?? '', selection?.choice)} />
                  {showFeatActionControls && <FeatActionControls c={c} entries={entries} save={save} entry={currentEntry} />}
                  {showFeatActionControls && currentEntry?.name === 'Torch Goblin' && c.systems.includes('pf2e')
                    && <input type="checkbox" aria-label="Torch Goblin active" checked={isFeatEffectActive(c, 'Torch Goblin')}
                      onChange={event => save(featEffectChange(c, 'Torch Goblin', event.target.checked))} />}
                  {showFeatActionControls && currentEntry?.name === 'Come and Get Me' && c.systems.includes('pf2e')
                    && <input type="checkbox" aria-label="Come and Get Me active (feat)" checked={isFeatEffectActive(c, 'Come and Get Me')}
                      disabled={!c.raging && !isFeatEffectActive(c, 'Come and Get Me')}
                      onChange={event => save(featEffectChange(c, 'Come and Get Me', event.target.checked))} />}
                  {(current === 'Desperate Wrath' || descriptionEntry?.name === 'Desperate Wrath') && c.systems.includes('pf2e')
                    && !!activeFeatsNamed(c, 'Desperate Wrath').length
                    && <input type="checkbox" aria-label="Desperate Wrath active (feat)" checked={isFeatEffectActive(c, 'Desperate Wrath')}
                      disabled={!c.raging && !isFeatEffectActive(c, 'Desperate Wrath')}
                      onChange={event => save(featEffectChange(c, 'Desperate Wrath', event.target.checked))} />}
                  {(current === 'Scars of Steel' || descriptionEntry?.name === 'Scars of Steel') && c.systems.includes('pf2e')
                    && !!activeFeatsNamed(c, 'Scars of Steel').length
                    && <span className="focus-tracker" role="group"
                      aria-label={`${c.dailyFeatUses?.['Scars of Steel'] ? 0 : 1} of 1 Scars of Steel uses remaining`}>
                      <button type="button" className="focus-point"
                        aria-label={`${c.dailyFeatUses?.['Scars of Steel'] ? 'Restore' : 'Spend'} Scars of Steel use 1`}
                        title={`${c.dailyFeatUses?.['Scars of Steel'] ? 'Restore' : 'Spend'} Scars of Steel use 1`}
                        aria-pressed={!c.dailyFeatUses?.['Scars of Steel']}
                        onClick={() => save({ dailyFeatUses: { ...c.dailyFeatUses, 'Scars of Steel': !c.dailyFeatUses?.['Scars of Steel'] } })} />
                    </span>}
                  {current === 'Telluric Power' && c.systems.includes('pf2e') && !!activeFeatsNamed(c, current).length
                    && <input type="checkbox" aria-label="Telluric Power active (feat)" checked={isFeatEffectActive(c, current)}
                      onChange={event => save(featEffectChange(c, current, event.target.checked))} />}
                  {current === 'Whirling Throw' && c.systems.includes('pf2e') && selection
                    && featTakenLevel(selection) <= c.level && <WhirlingThrowRoll c={c} />}
                  {currentEntry?.name === 'Tetrodotoxic Beak' && c.systems.includes('sf2e')
                    && !!activeFeatsNamed(c, currentEntry.name).length && <EntryDescription name="Toxic Tear"
                      className="feat-name" buttonActions="Single Action" entry={{ ...currentEntry,
                        id: 'sf2e:action:toxic-tear', name: 'Toxic Tear', level: 0, traits: ['Poison'],
                        description: 'Frequency once per round. Make a beak Strike against a grabbed, helpless, prone, or restrained creature. On a hit, the persistent poison damage increases to 1d4 per weapon damage die.',
                        data: { actions: 'Single Action', url: 'https://2e.aonsrd.com/actions/265-toxic-tear' } }} />}
                  {currentEntry?.name === 'All-Grabber Stance' && c.systems.includes('sf2e')
                    && !!activeFeatsNamed(c, currentEntry.name).length && <EntryDescription name="Hug the World"
                      className="feat-name" buttonActions="Three Actions" entry={{ ...currentEntry,
                        id: 'sf2e:action:hug-the-world', name: 'Hug the World', level: 0, traits: ['Attack'],
                        description: 'While All-Grabber Stance is active, Grapple or make a lashing limb Strike against each enemy within reach. Each attack counts toward your multiple attack penalty, but the penalty increases only after all attacks. If you enter the stance with three actions, you can immediately Hug the World.',
                        data: { actions: 'Three Actions', url: 'https://2e.aonsrd.com/actions/242-hug-the-world' } }} />}
                  {showWrathRoll && <DamageRoll name="Wrath of the Hold" actions="Two Actions" toggleResult
                    showFormula preserveDamage resultOnButton omitDamageLabel
                    {...wrathDcProps(c, entries)}
                    damage={{ label: 'Damage', dice: 4 + Math.floor((c.level - 8) / 2), sides: 6, type: 'spirit' }} />}
                  {showRevivifyingMutagen && <DamageRoll name="Revivifying Mutagen" actions="Single Action" toggleResult
                    damage={{ label: 'Healing', dice: Math.floor(c.level / 2), sides: 6, type: 'HP' }} />}
                  {showConsumeFlesh && <DamageRoll name="Consume Flesh" actions="Single Action" toggleResult showFormula preserveDamage resultOnButton omitDamageLabel
                    damage={{ label: 'Healing', dice: c.level, sides: 6, type: '', hideLabel: true }} />}
                  {showRegurgitateMutagen && <DamageRoll name="Regurgitate Mutagen" actions="Single Action" toggleResult showFormula preserveDamage resultOnButton omitDamageLabel
                    damage={{ label: 'Damage', dice: Math.floor(c.level / 2), sides: 6, type: 'acid' }} />}
                  {showNumbingSpice && <DamageRoll name="Numbing Spice Exhalation" actions="Single Action" toggleResult showFormula preserveDamage resultOnButton omitDamageLabel
                    damage={{ label: 'Damage', dice: Math.floor(c.level / 2), sides: 6, type: 'fire' }} />}
                  {showTreehealerRoll && <TreehealerRoll />}
                  {showBattlePrayerRoll && <BattlePrayerRoll c={c} entries={entries} />}
                  {showPiercingDoom && <DamageRoll name="Piercing Doom" actions="Two Actions" toggleResult
                    disabled={conditionValue(c, 'doomed') < 2}
                    damage={{ label: 'Additional damage on a successful melee Strike', dice: 1, sides: 10, type: 'void' }} />}
                  {showInscribedBlast && <>
                    <DamageRoll name="Inscribed Blast" actions="Reaction" disabled={!!c.inscribedBlastUsed}
                      onRoll={() => save({ inscribedBlastUsed: true })}
                      damage={{ label: 'Damage', dice: 2 + (c.level >= 10 ? Math.floor((c.level - 5) / 5) : 0), sides: 4, type: 'force' }} />
                    <button type="button" aria-label="Inscribed Blast uses" title="Click to toggle runes intact or faded"
                      onClick={() => save({ inscribedBlastUsed: !c.inscribedBlastUsed })}>{c.inscribedBlastUsed ? 0 : 1}/1</button>
                  </>}
                  {tattooRune && <details className="character-subsection">
                    <summary>{tattooRune.name}{c.runicTattooFaded ? ' (faded)' : ''}</summary>
                    <small>{[`Rune ${tattooRune.level}`, ...tattooRune.traits, tattooRune.usage].filter(Boolean).join(' · ')}</small>
                    <p style={{ whiteSpace: 'pre-line' }}>{tattooRune.description}</p>
                    <button type="button" aria-label="Runic Tattoo invoked"
                      title="Invoke the tattoo; it stays faded until your next daily preparations"
                      onClick={() => save({ runicTattooFaded: !c.runicTattooFaded })}>{c.runicTattooFaded ? 'Faded' : 'Invoke'}</button>
                  </details>}
                  {showCoreCannon && <>
                    <button type="button" className="spell-action-button" aria-label="Core Cannon transform"
                      disabled={!c.coreCannonActive && !!c.coreCannonUsed}
                      title={c.coreCannonActive ? 'Interact to revert to standard form' : 'Transform into cannon form'}
                      onClick={() => save(c.coreCannonActive ? { coreCannonActive: false } : { coreCannonActive: true, coreCannonUsed: true })}>
                      {c.coreCannonActive ? 'Revert' : <ActionIcon actions="Two Actions" showOther />}
                    </button>
                    <button type="button" aria-label="Core Cannon uses" title="Click to toggle daily use"
                      onClick={() => save({ coreCannonUsed: !c.coreCannonUsed })}>{c.coreCannonUsed ? 0 : 1}/1</button>
                  </>}
                  {showAlterationArray && <AlterationArrayControls c={c} save={save} />}
                  {showNaniteWave && <DamageRoll name="Nanite Wave" actions="Two Actions" toggleResult
                    damage={{ label: 'Damage', dice: 3 + Math.max(0, Math.floor((c.level - 6) / 2)), sides: 6, type: 'bludgeoning' }} />}
                  {showCorrosiveArray && <DamageRoll name="Corrosive Array" actions="Two Actions" toggleResult
                    damage={{ label: 'Damage', dice: 3 + Math.max(0, Math.floor((c.level - 12) / 4)), sides: 6, type: 'acid' }} />}
                  {showAcidicSpitRoll && <DamageRoll name="Acidic Spit" actions="Two Actions" toggleResult
                    damage={{ label: 'Damage', dice: c.level >= 16 ? 11 : 8, sides: 6, type: 'acid' }} />}
                  {showDisruptQiRoll && <DamageRoll name="Disrupt Qi" actions="Two Actions" toggleResult
                    damage={{ label: 'Persistent damage', dice: c.level >= 18 ? 3 : 2, sides: 6, type: 'persistent void' }} />}
                  {showTenthLifeRoll && <DamageRoll name="Tenth Life" actions="Reaction" toggleResult
                    damage={{ label: 'Healing', dice: 6, sides: 8, bonus: Math.floor(c.level / 2), type: 'HP' }} />}
                  {solarDamage === 'Black Hole' && <DamageRoll name="Black Hole" actions="Two Actions" toggleResult
                    disabled={!attunedTo('Graviton')}
                    damage={{ label: 'Damage', dice: Math.floor(c.level / 2), sides: 8, type: 'bludgeoning' }} />}
                  {solarDamage === 'Supernova' &&
                    <MultipleDamageRoll name="Supernova" actions="Two Actions"
                      disabled={!attunedTo('Photon')}
                      damages={([15, 30] as const).map(distance => ({
                        label: `${distance}-foot damage`, dice: c.level, sides: distance === 15 ? 8 : 6, type: 'fire' }))} />}
                  {solarDamage === 'Plasma Ejection' &&
                    <MultipleDamageRoll name="Plasma Ejection" actions="Two Actions"
                      disabled={c.solarianAttunement === 'Unattuned'}
                      damages={[{ label: 'Damage', dice: Math.floor(c.level / 2) + 1,
                        sides: c.solarianAttunement === 'Photon' || perfectlyAttuned ? 8 : 6, type: 'fire' },
                      { label: 'Critical failure persistent damage', dice: 1, sides: 8, type: 'electricity' }]} />}
                  {solarDamage === 'Constellation Vortex' && <ConstellationVortexRoll c={c} entries={entries} />}
                  {solarDamage === 'Big Bang' &&
                    <MultipleDamageRoll name="Big Bang" actions="Three Actions"
                      disabled={!attunedTo('Photon')}
                      damages={[{ label: 'Damage', dice: c.level - 4, sides: 6, type: 'fire' },
                        { label: 'Failure persistent damage', dice: 2, sides: 6, type: 'fire' },
                        { label: 'Critical failure persistent damage', dice: 4, sides: 6, type: 'fire' }]} />}
                  {solarDamage === 'Singularity' && <DamageRoll name="Singularity" actions="Three Actions" toggleResult
                    disabled={!attunedTo('Graviton')}
                    damage={{ label: 'Damage', dice: 10 + 2 * Math.floor((c.level - 14) / 2), sides: 8, type: 'void' }} />}
                </>
              ) : popup ? (
                <button type="button" className="feat-name feat-picker-button" aria-label={`${label} feat`} aria-haspopup="dialog" aria-expanded={open}
                  onClick={() => onSearch?.(`${s.key}:open`, '1')}>
                  {current || emptyLabel}
                </button>
              ) : <select aria-label={`${label} feat`} value={current}
                onChange={(e) => choose(s.key, s.category, s.level, e.target.value)}>
                <option value="">{emptyLabel}</option>
                {(s.category === 'ancestry' || s.key === 'skill:4:0') && <option value="N/A">N/A</option>}
                {suggested.length > 0 && <optgroup label="Suggested prerequisites">
                  {suggested.sort((a, b) => displayName(a.entry.name).localeCompare(displayName(b.entry.name)) || a.label.localeCompare(b.label))
                    .map(option => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
                </optgroup>}
                {paired.length > 0 && <optgroup label="Suggested combinations">
                  {paired.map(option => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
                </optgroup>}
                {[...optionsByLevel].sort(([a], [b]) => a - b).map(([level, levelOptions]) => (
                  <optgroup key={level} label={`L${String(level).padStart(2, '0')}`}>
                    {levelOptions.map((option) => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
                  </optgroup>
                ))}
              </select>}
              {popup && open && (
                <PickerDialog label={`${label} feat picker`} searchLabel={`Search ${label} feats`} query={search[`${s.key}:query`] ?? ''}
                  onClose={() => onSearch?.(`${s.key}:open`, '')} onQuery={query => {
                          onSearch?.(`${s.key}:query`, query)
                          onSearch?.(`${s.key}:limit`, '')
                        }}>
                    <label>Sort by{' '}<select aria-label={`Sort ${label} feats by`} value={sort} onChange={event => {
                      onSearch?.(`${s.key}:sort`, event.target.value)
                      onSearch?.(`${s.key}:limit`, '')
                    }}>
                      {suggestible && <option value="suggested">Suggested</option>}
                      <option value="name">Alphabetical</option>
                      <option value="level">Level (lowest first)</option>
                      <option value="level-desc">Level (highest first)</option>
                    </select></label>
                    <label><input type="checkbox" checked={meetsOnly} onChange={event => {
                      updateSettings({ featPickerEligibleOnly: event.target.checked })
                      onSearch?.(`${s.key}:limit`, '')
                    }} /> Has Access / Meets Prerequisites</label>
                    {s.category === 'skill' && <label>Skill{' '}
                      <select aria-label={`Filter ${label} feats by skill`} value={skill} onChange={event => {
                        onSearch?.(`${s.key}:skill`, event.target.value)
                        onSearch?.(`${s.key}:limit`, '')
                      }}>
                        <option value="">All skills</option>
                        {(investigatorLessonSkills ?? statDefs(c).filter(stat => stat.kind === 'skill').map(stat => stat.name).concat('Lore'))
                          .sort((a, b) => a.localeCompare(b)).map(name => <option key={name}>{name}</option>)}
                      </select>
                    </label>}
                    {picksType && !multiclassOnly && <div className="feat-type-tabs" role="tablist">
                      {([['archetype', 'Archetype'], ['dedication', 'Dedication']] as const).map(([value, text]) => (
                        <button key={value} type="button" role="tab" aria-selected={type === value} className={type === value ? 'active' : undefined}
                          onClick={() => onSearch?.(`${s.key}:type`, value)}>{text}</button>
                      ))}
                    </div>}
                    {picksType && type === 'dedication' && <SpellTraitFilter label="Key ability" title="Key Abilities"
                      selected={keyAbilities} traits={KEY_ABILITY_OPTIONS} onChange={values => {
                        onSearch?.(`${s.key}:keyAbilities`, values.join(','))
                        onSearch?.(`${s.key}:limit`, '')
                      }} />}
                    {picksType && type === 'dedication' && <GearSystemFilter value={dedicationSystem ?? 'both'} onChange={system => {
                      onSearch?.(`${s.key}:system`, system)
                      onSearch?.(`${s.key}:limit`, '')
                    }} />}
                    <ul className="feat-modal-list">
                      <li><button type="button" aria-label={`${label} clear`} onClick={() => { choose(s.key, s.category, s.level, ''); onSearch?.(`${s.key}:open`, '') }}>{emptyLabel}</button></li>
                      {(s.category === 'ancestry' || s.key === 'skill:4:0' || picksType && s.grantedBy !== 'Eldritch Trickster') && <li><button type="button" aria-label={`${label} N/A`} onClick={() => { choose(s.key, s.category, s.level, 'N/A'); onSearch?.(`${s.key}:open`, '') }}>N/A</button></li>}
                      {sort === 'suggested' && <>
                        {suggested.length > 0 && <><li className="feat-modal-level">Suggested prerequisites</li>{popupOptions(suggested)}</>}
                        {paired.length > 0 && <><li className="feat-modal-level">Suggested combinations</li>{popupOptions(paired)}</>}
                      </>}
                      {sort === 'name' ? popupOptions(shown.flatMap(variantsFor))
                        : sort === 'suggested' ? [...optionsByLevel].sort(([a], [b]) => a - b).map(([level, levelOptions]) => [
                          <li key={`l${level}`} className="feat-modal-level">L{String(level).padStart(2, '0')}</li>,
                          ...popupOptions(levelOptions),
                        ]) : [...new Set(shown.map(byLevel))].map(level => [
                          <li key={`l${level}`} className="feat-modal-level">L{String(level).padStart(2, '0')}</li>,
                          ...popupOptions(shown.filter(option => byLevel(option) === level).flatMap(variantsFor)),
                        ])}
                    </ul>
                    {!options.length && <small role="status">No matching feats.</small>}
                    {options.length > shown.length && (
                      <button type="button" onClick={() => onSearch?.(`${s.key}:limit`, String(shown.length + PAGE))}>Show more ({options.length - shown.length} left, or use search)</button>
                    )}
                </PickerDialog>
              )}
              {featIndex >= 0 && !(classDedication && selection.name.toLowerCase() === 'warrior of legend dedication')
                && (!selection.choice || selectedChoices === undefined || selection.name === 'Favored Terrain'
                || ['Bone Magic', 'Reinforced Skeleton'].includes(selection.name)
                || selection.name === 'Lizardfolk Lore' && !selectedChoices.includes(selection.choice)
                || DOMAIN_FEATS.includes(selection.name) && !selectedChoices.some(choice => choice.toLowerCase() === selection.choice?.trim().toLowerCase())
                || selection.name === 'Mercy' && !selectedChoices.includes(selection.choice)
                || ORDER_TRAINING_FEATS.includes(selection.name) && !selectedChoices.includes(selection.choice)
                || selection.name === 'Technomagical Scrapper' && !selectedChoices.includes(selection.choice)
                || ['Versatile Technomancer', 'Cross-platform Application', 'Advanced Cross-platform Application']
                  .includes(selection.name) && !!selection.choice && !selectedChoices?.includes(selection.choice))
                && <FeatChoice c={c} entries={entries} save={save} index={featIndex} />}
              {selection?.name === 'Widespread Fascination' && selection.choice
                && !widespreadFascinationOptions(c, entries, selection)
                  .some(entry => entry.name === selection.choice || entry.data.grants_focus_spells === selection.choice)
                && <small role="status">Saved Widespread Fascination choice is unavailable. Select a different grim fascination.</small>}
              {access && !access.automatic && !access.approved && <div className="feat-access-controls">
                <small>Access: {access.requirement}</small>
                {!access.automatic && currentEntry && <label>
                  <input type="checkbox" aria-label={`GM approved access: ${currentEntry.name}`} checked={access.approved}
                    onChange={(event) => save({ featAccessOverrides: event.target.checked
                      ? [...new Set([...(c.featAccessOverrides ?? []), currentEntry.id])]
                      : c.featAccessOverrides?.filter(id => id !== currentEntry.id) })} /> Approve access
                </label>}
              </div>}
              {!automaticOrderFeat && !(s.category === 'class' && s.displayCategory === 'archetype' && !current && !s.grantedFeat) && <button type="button" aria-label={resetBloodragerChoice
                ? 'Clear Bloodrager Dedication tradition'
                : classDedication
                ? `${label}${s.displayCategory === 'archetype' ? '' : ' dedication'} required by class archetype`
                : locked ? `${label} slot is granted by a house rule`
                : lastSlot || requiredGrant ? `Clear ${label} feat selection`
                : `Remove ${label}${extra ? ' extra' : ''} feat slot ${s.key.split(':')[2]}`}
                title={resetBloodragerChoice ? 'Clear tradition' : classDedication ? 'Required by class archetype' : locked ? 'Granted by a house rule' : lastSlot || requiredGrant ? 'Clear selection' : 'Remove slot'}
                disabled={!resetBloodragerChoice && (locked || !current && !extra && (lastSlot || requiredGrant))}
                onClick={() => {
                  if (resetBloodragerChoice) confirmRemoval(`Bloodrager Dedication tradition "${selection.choice}"`,
                    () => save({ feats: c.feats.map((feat, index) => index === featIndex ? { ...feat, choice: undefined } : feat) }))
                  else removeSlot(s, extra)
                }}>−</button>}
              {!(s.category === 'class' && s.displayCategory === 'archetype' && !current && !s.grantedFeat) && <button type="button" aria-label={`Add ${label} feat slot`}
                onClick={() => addSlot(s.category, row.level)}>+</button>
              }
            </li>
            </Fragment>
          )
          if (!open && rowCacheKey) closedRowCache?.set(rowCacheKey, rendered)
          return rendered
        })}
      </ul>
      {aboveLevel.length > 0 && (
        <small>Some feats sit in slots above your current level: {aboveLevel.map((f) => displayName(f.name)).join(', ')}</small>
      )}
    </Wrapper>
  )
}
