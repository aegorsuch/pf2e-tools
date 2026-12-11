import { useMemo, useState } from 'react'
import { abilityMod, activeFeatsNamed, featTakenLevel, ranksAt, type SectionProps } from './builder'
import { confirmRemoval } from './confirmRemoval'
import { EntryDescription } from './EntryDescription'
import { SearchableSelect } from './SearchableSelect'
import { contentAccessGranted, featRarity } from './featAccess'
import { setBombEquipmentQty, upgradeGradedEntry } from './gradedItems'
import { activeFamiliarAbilities } from './familiarAbilities'
import { archetypeAlchemyLimit, dailyCraftingOptions, dailyCraftingSources, dailyPreparationCount } from './dailyCrafting'
import { PreparedItemCounter } from './DailyCraftingSection'
import { untypedEnergyPotion } from './potions'
import { energyMutagenType } from './energyMutagen'
import { bombSnareAliases, bombSnareVariants, snareBatchCount, updateSnareBatches } from './bombSnares'
import { collapseFormulaGrades, formulaGrants, formulaKey as key, gadgetBaseName, gadgetLimits, isAlchemicalFormula, isAlchemistFieldFormula, isCauldronConsumable, isGadget, isGrenade, isInvestigatorAlchemyFormula, isMunitionsAmmunition, knownFormulas, munitionsFormulaOptions, munitionEquipment, preciousMunitions, preparationFormulas, STANDARD_SNARE_FORMULAS, updateFormulaChoice } from './formulas'
import type { Character, ContentEntry } from './types'

function availableFormulas(c: Character, list: ContentEntry[]) {
  return collapseFormulaGrades([...new Map(list.filter(item => !energyMutagenType(item.name))
    .map(item => [key(item.name), item])).values()])
    .filter(item => isGadget(item) || contentAccessGranted(c, item) || c.gearAccessOverrides?.includes(item.id))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function FormulaSearch({ c, items, knownKeys, allowRestricted, save }: {
  c: Character; items: ContentEntry[]; knownKeys: Set<string>; allowRestricted: boolean; save: SectionProps['save']
}) {
  const [query, setQuery] = useState('')
  const q = key(query)
  const restricted = new Set(STANDARD_SNARE_FORMULAS.map(key))
  const matches = q.length < 2 ? [] : availableFormulas(c, items.filter(item => key(item.name).includes(q) && !knownKeys.has(key(item.name))
    && (allowRestricted || !restricted.has(key(item.name))))).slice(0, 40)
  return <>
    <label>Search formulas <input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
    {q.length >= 2 && <ul>{matches.map(item => <li key={item.id}>
      <EntryDescription name={item.name} entry={item} deferDetails />{' '}
      <button type="button" className="icon-button" aria-label={`Add ${item.name} formula`}
        title={`Add ${item.name} formula`} onClick={() => {
        if (!knownKeys.has(key(item.name))) save({ formulas: [...(c.formulas ?? []), item.name] })
        setQuery('')
      }}>+</button>
    </li>)}</ul>}
    {q.length >= 2 && !matches.length && <small role="status">No matching formulas.</small>}
  </>
}

function poolLimits(c: Character, entries: ContentEntry[], grenades?: number) {
  const snared = c.feats.some(feat => feat.name === 'Snarecrafter Dedication' && featTakenLevel(feat) <= c.level)
  const crafting = snared ? ranksAt(c, entries) : {}
  const craftRank = Math.max(crafting.Crafting ?? 0, c.className === 'Ranger' ? crafting.Survival ?? 0 : 0)
  const plentiful = c.feats.some(feat => feat.name === 'Plentiful Snares' && featTakenLevel(feat) <= c.level)
  return {
    alchemist: c.className === 'Alchemist' && c.systems.includes('pf2e')
      ? Math.max(archetypeAlchemyLimit(c, entries) ?? 0, (c.feats.some(feat => feat.name === 'Advanced Efficient Alchemy' && featTakenLevel(feat) <= c.level)
        ? c.level >= 16 ? 10 : 8
        : c.feats.some(feat => feat.name === 'Efficient Alchemy' && featTakenLevel(feat) <= c.level) ? 6 : 4)
        + abilityMod(c.abilities.int) + Number(activeFamiliarAbilities(c, entries).includes('Extra Alchemy')))
      : undefined,
    snare: snared ? (craftRank >= 4 ? 8 : craftRank >= 3 ? 6 : 4) * (plentiful ? 2 : 1) : undefined,
    grenade: grenades,
  }
}
const FIELD_CATEGORY: Record<string, string> = { Bomber: 'Bombs', Chirurgeon: 'Healing', Mutagenist: 'Mutagens', Toxicologist: 'Poisons' }
export const categoryOf = (formula: { name: string; source: string }, entry?: ContentEntry) => {
  if (formula.source === 'Munitions Crafter' || formula.source === 'Precious Munitions') return 'Munitions'
  if (formula.source === 'Gadget Specialist' || entry && isGadget(entry)) return 'Gadgets'
  const traits = new Set((entry?.traits ?? []).map(trait => key(trait)))
  if (traits.has('oil')) return 'Oils'
  if (traits.has('potion')) return 'Potions'
  return traits.has('snare') ? 'Snares' : traits.has('grenade') ? 'Grenades' : traits.has('bomb') ? 'Bombs' : (traits.has('mutagen') || /mutagen/i.test(formula.name)) ? 'Mutagens'
    : traits.has('elixir') ? 'Elixirs'
    : (traits.has('poison') || /venom|poison/i.test(formula.name)) ? 'Poisons' : traits.has('healing') ? 'Healing' : FIELD_CATEGORY[formula.source] ?? 'Other'
}
export function migratePreparedElixirs(c: Character, entries: ContentEntry[]) {
  if (c.className !== 'Alchemist' || !c.systems.includes('pf2e') || c.elixirItemCounts || !entries.length) return undefined
  let equipment = c.equipment
  let hasPreparedElixir = false
  const items = formulaItemIndex(entries)
  for (const formula of preparationFormulas(knownFormulas(c, entries))) {
    const count = c.dailyCrafting?.[key(formula.name)] ?? 0
    const entry = items.get(key(formula.name))
    if (!count) continue
    if (!entry) return undefined
    if (categoryOf(formula, entry) !== 'Elixirs') continue
    hasPreparedElixir = true
    const base = key(gadgetBaseName(entry.name))
    if (equipment.some(item => key(gadgetBaseName(item.name)) === base)) continue
    equipment = [...equipment, { name: upgradeGradedEntry(entries, entry, c.level).name, qty: count }]
  }
  return hasPreparedElixir ? { elixirItemCounts: true as const, ...(equipment !== c.equipment ? { equipment } : {}) } : undefined
}
export function migrateAlchemyItemCounts(c: Character, entries: ContentEntry[]) {
  const alchemist = c.className === 'Alchemist'
  const munitions = c.className === 'Gunslinger' && !!formulaGrants(c, entries).munitions
  if ((!alchemist && !munitions) || !c.systems.includes('pf2e')
    || (alchemist ? c.alchemyItemCounts : c.munitionsItemCounts) || !entries.length) return undefined
  const counts = { ...c.dailyCrafting }
  for (const formula of knownFormulas(c, entries)) {
    const entry = entries.find(item => !item.deleted && ['item', 'weapon'].includes(item.kind)
      && key(gadgetBaseName(item.name)) === key(formula.name))
    const category = categoryOf(formula, entry)
    const bomb = entry?.traits.some(trait => key(trait) === 'bomb')
    if (counts[key(formula.name)] !== undefined && (alchemist && (category === 'Bombs' || category === 'Mutagens')
      || munitions && bomb)) {
      counts[key(formula.name)] = alchemist ? counts[key(formula.name)] * 2
        : c.equipment.filter(item => key(gadgetBaseName(item.name)) === key(formula.name))
          .reduce((sum, item) => sum + item.qty, 0)
    }
  }
  return { dailyCrafting: counts, ...(alchemist ? { alchemyItemCounts: true as const } : { munitionsItemCounts: true as const }) }
}

const sharesPool = (actual: string, category: string) => actual === category
  || !['Snares', 'Grenades', 'Munitions', 'Gadgets'].includes(category) && !['Snares', 'Grenades', 'Munitions', 'Gadgets'].includes(actual)

const itemIndexCache = new WeakMap<ContentEntry[], Map<string, ContentEntry>>()
function formulaItemIndex(entries: ContentEntry[]) {
  let items = itemIndexCache.get(entries)
  if (!items) {
    items = new Map()
    for (const item of entries) {
      if (item.deleted || !['item', 'weapon'].includes(item.kind)) continue
      const name = key(gadgetBaseName(item.name))
      if (!items.has(name)) items.set(name, item)
    }
    itemIndexCache.set(entries, items)
  }
  return items
}

const PREPARED_CATEGORIES = ['Bombs', 'Elixirs', 'Grenades', 'Snares', 'Mutagens', 'Gadgets'] as const
type PreparedCategory = typeof PREPARED_CATEGORIES[number]

export function preparedByCategories(c: Character, entries: ContentEntry[]) {
  const grants = formulaGrants(c, entries)
  const limits = poolLimits(c, entries, grants.grenades?.prepared)
  const munitionsBombs = c.className === 'Gunslinger' && limits.alchemist === undefined ? grants.munitions : undefined
  const categoryLimits = {
    Bombs: munitionsBombs ? munitionsBombs.prepared : limits.alchemist, Elixirs: limits.alchemist,
    Grenades: limits.grenade, Snares: limits.snare, Mutagens: limits.alchemist, Gadgets: grants.gadgets?.prepared,
  }
  const prepared: Partial<Record<PreparedCategory, { used: number; limit: number }>> = {}
  for (const category of PREPARED_CATEGORIES) {
    const limit = categoryLimits[category]
    if (limit !== undefined) prepared[category] = { used: 0, limit }
  }
  if (!Object.keys(prepared).length) return prepared
  const batches = c.dailyCrafting ?? {}
  const items = formulaItemIndex(entries)
  const bombSnares = new Map(bombSnareVariants(c, entries).map(entry => [key(entry.name), entry]))
  const aliases = bombSnareAliases(c, entries)
  for (const formula of preparationFormulas(knownFormulas(c, entries, grants))) {
    const actual = categoryOf(formula, bombSnares.get(key(formula.name)) ?? items.get(key(formula.name)))
    const count = snareBatchCount(batches, formula.name, bombSnares.get(key(formula.name)), aliases)
    for (const category of PREPARED_CATEGORIES) {
      const pool = prepared[category]
      if (pool && sharesPool(actual, category === 'Bombs' && munitionsBombs ? 'Munitions' : category))
        pool.used += count
    }
  }
  return prepared
}

export function preparedByCategory(c: Character, entries: ContentEntry[], category: PreparedCategory) {
  return preparedByCategories(c, entries)[category]
}
export function FormulasSummary({ c, entries }: Pick<SectionProps, 'c' | 'entries'>) {
  const grants = formulaGrants(c, entries)
  const { sources, gadgets, snares: snareRanks, munitions, grenades, cauldron, investigatorAlchemy, alchemist, alchemistFields, alchemicalCrafting, alchemistDedication, serumCrafting } = grants
  const known = knownFormulas(c, entries, grants)
  const slots = (sources.snareCrafting ? 4 : 0) + (sources.brastlewark ? 2 : 0) + (gadgets?.formulas ?? 0)
    + (munitions ? munitions.formulaChoices : 0) + (grenades?.formulas ?? 0) + snareRanks.length * 3 + cauldron.length
    + (investigatorAlchemy?.formulas ?? 0) + alchemist + alchemistFields.length * 2 + alchemicalCrafting + alchemistDedication + serumCrafting
  const filled = (sources.snareCrafting ? (c.snareFormulaChoices ?? []).slice(0, 4).filter(Boolean).length : 0)
    + (sources.brastlewark ? 2 : 0)
    + (c.gadgetFormulaChoices ?? []).slice(0, gadgets?.formulas ?? 0).filter(Boolean).length
    + (c.munitionsFormulaChoices ?? []).slice(0, munitions?.formulaChoices ?? 0).filter(Boolean).length
    + (c.grenadeFormulaChoices ?? []).slice(0, grenades?.formulas ?? 0).filter(Boolean).length
    + (c.cauldronFormulaChoices ?? []).slice(0, cauldron.length).filter(Boolean).length
    + (c.investigatorAlchemicalFormulas ?? []).slice(0, investigatorAlchemy?.formulas ?? 0).filter(Boolean).length
    + (c.alchemistFormulas ?? []).slice(0, alchemist).filter(Boolean).length
    + (c.alchemistFieldFormulas ?? []).slice(0, alchemistFields.length * 2).filter(Boolean).length
    + (c.alchemicalCraftingFormulas ?? []).slice(0, alchemicalCrafting).filter(Boolean).length
    + (c.alchemistDedicationFormulas ?? []).slice(0, alchemistDedication).filter(Boolean).length
    + (c.serumFormulas ?? []).slice(0, serumCrafting).filter(Boolean).length
    + snareRanks.reduce((sum, { rank }) => sum + (c.snareAdvancementFormulaChoices ?? []).slice((rank - 2) * 3, (rank - 1) * 3).filter(Boolean).length, 0)
  const limits = poolLimits(c, entries, grenades?.prepared)
  const dailySources = dailyCraftingSources(c, entries)
  const preparedLimit = (limits.alchemist ?? 0) + (limits.snare ?? 0) + (limits.grenade ?? 0) + (munitions?.prepared ?? 0)
    + dailySources.reduce((sum, source) => sum + source.count * source.quantity, 0)
  const bombSnares = new Map(bombSnareVariants(c, entries).map(entry => [key(entry.name), entry]))
  const aliases = bombSnareAliases(c, entries)
  const batches = c.dailyCrafting ?? {}
  const prepared = preparationFormulas(known).reduce((sum, formula) =>
    sum + snareBatchCount(batches, formula.name, bombSnares.get(key(formula.name)), aliases), 0)
    + preciousMunitions(c).reduce((sum, name) => sum + (batches[key(name)] ?? 0), 0)
    + dailySources.reduce((sum, source) => sum + dailyPreparationCount(c, source), 0)
  return <summary className="character-section-summary"><strong>Formulae</strong><span>{c.className === 'Thaumaturge'
    ? `${preparedLimit > 0 ? `${prepared}/${preparedLimit}` : prepared} Prepared`
    : <>{slots > 0 ? `${filled}/${slots}` : known.length} Known{preparedLimit > 0 && `, ${prepared}/${preparedLimit} Prepared`}</>}</span></summary>
}

export function hasFormulaSection(c: Character, entries: ContentEntry[]) {
  if (c.className !== 'Thaumaturge') return true
  const grants = formulaGrants(c, entries)
  const { sources, ...choices } = grants
  return activeFeatsNamed(c, 'Scroll Adept').length > 0 || (c.scrollAdeptPreparations ?? []).some(Boolean)
    || Object.values(sources).some(Boolean)
    || Object.values(choices).some(choice => Array.isArray(choice) ? choice.length > 0 : !!choice)
    || knownFormulas(c, entries, grants).some(formula => formula.source !== 'Talisman Esoterica')
    || dailyCraftingSources(c, entries).some(source => source.kind !== 'talisman' && !source.ranks)
}

export function FormulasSection(props: SectionProps) {
  if (!hasFormulaSection(props.c, props.entries)) return null
  return <details className="character-section">
    <FormulasSummary {...props} />
    <FormulasContent {...props} />
  </details>
}

export function FormulasContent({ c, entries, save }: SectionProps) {
  const grants = formulaGrants(c, entries)
  const { sources, gadgets, munitions, grenades, snares: snareRanks, cauldron, investigatorAlchemy, alchemist, alchemistFields, alchemicalCrafting, alchemistDedication, serumCrafting } = grants
  const known = knownFormulas(c, entries, grants)
  const knownKeys = new Set(known.map(formula => key(gadgetBaseName(formula.name))))
  const snareVariants = bombSnareVariants(c, entries)
  const snareVariantKey = snareVariants.map(variant => variant.id).join('|')
  // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed by variant ids so unrelated character edits keep the catalog stable
  const stableSnareVariants = useMemo(() => snareVariants, [entries, snareVariantKey])
  const items = useMemo(() => [...entries.filter(entry => ['item', 'weapon', 'armor', 'shield'].includes(entry.kind)
    && !entry.deleted && entry.systems.some(system => c.systems.includes(system))), ...stableSnareVariants], [entries, c.systems, stableSnareVariants])
  const itemsByKey = useMemo(() => {
    const map = new Map<string, ContentEntry>()
    for (const item of items) {
      const k = key(gadgetBaseName(item.name))
      if (!map.has(k)) map.set(k, upgradeGradedEntry(entries, item, c.level))
    }
    return map
  }, [items, entries, c.level])
  const snares = useMemo(() => items.filter(item => !item.data.bomb_snare_bomb
    && item.traits.some(trait => key(trait) === 'snare')), [items])
  const basic = useMemo(() => snares.filter(item => item.level === 1 && !featRarity(item)), [snares])
  const gadgetOptions = useMemo(() => {
    const options = new Map<string, ContentEntry>()
    for (const item of items.filter(item => isGadget(item) && !['Rare', 'Unique'].includes(featRarity(item) ?? ''))) {
      const name = gadgetBaseName(item.name)
      const nameKey = key(name)
      const current = options.get(nameKey)
      if (!current || item.name === name && current.name !== name || current.name !== name && item.level < current.level) {
        options.set(nameKey, item)
      }
    }
    return [...options.values()].map(item => ({ ...item, name: gadgetBaseName(item.name) }))
  }, [items])
  const munitionsOptions = useMemo(() => munitions ? munitionsFormulaOptions(items, c.systems) : [], [munitions, items, c.systems])
  const options = (field: 'snareFormulaChoices' | 'snareAdvancementFormulaChoices' | 'brastlewarkFormulaChoices'
    | 'munitionsFormulaChoices' | 'grenadeFormulaChoices' | 'cauldronFormulaChoices' | 'investigatorAlchemicalFormulas'
    | 'alchemistFormulas' | 'alchemistFieldFormulas' | 'alchemicalCraftingFormulas' | 'alchemistDedicationFormulas' | 'serumFormulas',
    count: number, candidates: ContentEntry[], label: string, offset = 0, distinct = false,
    eligible: (item: ContentEntry, index: number) => boolean = () => true) => {
    if (!count) return []
    const values = c[field] ?? []
    const available = availableFormulas(c, candidates)
    let shown = false
    return Array.from({ length: count }, (_, i) => {
      const index = i + offset
      const current = gadgetBaseName(values[index] ?? '')
      if (current || shown) return null
      shown = true
      const choices = available.filter(item => eligible(item, index) && (!distinct
        || !values.slice(0, count).some((name, i) => i !== index && typeof name === 'string'
          && key(gadgetBaseName(name)) === key(item.name)))
        && (key(item.name) === key(current) || !knownKeys.has(key(item.name))))
      return <div className="formula-choice" key={index}>
        <SearchableSelect aria-label={`${label} ${i + 1}`} value={current} emptyLabel="+"
          alwaysSearchable primaryDetails optionSpell={formulaEntry} renderDetails={renderFormulaDetails} optionLevel={value => formulaEntry(value)?.level} buttonClassName={current ? undefined : 'icon-button'}
          onClear={current ? () => confirmRemoval(`formula choice "${current}"`, () =>
            save({ [field]: updateFormulaChoice(values, index, '') })) : undefined}
          onChange={event => {
          const value = event.target.value
          if (value && !choices.some(item => item.name === value)) return
          const update = () => {
            save({ [field]: updateFormulaChoice(values, index, value) })
          }
          if (current && current !== value) confirmRemoval(`formula choice "${current}"`, update)
          else update()
        }}>
          <option value="">+</option>
          {current && !choices.some(item => item.name === current) && <option value={current} disabled>{current} (unavailable)</option>}
          {choices.map(item => <option key={item.id} value={item.name}>{item.traits.some(trait => ['snare', 'poison'].includes(key(trait))) && !item.traits.some(trait => ['bomb', 'mutagen'].includes(key(trait))) ? `${item.name} (${String(item.level).padStart(2, '0')})` : item.name}</option>)}
        </SearchableSelect>
      </div>
    })
  }
  const restricted = new Set(STANDARD_SNARE_FORMULAS.map(key))
  const snarePools = [
    ...(sources.snareCrafting ? [{ field: 'snareFormulaChoices' as const, count: 4, candidates: basic,
      label: 'Snare Crafting formula', offset: 0 }] : []),
    ...[...snareRanks].sort((a, b) => a.level - b.level || a.rank - b.rank).map(({ rank, level }) => ({
      field: 'snareAdvancementFormulaChoices' as const, count: 3, offset: (rank - 2) * 3,
      candidates: snares.filter(item => item.level <= level && (sources.brastlewark || !restricted.has(key(item.name)))),
      label: `${['Expert', 'Master', 'Legendary'][rank - 2]} snare formula`,
    })),
  ]
  const nextSnarePool = snarePools.find(pool =>
    Array.from({ length: pool.count }, (_, index) => c[pool.field]?.[pool.offset + index]).some(value => !value))
  const formulaEntry = (name: string) => itemsByKey.get(key(name))
  const renderFormulaDetails = (value: string) => {
    const entry = formulaEntry(value)
    return entry && <EntryDescription name={entry.traits.some(trait => key(trait) === 'snare')
      ? `${entry.name} (Level ${entry.level})` : entry.name} entry={entry} entries={entries} character={c}
      className="picker-details" deferDetails />
  }
  const investigatorAlchemyOptions = useMemo(() => items.filter(item => isInvestigatorAlchemyFormula(item)
    && item.level <= c.level && !featRarity(item)), [items, c.level])
  const alchemicalOptions = useMemo(() => items.filter(item => isAlchemicalFormula(item) && !featRarity(item)), [items])
  const gadgetChoiceValues = c.gadgetFormulaChoices ?? []
  const gadgetChoiceLimit = gadgets?.formulas ?? 0
  const lastGadgetChoice = gadgetChoiceValues.slice(0, gadgetChoiceLimit).reduce(
    (last, value, index) => value ? index + 1 : last, 0)
  const gadgetChoiceCount = gadgets ? Math.min(gadgetChoiceLimit,
    Math.max(1, c.gadgetFormulaChoiceCount ?? lastGadgetChoice)) : 0
  const gadgetChoices = availableFormulas(c, gadgetOptions)
  const removeGadgetChoice = (index: number) => {
    const selected = gadgetChoiceValues.slice(0, gadgetChoiceLimit)
      .filter((value, choiceIndex) => choiceIndex !== index && value)
    const active = Array.from({ length: gadgetChoiceLimit }, (_, choiceIndex) => selected[choiceIndex] ?? '')
    save({ gadgetFormulaChoices: [...active, ...gadgetChoiceValues.slice(gadgetChoiceLimit)],
      gadgetFormulaChoiceCount: Math.max(1, selected.length) })
  }
  const cauldronSource = cauldron.length ? dailyCraftingSources(c, entries).find(source => source.id === 'cauldron') : undefined
  const nextCauldronFormula = cauldron.findIndex((_, index) => !c.cauldronFormulaChoices?.[index])
  const cauldronItems = new Map<string, ContentEntry>()
  for (const entry of cauldronSource ? dailyCraftingOptions(c, entries, cauldronSource) : []) {
    const name = key(gadgetBaseName(entry.name))
    const current = cauldronItems.get(name)
    if (!current || entry.level > current.level || entry.level === current.level && current.name === gadgetBaseName(current.name)) {
      cauldronItems.set(name, entry)
    }
  }
  const CATEGORIES = ['Bombs', 'Elixirs', 'Grenades', 'Munitions', 'Snares', 'Gadgets', 'Healing', 'Mutagens', 'Poisons', 'Oils', 'Potions', 'Other']
  const knownGroups = new Map<string, { formula: typeof known[number]; entry?: ContentEntry }[]>()
  for (const formula of preparationFormulas(known)) {
    if (formula.source === 'Talisman Esoterica') continue
    if (formula.name === 'Energy Mutagen' && !c.dailyCrafting?.['energy mutagen']) continue
    if (untypedEnergyPotion(formula.name)) continue
    const entry = cauldronItems.get(key(formula.name)) ?? itemsByKey.get(key(formula.name))
    const category = categoryOf(formula, entry)
    const group = knownGroups.get(category)
    if (group) group.push({ formula, entry })
    else knownGroups.set(category, [{ formula, entry }])
  }
  for (const name of preciousMunitions(c)) {
    const group = knownGroups.get('Munitions') ?? []
    group.push({ formula: { name, source: 'Precious Munitions' } as typeof known[number] })
    knownGroups.set('Munitions', group)
  }
  const choiceClears = new Map<string, () => void>()
  const aliases = bombSnareAliases(c, entries)
  for (const field of ['snareFormulaChoices', 'snareAdvancementFormulaChoices', 'brastlewarkFormulaChoices', 'munitionsFormulaChoices',
    'grenadeFormulaChoices', 'cauldronFormulaChoices', 'investigatorAlchemicalFormulas', 'alchemistFormulas',
    'alchemistFieldFormulas', 'alchemicalCraftingFormulas', 'alchemistDedicationFormulas', 'serumFormulas'] as const) {
    const values = c[field] ?? []
    values.forEach((value, index) => {
      if (typeof value === 'string' && value) choiceClears.set(key(gadgetBaseName(aliases.get(key(value)) ?? value)),
        () => save({ [field]: updateFormulaChoice(values, index, '') }))
    })
  }
  gadgetChoiceValues.slice(0, gadgetChoiceLimit).forEach((value, index) => {
    if (value) choiceClears.set(key(gadgetBaseName(value)), () => removeGadgetChoice(index))
  })
  const limits = poolLimits(c, entries, grenades?.prepared)
  const pools: { id: string; limit: number; matches: (category: string, entry?: ContentEntry) => boolean }[] = []
  if (limits.alchemist !== undefined) pools.push({ id: 'alchemist', limit: limits.alchemist,
    matches: (category, entry) => category !== 'Snares' && category !== 'Grenades' && !!entry && isAlchemicalFormula(entry) })
  const gadgetLimit = gadgetLimits(c, entries)
  if (gadgetLimit) pools.push({ id: 'gadget', limit: gadgetLimit.prepared, matches: category => category === 'Gadgets' })
  if (munitions) pools.unshift({ id: 'munitions', limit: munitions.prepared, matches: category => category === 'Munitions' })
  if (limits.snare !== undefined) pools.push({ id: 'snare', limit: limits.snare, matches: category => category === 'Snares' })
  if (limits.grenade !== undefined) pools.push({ id: 'grenade', limit: limits.grenade, matches: category => category === 'Grenades' })
  if (cauldronSource) pools.push({ id: 'cauldron', limit: cauldronSource.count * cauldronSource.quantity,
    matches: category => category === 'Oils' || category === 'Potions' })
  const batches = c.dailyCrafting ?? {}
  const poolOf = (category: string, entry?: ContentEntry) => pools.find(pool => pool.matches(category, entry))
  const poolTotals = new Map(pools.map(pool => [pool, 0]))
  for (const [category, group] of knownGroups) for (const { formula, entry } of group) {
    const pool = poolOf(category, entry)
    if (pool) poolTotals.set(pool, (poolTotals.get(pool) ?? 0) + snareBatchCount(batches, formula.name, entry, aliases))
  }
  const poolUsed = (pool: typeof pools[number]) => pool.id === 'cauldron' && cauldronSource
    ? dailyPreparationCount(c, cauldronSource) : poolTotals.get(pool) ?? 0
  const setBatches = (name: string, value: number, bomb?: ContentEntry, munition?: ContentEntry) => {
    const next = Math.max(0, value)
    const equipment = munition ? munitionEquipment(c, entries, munition, next) : bomb ? setBombEquipmentQty(c, entries, bomb, next) : undefined
    const dailyCrafting = updateSnareBatches(batches, name, next, itemsByKey.get(key(name)), aliases)
    save({ dailyCrafting, ...(equipment ? { equipment } : {}) })
  }
  const chips = (category: string) => <div className="gear-traits">{[...(knownGroups.get(category) ?? [])]    .sort((a, b) => a.formula.name.localeCompare(b.formula.name))
    .map(({ formula, entry }) => <span key={key(formula.name)} className="boost-trait">
      <EntryDescription className="gear-trait" name={formula.name} entry={entry} />
      {(() => {
        const pool = poolOf(category, entry)
        if (!pool) return null
        if (pool.id === 'cauldron' && cauldronSource && entry) return <PreparedItemCounter c={c} entries={entries}
          save={save} source={cauldronSource} item={{ entryId: entry.id, name: entry.name, quantity: 0, remaining: 0 }} />
        const count = snareBatchCount(batches, formula.name, entry, aliases)
        const unit = pool.id === 'alchemist' || entry?.traits.some(trait => key(trait) === 'bomb') ? 'items' : 'batches'
        return <span className="formula-batches">
          <button type="button" aria-label={`Decrease ${formula.name} ${unit}`} disabled={!count} onClick={() => setBatches(formula.name, count - 1, ['Bombs', 'Elixirs', 'Mutagens', 'Grenades', 'Gadgets'].includes(category) ? entry : undefined, category === 'Munitions' ? entry : undefined)}>-</button>
          <span aria-label={`Daily ${formula.name} ${unit}`}>{count * (category === 'Munitions' && entry && isMunitionsAmmunition(entry) ? 4 : 1)}</span>
          <button type="button" aria-label={`Increase ${formula.name} ${unit}`} disabled={poolUsed(pool) >= pool.limit || formula.name === 'Energy Mutagen'} onClick={() => setBatches(formula.name, count + 1, ['Bombs', 'Elixirs', 'Mutagens', 'Grenades', 'Gadgets'].includes(category) ? entry : undefined, category === 'Munitions' ? entry : undefined)}>+</button>
        </span>
      })()}
      {(formula.source === 'Other' || choiceClears.has(key(energyMutagenType(formula.name) ? 'Energy Mutagen' : formula.name))) && <button type="button"
        aria-label={`Remove ${formula.name} formula`} onClick={() => confirmRemoval(`formula "${formula.name}"`, () =>
          formula.source === 'Other' ? save({ formulas: (c.formulas ?? []).filter(name => typeof name !== 'string'
            || key(gadgetBaseName(aliases.get(key(name)) ?? name)) !== key(energyMutagenType(formula.name) ? 'Energy Mutagen' : formula.name)) })
            : choiceClears.get(key(energyMutagenType(formula.name) ? 'Energy Mutagen' : formula.name))?.())}>×</button>}
    </span>)}</div>
  const hasPickers = (category: string) => category === 'Grenades' ? !!grenades
    : category === 'Bombs' ? alchemistFields.some(field => FIELD_CATEGORY[field] === 'Bombs')
    : category === 'Snares' ? !!sources.snareCrafting || !!sources.brastlewark || snareRanks.length > 0
    : category === 'Munitions' ? !!munitions
    : category === 'Gadgets' ? !!gadgets
    : category === 'Oils' || category === 'Potions' ? cauldron.length > 0
    : category === 'Other' ? alchemist > 0 || alchemicalCrafting > 0 || !!investigatorAlchemy
      || alchemistDedication > 0 || serumCrafting > 0 || alchemistFields.some(field => !FIELD_CATEGORY[field])
    : alchemistFields.some(field => FIELD_CATEGORY[field] === category)
  const pickers = (cat: string) => <>
      {cat === 'Other' && alchemist > 0 && <div className="col">
        {options('alchemistFormulas', alchemist, alchemicalOptions, 'Alchemist formula', 0, true,
          (item, index) => item.level <= Math.floor(index / 2) + 1)}
      </div>}
      {alchemistFields.map((field, fieldIndex) => (FIELD_CATEGORY[field] ?? 'Other') === cat && <div className="col" key={field}>
        {options('alchemistFieldFormulas', 2, alchemicalOptions.filter(item => isAlchemistFieldFormula(item, field)),
          `${field} formula`, fieldIndex * 2, false, item => item.level === 1)}
      </div>)}
      {cat === 'Other' && alchemicalCrafting > 0 && <div className="col">
        {options('alchemicalCraftingFormulas', alchemicalCrafting, alchemicalOptions, 'Alchemical Crafting formula', 0, true,
          item => item.level === 1)}
      </div>}
      {cat === 'Other' && alchemistDedication > 0 && <div className="col">
        {options('alchemistDedicationFormulas', alchemistDedication, alchemicalOptions.filter(item => !featRarity(item)),
          'Alchemist Dedication formula', 0, true, item => item.level <= c.level)}
      </div>}
      {cat === 'Other' && serumCrafting > 0 && <div className="col">
        {options('serumFormulas', serumCrafting, items.filter(item => item.traits.some(trait => key(trait) === 'serum')
          && item.level <= 2 && !featRarity(item)), 'Serum Crafting formula', 0, true)}
      </div>}
      {cat === 'Other' && investigatorAlchemy && <div className="col">
        {options('investigatorAlchemicalFormulas', investigatorAlchemy.formulas, investigatorAlchemyOptions,
          'Alchemical Sciences formula', 0, true, (item, index) => index < 2 ? item.level === 1 : item.level <= c.level)}
      </div>}
      {cat === 'Snares' && nextSnarePool && <div className="col">
        {options(nextSnarePool.field, nextSnarePool.count, nextSnarePool.candidates, nextSnarePool.label, nextSnarePool.offset)}
      </div>}
      {cat === 'Gadgets' && gadgets && <div className="col">
        {Array.from({ length: gadgetChoiceCount }, (_, index) => {
          if (index !== Array.from({ length: gadgetChoiceCount }, (_, i) => i).find(i => !gadgetChoiceValues[i])) return null
          const current = gadgetBaseName(gadgetChoiceValues[index] ?? '')
          const choices = gadgetChoices.filter(item => key(item.name) === key(current) || !knownKeys.has(key(item.name)))
          if (current) return null
          return <div className="formula-choice" key={index}>
            <SearchableSelect aria-label={`Gadget formula ${index + 1}`} emptyLabel="+" value={current}
              alwaysSearchable primaryDetails optionSpell={formulaEntry} renderDetails={renderFormulaDetails} optionLevel={value => formulaEntry(value)?.level} buttonClassName={current ? undefined : 'icon-button'}
              onClear={current ? () => confirmRemoval(`gadget formula "${current}"`, () => removeGadgetChoice(index)) : undefined}
              onChange={event => {
                const value = event.target.value
                if (value && !choices.some(item => item.name === value)) return
                save({ gadgetFormulaChoices: updateFormulaChoice(gadgetChoiceValues, index, value),
                  gadgetFormulaChoiceCount: gadgetChoiceCount })
              }}>
              <option value="">+</option>
              {current && !choices.some(item => key(item.name) === key(current))
                && <option value={current} disabled>{current} (unavailable)</option>}
              {choices.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
            </SearchableSelect>
          </div>
        })}
        {gadgetChoiceCount < gadgetChoiceLimit && gadgetChoiceValues.slice(0, gadgetChoiceCount).every(Boolean)
          && <button type="button" className="icon-button" aria-label="Add gadget formula"
            onClick={() => save({ gadgetFormulaChoiceCount: gadgetChoiceCount + 1 })}>+</button>}
      </div>}
      {cat === 'Munitions' && munitions && <div className="col">
        {options('munitionsFormulaChoices', munitions.formulaChoices, munitionsOptions, 'Munitions Crafter formula', 0, true)}
      </div>}
      {cat === 'Grenades' && grenades && <div className="col">
        {options('grenadeFormulaChoices', grenades.formulas, items.filter(item => isGrenade(item) && !featRarity(item)), 'Grenade formula', 0, true)}
      </div>}
      {(cat === 'Oils' || cat === 'Potions') && nextCauldronFormula >= 0 && <div className="col">
        {options('cauldronFormulaChoices', 1,
          items.filter(item => isCauldronConsumable(item) && item.level <= cauldron[nextCauldronFormula]
            && categoryOf({ name: item.name, source: 'Cauldron' }, item) === cat),
          `Cauldron level ${cauldron[nextCauldronFormula]} ${cat === 'Oils' ? 'oil' : 'potion'} formula`, nextCauldronFormula)}
      </div>}
    </>
  return <div className="character-section-content">
      {CATEGORIES.filter(category => knownGroups.has(category) || hasPickers(category)).map(category => <div className="col" key={category}>
        <b>{category}{(() => {
          const group = knownGroups.get(category) ?? []
          const pool = pools.find(p => p.matches(category, group[0]?.entry) || (p.id === 'alchemist' && group.some(({ entry }) => p.matches(category, entry))))
          const shared = pool?.id === 'alchemist'
          const count = (field: keyof Character, size: number) => ((c[field] as unknown[] | undefined) ?? []).slice(0, size).filter(Boolean).length
          const alchemistSlots = alchemist + alchemistFields.length * 2 + alchemicalCrafting + alchemistDedication + serumCrafting + (investigatorAlchemy?.formulas ?? 0) + cauldron.length
          const alchemistFilled = count('alchemistFormulas', alchemist) + count('alchemistFieldFormulas', alchemistFields.length * 2)
            + count('alchemicalCraftingFormulas', alchemicalCrafting) + count('investigatorAlchemicalFormulas', investigatorAlchemy?.formulas ?? 0)
            + count('cauldronFormulaChoices', cauldron.length)
            + count('alchemistDedicationFormulas', alchemistDedication) + count('serumFormulas', serumCrafting)
          const own = category === 'Snares' ? { filled: (sources.snareCrafting ? count('snareFormulaChoices', 4) : 0) + (sources.brastlewark ? 2 : 0)
              + snareRanks.reduce((sum, { rank }) => sum + (c.snareAdvancementFormulaChoices ?? []).slice((rank - 2) * 3, (rank - 1) * 3).filter(Boolean).length, 0),
              slots: (sources.snareCrafting ? 4 : 0) + (sources.brastlewark ? 2 : 0) + snareRanks.length * 3 }
            : category === 'Grenades' ? { filled: count('grenadeFormulaChoices', grenades?.formulas ?? 0), slots: grenades?.formulas ?? 0 }
            : category === 'Munitions' ? { filled: count('munitionsFormulaChoices', munitions?.formulaChoices ?? 0), slots: munitions?.formulaChoices ?? 0 }
            : category === 'Gadgets' ? { filled: count('gadgetFormulaChoices', gadgets?.formulas ?? 0), slots: gadgets?.formulas ?? 0 }
            : (category === 'Oils' || category === 'Potions') && cauldronSource
              ? { filled: count('cauldronFormulaChoices', cauldron.length), slots: cauldron.length }
            : undefined
          const slots = shared || !own ? (shared ? alchemistSlots : 0) : own.slots
          const filled = shared ? alchemistFilled : own?.filled ?? 0
          const known = slots > 0 ? `${filled}/${slots}` : String(group.length)
          return c.className === 'Thaumaturge'
            ? pool && <small aria-label="Formula counts"> {poolUsed(pool)}/{pool.limit} Prepared</small>
            : <small aria-label="Formula counts"> {known} Known{pool && `, ${poolUsed(pool)}/${pool.limit} Prepared`}</small>
        })()}</b>
        {chips(category)}
        {pickers(category)}
        {category === 'Potions' && cauldronSource && dailyPreparationCount(c, cauldronSource) > 0
          && <button type="button" aria-label="Reset Cauldron preparations"
            onClick={() => confirmRemoval('unused Cauldron items at daily preparations', () =>
              save({ dailyItemPreparations: { ...c.dailyItemPreparations, cauldron: [] } }))}>Daily preparations</button>}
      </div>)}
    </div>
}
