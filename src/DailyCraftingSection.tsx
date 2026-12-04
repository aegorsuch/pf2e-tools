import { useMemo, useState } from 'react'
import { abilityMod, activeFeatsNamed, classSpellcasting, type SectionProps } from './builder'
import { confirmRemoval } from './confirmRemoval'
import { dailyCraftingOptions, dailyCraftingSources, remainingCraftedItems, type DailyCraftingSource } from './dailyCrafting'
import { EntryDescription } from './EntryDescription'
import { SearchableSelect } from './SearchableSelect'
import { SpellActions } from './SpellDamage'
import type { Character } from './types'

type Preparation = NonNullable<Character['dailyItemPreparations']>[string][number]

function CraftingPicker({ c, entries, save, source, index, current }: SectionProps & {
  source: DailyCraftingSource; index: number; current: Preparation
}) {
  const [ready, setReady] = useState(false)
  const rank = source.ranks?.[index]
  const options = useMemo(() => ready ? dailyCraftingOptions(c, entries, source, rank) : [],
    [c, entries, source, rank, ready])
  const byId = useMemo(() => new Map(options.map(entry => [entry.id, entry])), [options])
  const label = `${source.name} ${rank ? `rank ${rank} scroll` : `item ${index + 1}`}`
  const used = !!current && current.remaining < current.quantity
  const available = !!current && (!ready || options.some(entry => entry.id === current.entryId))
  const update = (next: Preparation) => {
    const items = [...(c.dailyItemPreparations?.[source.id] ?? [])]
    while (items.length <= index) items.push(null)
    items[index] = next
    save({ dailyItemPreparations: { ...c.dailyItemPreparations, [source.id]: items } })
  }
  return <div className="row">
    <SearchableSelect aria-label={label} value={current?.entryId ?? ''} alwaysSearchable
      optionSpell={value => byId.get(value)} optionLevel={value => byId.get(value)?.level}
      onPrepare={() => setReady(true)} disabled={index >= source.count || used}
      onChange={event => {
        if (index >= source.count || used) return
        const entry = options.find(option => option.id === event.target.value)
        if (event.target.value && !entry) return
        const next = entry ? { entryId: entry.id, name: entry.name, rank, quantity: source.quantity, remaining: source.quantity } : null
        if (current && current.entryId !== next?.entryId) confirmRemoval(`prepared item "${current.name}"`, () => update(next))
        else if (!current) update(next)
      }}>
      <option value="">{rank ? `Rank ${rank} scroll` : 'Choose item'}</option>
      {current && !options.some(entry => entry.id === current.entryId)
        && <option value={current.entryId} disabled={!available}>{current.name}{available ? '' : ' (unavailable)'}</option>}
      {options.map(entry => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
    </SearchableSelect>
    {current && <span>{current.remaining}/{current.quantity}</span>}
  </div>
}

export function DailyCraftingPreparations({ c, entries, save }: SectionProps) {
  const active = dailyCraftingSources(c, entries)
  const sources = [...active]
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
      const prepared = preparations.filter(Boolean).length
      const firstEmpty = Array.from({ length: source.count }, (_, index) => index).find(index => !preparations[index])
      return <div className="col" key={source.id}>
        <h4>{source.name} <small>{prepared}/{source.count} Prepared</small></h4>
        {Array.from({ length: Math.max(source.count, preparations.length) }, (_, index) =>
          !preparations[index] && !source.ranks && index !== firstEmpty ? null
            : <CraftingPicker key={index} c={c} entries={entries} save={save} source={source} index={index} current={preparations[index] ?? null} />)}
        {prepared > 0 && <button type="button" onClick={() => {
          const reset = () => save({ dailyItemPreparations: { ...c.dailyItemPreparations, [source.id]: [] } })
          if (preparations.some(item => item && item.remaining > 0)) confirmRemoval(`unused ${source.name} items at daily preparations`, reset)
          else reset()
        }}>Daily preparations</button>}
      </div>
    })}
  </>
}

const GROUPS: Record<DailyCraftingSource['kind'], string> = {
  potion: 'Potions and Oils', talisman: 'Talismans', catalyst: 'Spell Catalysts',
  healing: 'Herbal Items', medical: 'Medical Items', alchemy: 'Alchemical Items',
  'scroll-cache': 'Scrolls', 'scroll-esoterica': 'Scrolls',
}

export function DailyCraftedInventory({ c, entries, save, scrolls = false }: SectionProps & { scrolls?: boolean }) {
  const items = remainingCraftedItems(c, scrolls)
  if (!items.length) return null
  const sources = dailyCraftingSources(c, entries)
  const groups = new Map<string, typeof items>()
  for (const item of items) {
    const source = sources.find(source => source.id === item.source)
    const group = source ? GROUPS[source.kind] : 'Crafted Items'
    groups.set(group, [...(groups.get(group) ?? []), item])
  }
  const byId = new Map(entries.filter(entry => !entry.deleted).map(entry => [entry.id, entry]))
  const ability = scrolls ? classSpellcasting(c, entries)?.ability ?? c.spellcasting?.ability : undefined
  return <>{[...groups].map(([group, prepared]) => <div className="col" key={group}>
    {!scrolls && <h4>{group}</h4>}
    {prepared.map(({ source, index, item }) => {
      const entry = byId.get(item.entryId)
      const name = item.rank ? `${item.name} (rank ${item.rank})` : item.name
      return <div className="gear-card" key={`${source}:${index}`}>
        <strong><EntryDescription name={name} entry={entry} /></strong>
        <span>{item.remaining}</span>
        {item.rank && <SpellActions name={item.name} rank={item.rank} entry={entry}
          spellcastingModifier={ability ? abilityMod(c.abilities[ability]) : undefined} />}
        <button type="button" aria-label={`${scrolls ? 'Cast' : 'Use'} crafted ${name}`}
          onClick={() => confirmRemoval(`crafted item "${name}"`, () => {
            const next = [...(c.dailyItemPreparations?.[source] ?? [])]
            next[index] = { ...item, remaining: item.remaining - 1 }
            save({ dailyItemPreparations: { ...c.dailyItemPreparations, [source]: next } })
          })}>{scrolls ? 'Cast' : 'Use'}</button>
      </div>
    })}
  </div>)}</>
}
