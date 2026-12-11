import { useMemo, useState } from 'react'
import { abilityMod, activeFeatsNamed, classDifficultyClass, classSpellcasting, type SectionProps } from './builder'
import { scrollThaumaturgy } from './thaumaturge'
import { SpellColumns, SpellItem } from './SpellsSection'
import { confirmRemoval } from './confirmRemoval'
import { consumeCraftedItem, craftedItemGroup, dailyCraftingOptions, dailyCraftingSources, dailyPreparationCount, remainingCraftedItems, type DailyCraftingSource } from './dailyCrafting'
import { EntryDescription } from './EntryDescription'
import { DeferredDetails } from './DeferredDetails'
import { SearchableSelect } from './SearchableSelect'
import { DamageRoll, SpellActions } from './SpellDamage'
import { activePotionEffects, energyPotionTypes, potionChange, potionEffect, potionRoll, untypedEnergyPotion } from './potions'
import { gradedItemBase } from './gradedItems'
import type { Character } from './types'

type Preparation = NonNullable<Character['dailyItemPreparations']>[string][number]

function CraftingPicker({ c, entries, save, source, index, current, inline = false }: SectionProps & {
  source: DailyCraftingSource; index: number; current: Preparation; inline?: boolean
}) {
  const [ready, setReady] = useState(false)
  const rank = source.ranks?.[index]
  const options = useMemo(() => {
    if (!ready) return []
    const indices = !current && source.ranks
      ? source.ranks.flatMap((_, slot) => slot < source.count && !c.dailyItemPreparations?.[source.id]?.[slot] ? [slot] : [])
      : [index]
    return indices.flatMap(slot => {
      const rank = source.ranks?.[slot]
      return dailyCraftingOptions(c, entries, source, rank).map(entry => ({
        entry, rank, index: slot, value: !current && source.ranks ? `${slot}:${entry.id}` : entry.id,
      }))
    })
  }, [c, entries, source, index, current, ready])
  const byId = useMemo(() => new Map(options.map(option => [option.value, option])), [options])
  const label = !current && source.ranks ? 'Add scroll' : source.kind === 'talisman' && !current ? 'Add talisman'
    : `${source.name} ${rank ? `rank ${rank} scroll` : `item ${index + 1}`}`
  const used = !!current && current.remaining < current.quantity
  const available = !!current && (!ready || options.some(option => option.entry.id === current.entryId))
  const update = (next: Preparation, slot = index) => {
    const items = [...(c.dailyItemPreparations?.[source.id] ?? [])]
    while (items.length <= slot) items.push(null)
    items[slot] = next
    save({ dailyItemPreparations: { ...c.dailyItemPreparations, [source.id]: items } })
  }
  const Wrapper = inline ? 'span' : 'div'
  return <Wrapper className="row">
    <SearchableSelect aria-label={label} value={current?.entryId ?? ''} alwaysSearchable
      optionSpell={value => byId.get(value)?.entry}
      optionLevel={value => byId.get(value)?.rank ?? byId.get(value)?.entry.level}
      onPrepare={() => setReady(true)} disabled={index >= source.count || used}
      onChange={event => {
        if (index >= source.count || used) return
        const option = byId.get(event.target.value)
        if (event.target.value && !option) return
        const next = option ? { entryId: option.entry.id, name: option.entry.name, rank: option.rank,
          quantity: source.quantity, remaining: source.quantity } : null
        if (current && current.entryId !== next?.entryId) confirmRemoval(`prepared item "${current.name}"`, () => update(next))
        else if (!current) update(next, option?.index)
      }}>
      <option value="">{source.kind === 'talisman' || !current && source.ranks ? '+' : rank ? `Rank ${rank} scroll` : 'Choose item'}</option>
      {current && !options.some(option => option.entry.id === current.entryId)
        && <option value={current.entryId} disabled={!available}>{source.kind === 'talisman'
          ? gradedItemBase({ name: current.name, traits: ['Talisman'] }) : current.name}{available ? '' : ' (unavailable)'}</option>}
      {options.map(({ entry, rank, value }) => <option key={value} value={value}>{source.kind === 'talisman'
        ? `${gradedItemBase(entry)} (${String(entry.level).padStart(2, '0')})`
        : !current && source.ranks ? `${entry.name} (${String(rank).padStart(2, '0')})` : entry.name}</option>)}
    </SearchableSelect>
    {current && <span>{current.remaining}/{current.quantity}</span>}
  </Wrapper>
}

export function DailyCraftingAdd({ c, entries, save, source }: SectionProps & { source: DailyCraftingSource }) {
  const preparations = c.dailyItemPreparations?.[source.id] ?? []
  const index = Array.from({ length: source.count }, (_, index) => index)
    .find(index => source.ranks ? !preparations[index] : !preparations[index]?.remaining)
  return index === undefined ? null : <CraftingPicker c={c} entries={entries} save={save}
    source={source} index={index} current={null} inline />
}

export function PreparedItemCounter({ c, entries, save, source, item, individual = false }: SectionProps & {
  source: DailyCraftingSource; item: NonNullable<Preparation>; individual?: boolean
}) {
  const preparations = c.dailyItemPreparations?.[source.id] ?? []
  const count = preparations.reduce((sum, current) => sum + (current?.entryId === item.entryId ? current.remaining : 0), 0)
  const removable = preparations.findLastIndex(current => current?.entryId === item.entryId && current.remaining > 0)
  const partial = preparations.findIndex((current, index) => index < source.count
    && current?.entryId === item.entryId && current.remaining > 0 && current.remaining < source.quantity)
  const firstEmpty = Array.from({ length: source.count }, (_, index) => index)
    .find(index => !preparations[index]?.remaining)
  const cauldron = source.id === 'cauldron'
  const step = cauldron && !individual ? source.quantity : 1
  const existing = preparations.findIndex(current => current?.entryId === item.entryId && current.remaining > 0)
  const empty = preparations.findIndex(current => !current?.remaining)
  const target = cauldron ? existing >= 0 ? existing : empty >= 0 ? empty : preparations.length
    : partial >= 0 ? partial : firstEmpty
  const allowed = target !== undefined && dailyPreparationCount(c, source) + (cauldron ? step : partial >= 0 ? 1 : source.quantity)
    <= source.count * source.quantity && dailyCraftingOptions(c, entries, source).some(entry => entry.id === item.entryId)
  return <span className="formula-batches">
    <button type="button" aria-label={`Decrease ${source.name} ${item.name} items`} disabled={removable < 0}
      onClick={() => confirmRemoval(`prepared item "${item.name}"`, () => {
        let next = c.dailyItemPreparations ?? {}
        for (let removed = 0; removed < Math.min(step, count); removed++) {
          const index = next[source.id].findLastIndex(current => current?.entryId === item.entryId && current.remaining > 0)
          next = consumeCraftedItem({ ...c, dailyItemPreparations: next }, source.id, index)
        }
        save({ dailyItemPreparations: next })
      })}>-</button>
    <span aria-label={`Daily ${source.name} ${item.name} items`}>{count}</span>
    <button type="button" aria-label={`Increase ${source.name} ${item.name} items`} disabled={!allowed}
      onClick={() => {
        if (target === undefined || !allowed) return
        const next = [...preparations]
        const quantity = cauldron ? (preparations[target]?.remaining ?? 0) + step
          : partial >= 0 ? preparations[partial]!.remaining + 1 : source.quantity
        next[target] = { ...item, quantity, remaining: quantity }
        save({ dailyItemPreparations: { ...c.dailyItemPreparations, [source.id]: next } })
      }}>+</button>
  </span>
}

function ItemPreparations({ c, entries, save, source }: SectionProps & { source: DailyCraftingSource }) {
  const preparations = c.dailyItemPreparations?.[source.id] ?? []
  const firstEmpty = Array.from({ length: source.count }, (_, index) => index)
    .find(index => !preparations[index]?.remaining)
  const groups = new Map(preparations.filter((item): item is NonNullable<Preparation> => !!item && item.remaining > 0)
    .map(item => [item.entryId, item]))
  const byId = useMemo(() => new Map(entries.map(entry => [entry.id, entry])), [entries])
  return <>
    {[...groups.values()].map(item => <div className="row" key={item.entryId}>
      <EntryDescription name={source.kind === 'talisman' ? gradedItemBase({ name: item.name, traits: ['Talisman'] }) : item.name}
        entry={byId.get(item.entryId)} />
      <PreparedItemCounter c={c} entries={entries} save={save} source={source} item={item} />
    </div>)}
    {firstEmpty !== undefined && <CraftingPicker c={c} entries={entries} save={save}
      source={source} index={firstEmpty} current={null} />}
  </>
}

export function DailyCraftingPreparations({ c, entries, save, excludeDirect = false }: SectionProps & { excludeDirect?: boolean }) {
  const active = dailyCraftingSources(c, entries)
  const sources = active.filter(source => source.id !== 'cauldron'
    && (!excludeDirect || source.kind !== 'talisman' && !source.ranks))
  for (const [id, items] of Object.entries(c.dailyItemPreparations ?? {})) {
    if (!active.some(source => source.id === id) && items.some(Boolean))
      sources.push({ id, name: id.replaceAll('-', ' '), kind: 'potion', count: 0, quantity: 1, maxLevel: 0 })
  }
  return <>{c.systems.includes('pf2e') && activeFeatsNamed(c, 'Herbalist Dedication').length > 0 && <label>
    <input type="checkbox" checked={!!c.herbalistWilderness}
      onChange={event => save({ herbalistWilderness: event.target.checked })} /> Prepared in wilderness
  </label>}
    {sources.map(source => {
      const preparations = c.dailyItemPreparations?.[source.id] ?? []
      const prepared = dailyPreparationCount(c, source)
      const firstEmpty = Array.from({ length: source.count }, (_, index) => index).find(index => !preparations[index])
      return <div className="col" key={source.id}>
        <h4>{source.kind === 'talisman' ? 'Talismans' : source.ranks ? 'Scrolls' : source.name} <small>{prepared}/{source.count * source.quantity}{source.kind !== 'talisman' && !source.ranks && ' Prepared'}</small></h4>
        {!source.ranks ? <ItemPreparations c={c} entries={entries} save={save} source={source} />
          : Array.from({ length: Math.max(source.count, preparations.length) }, (_, index) =>
          !preparations[index] && index !== firstEmpty ? null
            : <CraftingPicker key={index} c={c} entries={entries} save={save} source={source} index={index} current={preparations[index] ?? null} />)}
        {source.kind !== 'talisman' && prepared > 0 && <button type="button" onClick={() => {
          const reset = () => save({ dailyItemPreparations: { ...c.dailyItemPreparations, [source.id]: [] } })
          if (preparations.some(item => item && item.remaining > 0)) confirmRemoval(`unused ${source.name} items at daily preparations`, reset)
          else reset()
        }}>Daily preparations</button>}
      </div>
    })}
  </>
}

export function PotionRolls({ name }: { name: string }) {
  const [energy, setEnergy] = useState('')
  const damage = potionRoll(name, energy)
  if (!damage) return null
  const chooseEnergy = untypedEnergyPotion(name)
  const healing = damage.label === 'Healing'
  return <span className="row">
    {chooseEnergy && <select aria-label={`${name} damage type`} value={energy} onChange={event => setEnergy(event.target.value)}>
      <option value="">Damage type</option>
      {energyPotionTypes(name).map(type => <option key={type}>{type}</option>)}
    </select>}
    <DamageRoll key={`${name}:${energy}`} name={name} damage={healing ? { ...damage, hideLabel: true, type: '' } : damage} disabled={chooseEnergy && !energy}
      actions={name.includes('Retaliation') ? undefined : 'Single Action'}
      showFormula toggleResult preserveDamage resultOnButton omitDamageLabel />
  </span>
}

export function CheetahElixirToggle({ c, save, name }: Pick<SectionProps, 'c' | 'save'> & { name: string }) {
  const effect = potionEffect(name)
  if (effect?.family !== "Cheetah's Elixir") return null
  return <input type="checkbox" aria-label={`${effect.label} active (inventory)`}
    checked={activePotionEffects(c).some(active => active.label === effect.label)}
    onChange={event => save(potionChange(c, effect.label, event.target.checked))} />
}

export function DailyCraftedInventory({ c, entries, save, scrolls = false, category, hideHeading = false, sectioned = false }: SectionProps & {
  scrolls?: boolean; category?: 'Elixirs' | 'Potions' | 'Talismans' | 'Other'; hideHeading?: boolean; sectioned?: boolean
}) {
  const byId = useMemo(() => new Map(entries.filter(entry => !entry.deleted).map(entry => [entry.id, entry])), [entries])
  const items = remainingCraftedItems(c, scrolls)
  if (!items.length) return null
  const sources = dailyCraftingSources(c, entries)
  const groups = new Map<string, typeof items>()
  for (const item of items) {
    const source = sources.find(source => source.id === item.source)
    const group = craftedItemGroup(source, byId.get(item.item.entryId))
    if (category === 'Other' && ['Elixirs', 'Potions', 'Talismans'].includes(group)) continue
    if (category && category !== 'Other' && group !== category) continue
    groups.set(group, [...(groups.get(group) ?? []), item])
  }
  const ability = scrolls ? classSpellcasting(c, entries)?.ability ?? c.spellcasting?.ability : undefined
  return <>{[...groups].sort(([a], [b]) => a.localeCompare(b)).map(([group, prepared]) => {
    const sourceIds = new Set(prepared.map(row => row.source))
    const groupSources = sources.filter(source => sourceIds.has(source.id))
    const limit = groupSources.reduce((sum, source) => sum + source.count * source.quantity, 0)
    const used = groupSources.reduce((sum, source) => sum + dailyPreparationCount(c, source), 0)
    const stacks = new Map<string, typeof prepared>()
    for (const row of prepared) {
      const key = `${row.source}:${row.item.entryId}:${row.item.rank ?? ''}`
      const stack = stacks.get(key)
      if (stack) stack.push(row)
      else stacks.set(key, [row])
    }
    const inventory = [...stacks].map(([key, stack]) => {
      const { source, index, item } = stack[0]
      const craftingSource = sources.find(candidate => candidate.id === source)
      const entry = byId.get(item.entryId)
      const name = item.rank ? `${item.name} (rank ${item.rank})` : group === 'Talismans'
        ? gradedItemBase({ name: item.name, traits: ['Talisman'] }) : item.name
      const removeScroll = scrolls && <button type="button" className="spell-remove"
        aria-label={`Remove prepared scroll ${name}`} title="Clear slot"
        onClick={() => confirmRemoval(`prepared scroll "${name}"`, () => {
          const preparations = [...(c.dailyItemPreparations?.[source] ?? [])]
          preparations[index] = null
          save({ dailyItemPreparations: { ...c.dailyItemPreparations, [source]: preparations } })
        })}>×</button>
      if (scrolls && scrollThaumaturgy(c) && entry && item.rank) {
        const dc = classDifficultyClass(c, entries)
        return <section className="spell-slot-group" key={key}>
          <h5>Spell Rank {item.rank}</h5><SpellColumns />
          <ul><SpellItem c={c} entries={entries} name={item.name} entry={entry} rank={item.rank}
            saveDC={dc} attackBonus={dc === undefined ? undefined : dc - 10} spellcastingModifier={abilityMod(c.abilities.cha)}
            nameControl={<><EntryDescription name={item.name} entry={entry} deferDetails />{removeScroll}</>} /></ul>
        </section>
      }
      return <div className={!scrolls && group === 'Talismans' ? 'daily-talisman-row'
        : !scrolls && group === 'Potions' ? 'row' : 'gear-card'} key={key}>
        <strong><EntryDescription name={name} entry={entry} deferDetails />{removeScroll}</strong>
        {!scrolls && craftingSource ? <PreparedItemCounter c={c} entries={entries} save={save} source={craftingSource} item={item} individual={group === 'Potions'} />
          : <span>{stack.reduce((sum, row) => sum + row.item.remaining, 0)}</span>}
        {item.rank && <SpellActions c={c} name={item.name} rank={item.rank} entry={entry}
          spellcastingModifier={ability ? abilityMod(c.abilities[ability]) : undefined} />}
        {!scrolls && group === 'Elixirs' && <CheetahElixirToggle c={c} save={save} name={item.name} />}
        {!scrolls && (group === 'Potions' || group === 'Elixirs') && <PotionRolls name={item.name} />}
        {!scrolls && !['Potions', 'Talismans'].includes(group) && <button type="button" aria-label={`Use crafted ${name}`}
          onClick={() => confirmRemoval(`crafted item "${name}"`, () => {
            save({ dailyItemPreparations: consumeCraftedItem(c, source, index),
              ...(potionEffect(item.name) ? potionChange(c, item.name, true) : {}) })
          })}>Use</button>}
      </div>
    })
    return sectioned ? <DeferredDetails key={group}>
      <summary className="character-section-summary"><strong>{group}</strong><span>{limit > 0
        ? `${used}/${limit} Prepared` : prepared.reduce((sum, row) => sum + row.item.remaining, 0)}</span></summary>
      <div className="character-section-content">{inventory}</div>
    </DeferredDetails> : <div className="col" key={group}>
      {!scrolls && !hideHeading && <h4>{group}{limit > 0 && <small> {used}/{limit} Prepared</small>}</h4>}
      {inventory}
    </div>
  })}</>
}
