import { useMemo, useState } from 'react'
import { featTakenLevel, type SectionProps } from './builder'
import { confirmRemoval } from './confirmRemoval'
import { ActionIcon } from './ActionIcon'
import { EntryDescription } from './EntryDescription'
import { SearchableSelect } from './SearchableSelect'
import { contentAccessGranted, featRarity } from './featAccess'
import { collapseFormulaGrades, formulaGrants, formulaKey as key, gadgetBaseName, isAlchemicalFormula, isAlchemistFieldFormula, isCauldronConsumable, isGadget, isGrenade, isInvestigatorAlchemyFormula, knownFormulas, munitionsFormulaOptions, STANDARD_SNARE_FORMULAS, updateFormulaChoice } from './formulas'
import type { Character, ContentEntry } from './types'

function availableFormulas(c: Character, list: ContentEntry[]) {
  return collapseFormulaGrades([...new Map(list.map(item => [key(item.name), item])).values()])
    .filter(item => contentAccessGranted(c, item) || c.gearAccessOverrides?.includes(item.id))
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

export function FormulasSummary({ c, entries }: Pick<SectionProps, 'c' | 'entries'>) {
  const grants = formulaGrants(c, entries)
  const { sources, gadgets, snares: snareRanks, munitions, grenades, cauldron, investigatorAlchemy, alchemist, alchemistFields, alchemicalCrafting } = grants
  const known = knownFormulas(c, entries, grants)
  const slots = (sources.snareCrafting ? 4 : 0) + (sources.brastlewark ? 2 : 0) + (gadgets?.formulas ?? 0)
    + (munitions ? munitions.formulaChoices : 0) + (grenades?.formulas ?? 0) + snareRanks.length * 3 + cauldron.length
    + (investigatorAlchemy?.formulas ?? 0) + alchemist + alchemistFields.length * 2 + alchemicalCrafting
  const filled = (sources.snareCrafting ? (c.snareFormulaChoices ?? []).slice(0, 4).filter(Boolean).length : 0)
    + (sources.brastlewark ? c.brastlewarkFormulaMode === 'standard' ? 2
      : c.brastlewarkFormulaMode === 'other' ? (c.brastlewarkFormulaChoices ?? []).slice(0, 2).filter(Boolean).length : 0 : 0)
    + (c.gadgetFormulaChoices ?? []).slice(0, gadgets?.formulas ?? 0).filter(Boolean).length
    + (c.munitionsFormulaChoices ?? []).slice(0, munitions?.formulaChoices ?? 0).filter(Boolean).length
    + (c.grenadeFormulaChoices ?? []).slice(0, grenades?.formulas ?? 0).filter(Boolean).length
    + (c.cauldronFormulaChoices ?? []).slice(0, cauldron.length).filter(Boolean).length
    + (c.investigatorAlchemicalFormulas ?? []).slice(0, investigatorAlchemy?.formulas ?? 0).filter(Boolean).length
    + (c.alchemistFormulas ?? []).slice(0, alchemist).filter(Boolean).length
    + (c.alchemistFieldFormulas ?? []).slice(0, alchemistFields.length * 2).filter(Boolean).length
    + (c.alchemicalCraftingFormulas ?? []).slice(0, alchemicalCrafting).filter(Boolean).length
    + snareRanks.reduce((sum, { rank }) => sum + (c.snareAdvancementFormulaChoices ?? []).slice((rank - 2) * 3, (rank - 1) * 3).filter(Boolean).length, 0)
  return <summary className="character-section-summary"><strong>Formulae</strong><span>{known.length} known{slots > 0 && `; ${filled}/${slots} choices`}</span></summary>
}

export function FormulasSection(props: SectionProps) {
  return <details className="character-section">
    <FormulasSummary {...props} />
    <FormulasContent {...props} />
  </details>
}

export function FormulasContent({ c, entries, save }: SectionProps) {
  const [sortBy, setSortBy] = useState<'name' | 'level'>('name')
  const grants = formulaGrants(c, entries)
  const { sources, gadgets, munitions, grenades, snares: snareRanks, cauldron, investigatorAlchemy, alchemist, alchemistFields, alchemicalCrafting } = grants
  const known = knownFormulas(c, entries, grants)
  const knownKeys = new Set(known.map(formula => key(gadgetBaseName(formula.name))))
  const items = useMemo(() => entries.filter(entry => ['item', 'weapon', 'armor', 'shield'].includes(entry.kind)
    && !entry.deleted && entry.systems.some(system => c.systems.includes(system))), [entries, c.systems])
  const snares = useMemo(() => items.filter(item => item.traits.some(trait => key(trait) === 'snare')), [items])
  const basic = useMemo(() => snares.filter(item => item.level === 1 && !featRarity(item)), [snares])
  const other = sources.brastlewark ? snares.filter(item => item.level <= featTakenLevel(sources.brastlewark!)
    && featRarity(item) === 'Uncommon' && item.traits.some(trait => key(trait) === 'magical')) : []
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
  const munitionsOptions = munitions ? munitionsFormulaOptions(items, c.systems) : []
  const options = (field: 'snareFormulaChoices' | 'snareAdvancementFormulaChoices' | 'brastlewarkFormulaChoices'
    | 'munitionsFormulaChoices' | 'grenadeFormulaChoices' | 'cauldronFormulaChoices' | 'investigatorAlchemicalFormulas'
    | 'alchemistFormulas' | 'alchemistFieldFormulas' | 'alchemicalCraftingFormulas',
    count: number, candidates: ContentEntry[], label: string, offset = 0, distinct = false,
    eligible: (item: ContentEntry, index: number) => boolean = () => true) => {
    if (!count) return []
    const values = c[field] ?? []
    const available = availableFormulas(c, candidates)
    return Array.from({ length: count }, (_, i) => {
      const index = i + offset
      const current = gadgetBaseName(values[index] ?? '')
      const choices = available.filter(item => eligible(item, index) && (!distinct
        || !values.slice(0, count).some((name, i) => i !== index && typeof name === 'string'
          && key(gadgetBaseName(name)) === key(item.name)))
        && (key(item.name) === key(current) || !knownKeys.has(key(item.name))))
      return <div className="formula-choice" key={index}>
        <SearchableSelect aria-label={`${label} ${i + 1}`} value={current} emptyLabel="+"
          alwaysSearchable primaryDetails optionSpell={formulaEntry} buttonClassName={current ? undefined : 'icon-button'}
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
          {choices.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
        </SearchableSelect>
      </div>
    })
  }
  const restricted = new Set(STANDARD_SNARE_FORMULAS.map(key))
  const formulaEntry = (name: string) => items.find(item => key(gadgetBaseName(item.name)) === key(name))
  const investigatorAlchemyOptions = items.filter(item => isInvestigatorAlchemyFormula(item)
    && item.level <= c.level && !featRarity(item))
  const knownInvestigatorAlchemy = (c.investigatorAlchemicalFormulas ?? []).slice(0, investigatorAlchemy?.formulas ?? 0)
  const tinctureOptions = investigatorAlchemy ? knownInvestigatorAlchemy.flatMap(name => {
    const item = items.find(entry => key(entry.name) === key(name))
    return item && isInvestigatorAlchemyFormula(item) ? [item] : []
  }) : []
  const vials = investigatorAlchemy?.vials ?? 0
  const vialsSpent = Math.max(0, Math.min(vials, Math.trunc(c.investigatorVialsSpent ?? 0)))
  const selectedTincture = tinctureOptions.find(item => item.name === c.investigatorTinctureFormula)
  const alchemicalOptions = items.filter(item => isAlchemicalFormula(item) && !featRarity(item))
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
  const CATEGORIES = ['Bombs', 'Grenades', 'Snares', 'Healing', 'Mutagens', 'Poisons', 'Other']
  const FIELD_CATEGORY: Record<string, string> = { Bomber: 'Bombs', Chirurgeon: 'Healing', Mutagenist: 'Mutagens', Toxicologist: 'Poisons' }
  const categoryOf = (formula: { name: string; source: string }, entry?: ContentEntry) => {
    const traits = new Set((entry?.traits ?? []).map(trait => key(trait)))
    return traits.has('snare') ? 'Snares' : traits.has('grenade') ? 'Grenades' : traits.has('bomb') ? 'Bombs' : traits.has('mutagen') ? 'Mutagens'
      : traits.has('poison') ? 'Poisons' : traits.has('healing') ? 'Healing' : FIELD_CATEGORY[formula.source] ?? 'Other'
  }
  const knownGroups = new Map<string, { formula: typeof known[number]; entry?: ContentEntry }[]>()
  for (const formula of known) {
    const entry = items.find(item => key(gadgetBaseName(item.name)) === key(formula.name))
    const category = categoryOf(formula, entry)
    const group = knownGroups.get(category)
    if (group) group.push({ formula, entry })
    else knownGroups.set(category, [{ formula, entry }])
  }
  const chips = (category: string) => <div className="gear-traits">{[...(knownGroups.get(category) ?? [])]
    .sort((a, b) => (sortBy === 'level' ? (a.entry?.level ?? 0) - (b.entry?.level ?? 0) : 0)
      || a.formula.name.localeCompare(b.formula.name))
    .map(({ formula, entry }) => <span key={key(formula.name)} className="boost-trait">
      <EntryDescription className="gear-trait" name={formula.name} entry={entry} />
      {formula.source === 'Other' && <button type="button" aria-label={`Remove ${formula.name} formula`}
        onClick={() => confirmRemoval(`formula "${formula.name}"`, () =>
          save({ formulas: (c.formulas ?? []).filter(name => typeof name !== 'string'
            || key(gadgetBaseName(name)) !== key(formula.name)) }))}>Remove</button>}
    </span>)}</div>
  const hasPickers = (category: string) => category === 'Grenades' ? !!grenades
    : category === 'Bombs' ? alchemistFields.some(field => FIELD_CATEGORY[field] === 'Bombs')
    : category === 'Snares' ? !!sources.snareCrafting || !!sources.brastlewark || snareRanks.length > 0
    : category === 'Other' ? alchemist > 0 || alchemicalCrafting > 0 || !!investigatorAlchemy || !!gadgets || !!munitions
      || cauldron.length > 0 || alchemistFields.some(field => !FIELD_CATEGORY[field])
    : alchemistFields.some(field => FIELD_CATEGORY[field] === category)
  const pickers = (cat: string) => <>
      {cat === 'Other' && alchemist > 0 && <div className="col">
        <b>Alchemist</b>
        {options('alchemistFormulas', alchemist, alchemicalOptions, 'Alchemist formula', 0, true,
          (item, index) => item.level <= Math.floor(index / 2) + 1)}
      </div>}
      {alchemistFields.map((field, fieldIndex) => (FIELD_CATEGORY[field] ?? 'Other') === cat && <div className="col" key={field}>
        <b>{field}</b>
        {options('alchemistFieldFormulas', 2, alchemicalOptions.filter(item => isAlchemistFieldFormula(item, field)),
          `${field} formula`, fieldIndex * 2, false, item => item.level === 1)}
      </div>)}
      {cat === 'Other' && alchemicalCrafting > 0 && <div className="col">
        <b>Alchemical Crafting</b>
        {options('alchemicalCraftingFormulas', alchemicalCrafting, alchemicalOptions, 'Alchemical Crafting formula', 0, true,
          item => item.level === 1)}
      </div>}
      {cat === 'Other' && investigatorAlchemy && <div className="col">
        <b>Alchemical Sciences</b>
        <p>Versatile Vials: {Math.max(0, vials - vialsSpent)}/{vials}</p>
        {options('investigatorAlchemicalFormulas', investigatorAlchemy.formulas, investigatorAlchemyOptions,
          'Alchemical Sciences formula', 0, true, (item, index) => index < 2 ? item.level === 1 : item.level <= c.level)}
        <label>Quick Tincture formula{' '}
          <SearchableSelect aria-label="Quick Tincture formula" value={selectedTincture?.name ?? ''} onChange={event => {
            const value = event.target.value
            if (value && !tinctureOptions.some(item => item.name === value)) return
            save({ investigatorTinctureFormula: value || undefined, investigatorQuickTincture: undefined })
          }}>
            <option value="">Choose known formula</option>
            {c.investigatorTinctureFormula && !selectedTincture
              && <option value={c.investigatorTinctureFormula} disabled>{c.investigatorTinctureFormula} (unavailable)</option>}
            {tinctureOptions.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
          </SearchableSelect>
        </label>
        <div className="row">
          <button type="button" className="spell-action-button" aria-label="Create Quick Tincture (One Action)"
            disabled={!selectedTincture || vialsSpent >= vials} onClick={() => {
              if (!selectedTincture || vialsSpent >= vials) return
              save({ investigatorVialsSpent: vialsSpent + 1, investigatorQuickTincture: selectedTincture.name })
            }}><ActionIcon actions="Single Action" /></button>
          {c.investigatorQuickTincture && <small>Created: {c.investigatorQuickTincture}</small>}
          {vialsSpent > 0 && <button type="button" onClick={() => save({
            investigatorVialsSpent: 0, investigatorQuickTincture: undefined,
          })}>Reset daily vials</button>}
        </div>
      </div>}
      {cat === 'Snares' && sources.snareCrafting && <div className="col">
        <b>Snare Crafting</b>
        {options('snareFormulaChoices', 4, basic, 'Snare Crafting formula')}
      </div>}
      {cat === 'Snares' && sources.brastlewark && <div className="col">
        <b>Brastlewark Snare Engineering</b>
        <label>Formula choice{' '}
          <select aria-label="Brastlewark formula choice" value={c.brastlewarkFormulaMode ?? ''}
            onChange={event => save({ brastlewarkFormulaMode: event.target.value === 'standard' ? 'standard'
              : event.target.value === 'other' ? 'other' : undefined })}>
            <option value="">Choose formulas</option>
            <option value="standard">Pit Illusion Snare and Shadow Cloak Snare</option>
            <option value="other">Two other uncommon magical snares</option>
          </select>
        </label>
        {c.brastlewarkFormulaMode === 'other' && <>
          {options('brastlewarkFormulaChoices', 2, other, 'Brastlewark formula')}
        </>}
      </div>}
      {cat === 'Other' && gadgets && <div className="col">
        <b>Gadget Specialist</b>
        {Array.from({ length: gadgetChoiceCount }, (_, index) => {
          const current = gadgetBaseName(gadgetChoiceValues[index] ?? '')
          const choices = gadgetChoices.filter(item => key(item.name) === key(current) || !knownKeys.has(key(item.name)))
          return <div className="formula-choice" key={index}>
            <SearchableSelect aria-label={`Gadget formula ${index + 1}`} emptyLabel="+" value={current}
              alwaysSearchable primaryDetails optionSpell={formulaEntry} buttonClassName={current ? undefined : 'icon-button'}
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
      {cat === 'Other' && munitions && <div className="col">
        <b>Munitions Crafter</b>
        {options('munitionsFormulaChoices', munitions.formulaChoices, munitionsOptions, 'Munitions Crafter formula', 0, true)}
      </div>}
      {cat === 'Grenades' && grenades && <div className="col">
        <b>Grenade Specialist</b>
        {options('grenadeFormulaChoices', grenades.formulas, items.filter(item => isGrenade(item) && !featRarity(item)), 'Grenade formula', 0, true)}
      </div>}
      {cat === 'Other' && cauldron.length > 0 && <div className="col">
        <b>Cauldron</b>
        {cauldron.map((level, index) => index > 0 && level === 1 ? null : options('cauldronFormulaChoices',
          level === 1 ? cauldron.filter(value => value === 1).length : 1,
          items.filter(item => isCauldronConsumable(item) && item.level <= level), `Cauldron level ${level} formula`, index))}
      </div>}
      {cat === 'Snares' && snareRanks.map(({ rank, level }) => {
        const title = ['Expert', 'Master', 'Legendary'][rank - 2]
        return <div className="col" key={rank}>
          <b>Snarecrafter Dedication: {title}</b>
          {options('snareAdvancementFormulaChoices', 3, snares.filter(item => item.level <= level
            && (sources.brastlewark || !restricted.has(key(item.name)))), `${title} snare formula`, (rank - 2) * 3)}
        </div>
      })}
    </>
  return <div className="character-section-content">
      <label>Sort formulas <select value={sortBy} onChange={event => setSortBy(event.target.value as 'name' | 'level')}>
        <option value="name">Name</option><option value="level">Level</option></select></label>
      {CATEGORIES.filter(category => knownGroups.has(category) || hasPickers(category)).map(category => <div className="col" key={category}>
        <b>{category}</b>
        {pickers(category)}
        {chips(category)}
      </div>)}
    </div>
}
