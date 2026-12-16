import { useMemo, useState } from 'react'
import { abilityMod, activeFeatsNamed, classDifficultyClass, classSpellcasting, classSpellSlots, junkomancerSpellSlots, spellDifficultyClass, technomancerFirmwareLanguages, wizardArchetypeSpellSlots, wizardSchoolBookSpells, type SectionProps } from './builder'
import { scrollThaumaturgy } from './thaumaturge'
import { confirmRemoval } from './confirmRemoval'
import { EntryDescription } from './EntryDescription'
import { SearchableSelect } from './SearchableSelect'
import { SpellActions } from './SpellDamage'
import { SelectedSlotSpell, SpellColumns, SpellItem } from './SpellsSection'
import { TECHNOMANCER_LANGUAGE_RULES } from './technomancer'
import type { Character, ContentEntry } from './types'

type Preparation = NonNullable<Character['scrollAdeptPreparations']>[number]
type ScrollOption = { entry: ContentEntry; rank: number }

function indexSpellOptions(options: ContentEntry[]) {
  const byId = new Map<string, ContentEntry>()
  for (const option of options) if (!byId.has(option.id)) byId.set(option.id, option)
  return byId
}

function scrollSpell(entry: ContentEntry, c: Character) {
  return entry.kind === 'spell' && !entry.deleted && entry.systems.some(system => c.systems.includes(system))
    && entry.level > 0 && !entry.traits.some(trait => /^(cantrip|focus)$/i.test(trait))
}

export function scrollAdeptLimits(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e') || !activeFeatsNamed(c, 'Scroll Adept').length) return undefined
  const classSlots = classSpellSlots(c)
  const slots = classSlots ?? c.spellcasting?.slots ?? {}
  const wizardSlots = wizardArchetypeSpellSlots(c) ?? {}
  const highest = Math.max(0, ...[slots, wizardSlots].flatMap(table => Object.entries(table)
    .filter(([rank, count]) => Number(rank) > 0 && count > 0).map(([rank]) => Number(rank))),
  c.className === 'Wizard' && !classSlots ? c.level >= 19 ? 10 : Math.ceil(c.level / 2) : 0)
  const proficiency = Math.max(classSpellcasting(c, entries)?.rank ?? 0,
    activeFeatsNamed(c, 'Master Wizard Spellcasting').length ? 3 : 0)
  return { count: proficiency >= 4 ? 4 : proficiency >= 3 ? 3 : 2, maxRank: Math.max(0, highest - 2) }
}

export function scrollAdeptOptions(c: Character, entries: ContentEntry[], maxRank: number) {
  const book = wizardSchoolBookSpells(c, entries) ?? c.spells ?? []
  const byId = new Map(entries.filter(entry => scrollSpell(entry, c)).map(entry => [entry.id, entry]))
  const byName = new Map([...byId.values()].map(entry => [entry.name, entry]))
  const options = new Map<string, { entry: ContentEntry; rank: number }>()
  for (const known of book) {
    if (known.cantrip || c.className !== 'Wizard' && !known.bookSlot?.startsWith('wizard:')) continue
    const entry = known.entryId ? byId.get(known.entryId) : byName.get(known.name)
    if (!entry || !String(entry.data.tradition ?? '').split(/,\s*/).some(tradition => /^arcane$/i.test(tradition))) continue
    for (let rank = entry.level; rank <= maxRank; rank++) options.set(JSON.stringify([entry.id, rank]), { entry, rank })
  }
  return [...options.values()].sort((a, b) => a.entry.name.localeCompare(b.entry.name) || a.rank - b.rank)
}

function AdeptPicker({ index, available, onChange }: {
  index: number; available: ScrollOption[]; onChange: (value: string) => void
}) {
  const [ready, setReady] = useState(false)
  const options = ready ? available : []
  const optionFor = (value: string) => options.find(option => JSON.stringify([option.entry.id, option.rank]) === value)
  return <SearchableSelect aria-label={`Scroll Adept scroll ${index + 1}`} value=""
    alwaysSearchable primaryDetails onPrepare={() => setReady(true)}
    optionSpell={value => optionFor(value)?.entry} optionLevel={value => optionFor(value)?.entry.level}
    renderDetails={value => {
      const option = optionFor(value)
      return option && <SpellGemDetails spell={option.entry} rank={option.rank} />
    }} onChange={event => onChange(event.target.value)}>
    <option value="">+</option>
    {options.map(option =>
      <option key={`${option.entry.id}:${option.rank}`} value={JSON.stringify([option.entry.id, option.rank])}>
        {option.entry.name} (rank {option.rank})
      </option>)}
  </SearchableSelect>
}

export function ScrollAdept({ c, entries, save, inventory = false }: SectionProps & { inventory?: boolean }) {
  const limits = scrollAdeptLimits(c, entries)
  const preparations = c.scrollAdeptPreparations ?? []
  if (!limits && !preparations.some(Boolean)) return null
  const options = limits ? scrollAdeptOptions(c, entries, limits.maxRank) : []
  const count = Math.max(limits?.count ?? 0, preparations.length)
  const firstEmpty = limits ? Array.from({ length: limits.count }, (_, index) => index)
    .find(index => !preparations[index]) : undefined
  const nextRank = limits ? Array.from({ length: limits.maxRank }, (_, index) => index + 1)
    .find(rank => !preparations.some(preparation => preparation?.rank === rank)) : undefined
  const update = (index: number, value: Preparation) => {
    const next = [...preparations]
    while (next.length <= index) next.push(null)
    next[index] = value
    save({ scrollAdeptPreparations: next })
  }
  if (inventory) return <div className="col">
    {preparations.map((current, index) => {
      if (!current || current.used) return null
      const selected = entries.find(entry => entry.id === current.spellId && entry.kind === 'spell')
      return <div className="gear-card" key={index}>
        <strong><EntryDescription name={`${current.name} (rank ${current.rank})`} entry={selected} /></strong>
        <SpellActions c={c} name={current.name} rank={current.rank} entry={selected} spellcastingModifier={abilityMod(c.abilities.int)} />
        <button type="button" onClick={() => confirmRemoval(`scroll "${current.name}"`, () => update(index, { ...current, used: true }))}>Cast</button>
      </div>
    })}
  </div>
  const available = options.filter(option => option.rank === nextRank)
  const dc = spellDifficultyClass(c, entries)
  return <div className="class-spell-slots">
    <h4>Scroll Adept{firstEmpty !== undefined && nextRank !== undefined && <> <AdeptPicker index={firstEmpty}
      available={available} onChange={value => {
        const option = available.find(candidate => JSON.stringify([candidate.entry.id, candidate.rank]) === value)
        if (option) update(firstEmpty, { spellId: option.entry.id, name: option.entry.name, rank: option.rank })
      }} /></>}</h4>
    {Array.from({ length: count }, (_, index) => {
      const current = preparations[index]
      if (!current) return null
      const selected = entries.find(entry => entry.id === current.spellId && entry.kind === 'spell')
      return <section className="spell-slot-group" key={index}>
        <h5>Spell Rank {current.rank}{current.used && ' (Used)'}</h5>
        <SpellColumns />
        <ul><SpellItem c={c} entries={entries} name={current.name} entry={selected} rank={current.rank}
          saveDC={dc} attackBonus={dc === undefined ? undefined : dc - 10} spellcastingModifier={abilityMod(c.abilities.int)}
          nameControl={<SelectedSlotSpell name={current.name} entry={selected}
            heightened={selected ? Math.max(0, current.rank - selected.level) : 0}
            disabled={!limits || index >= limits.count || current.used} onClear={() => update(index, null)} />} /></ul>
      </section>
    })}
  </div>
}

export function viperGemRanks(c: Character, entries: ContentEntry[]) {
  if (!technomancerFirmwareLanguages(c, entries).has('Viper')) return []
  const slots = classSpellSlots(c) ?? {}
  return Object.entries(slots).filter(([rank, count]) => Number(rank) > 0 && count > 0)
    .map(([rank]) => Number(rank)).sort((a, b) => a - b)
}

export function viperGemOptions(c: Character, entries: ContentEntry[], rank: number) {
  const junkSlots = new Set(junkomancerSpellSlots(c).map(slot => slot.key))
  const known = (c.spells ?? []).filter(spell => !spell.cantrip && (!spell.bookSlot || junkSlots.has(spell.bookSlot)))
  const knownIds = new Set(known
    .map(spell => spell.entryId).filter(Boolean))
  const knownNames = new Set(known
    .map(spell => spell.name.toLowerCase()))
  const chipIds = new Set(c.equipment.filter(item => item.qty > 0 && /^\d+(?:st|nd|rd|th)-rank spell chip$/i.test(item.name))
    .map(item => item.spellChipSpell).filter(Boolean))
  const cache = c.technomancerProgrammingLanguage
    ? TECHNOMANCER_LANGUAGE_RULES[c.technomancerProgrammingLanguage].spellCache.slice(0, Math.max(0, ...viperGemRanks(c, entries)))
    : []
  const cacheNames = new Set(cache.map(name => name.toLowerCase()))
  return entries.filter(entry => scrollSpell(entry, c) && entry.systems.includes('sf2e') && entry.level <= rank
    && (knownIds.has(entry.id) || knownNames.has(entry.name.toLowerCase()) || chipIds.has(entry.id)
      || cacheNames.has(entry.name.toLowerCase())))
    .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id))
}

export function ViperSpellGems({ c, entries, save, inventory = false }: SectionProps & { inventory?: boolean }) {
  const ranks = viperGemRanks(c, entries)
  const preparations = c.viperSpellGems ?? {}
  const allRanks = [...new Set([...ranks, ...Object.keys(preparations).map(Number)])].sort((a, b) => a - b)
  const visibleRanks = inventory ? allRanks.filter(rank => preparations[rank] && !preparations[rank].used) : allRanks
  if (!visibleRanks.length) return null
  const update = (rank: number, value?: { spellId: string; name: string; used?: boolean }) => {
    const next = { ...preparations }
    if (value) next[rank] = value
    else delete next[rank]
    save({ viperSpellGems: next })
  }
  return <div className="class-spell-slots">{!inventory && <h4>Spell Gems</h4>}
    {visibleRanks.map(rank => <section className="spell-slot-group" key={rank}>
      <h5>Spell Rank {rank}</h5>
      <SpellColumns />
      <ul><ViperGemRow c={c} entries={entries} rank={rank}
        current={preparations[rank]} enabled={ranks.includes(rank)} inventory={inventory} update={value => update(rank, value)} /></ul>
    </section>)}
  </div>
}

function SpellGemDetails({ spell, rank }: { spell: ContentEntry; rank: number }) {
  return <span className="picker-spell-name">
    {rank > spell.level ? `+${rank - spell.level} ` : ''}
    <EntryDescription name={spell.name} entry={spell} deferDetails />
    {' '}<small>{spell.systems.map(system => system.toUpperCase()).join(' / ')}</small>
  </span>
}

function ViperGemRow({ c, entries, rank, current, enabled, inventory, update }: {
  c: Character; entries: ContentEntry[]; rank: number
  current?: { spellId: string; name: string; used?: boolean }; enabled: boolean; inventory: boolean
  update: (value?: { spellId: string; name: string; used?: boolean }) => void
}) {
  const [ready, setReady] = useState(false)
  const options = useMemo(() => enabled && ready ? viperGemOptions(c, entries, rank) : [],
    [c, entries, rank, enabled, ready])
  const optionsById = useMemo(() => indexSpellOptions(options), [options])
  const selected = entries.find(entry => entry.kind === 'spell' && entry.id === current?.spellId)
  const dc = spellDifficultyClass(c, entries)
  return <SpellItem c={c} entries={entries} name={current?.name ?? ''} entry={selected} rank={rank}
    saveDC={dc} attackBonus={dc === undefined ? undefined : dc - 10} spellcastingModifier={abilityMod(c.abilities.int)}
    nameControl={<>
      <button type="button" aria-label={`Cast spell gem rank ${rank}`} disabled={!current || !!current.used || !inventory && !enabled}
        onClick={() => current && confirmRemoval(`spell gem "${current.name}"`, () => update({ ...current, used: true }))}>Cast</button>
      {current ? <SelectedSlotSpell name={current.name} entry={selected} onClear={() => update()} disabled={current.used}
        heightened={selected ? Math.max(0, rank - selected.level) : 0} />
      : <SearchableSelect aria-label={`Rank ${rank} spell gem`} value=""
      alwaysSearchable primaryDetails optionSpell={id => optionsById.get(id)}
      optionLevel={id => optionsById.get(id)?.level} renderDetails={id => {
        const spell = optionsById.get(id)
        return spell && <SpellGemDetails spell={spell} rank={rank} />
      }} onPrepare={() => setReady(true)} disabled={!enabled} onChange={event => {
        const spell = optionsById.get(event.target.value)
        if (event.target.value && !spell) return
        update(spell ? { spellId: spell.id, name: spell.name } : undefined)
      }}>
      <option value="">Choose spell</option>
      {options.map(spell => <option key={spell.id} value={spell.id}>{spell.name}</option>)}
    </SearchableSelect>}
    </>} />
}

export function OwnedSpellChip({ c, entries, save, index }: SectionProps & { index: number }) {
  const [ready, setReady] = useState(false)
  const item = c.equipment[index]
  const rank = Number(/^(\d+)(?:st|nd|rd|th)-rank spell chip$/i.exec(item.name)?.[1])
  const options = useMemo(() => ready && rank ? entries.filter(spell => scrollSpell(spell, c)
    && spell.systems.includes('sf2e') && spell.level <= rank).sort((a, b) => a.name.localeCompare(b.name)) : [],
  [ready, rank, entries, c])
  const optionsById = useMemo(() => indexSpellOptions(options), [options])
  if (!rank) return null
  const selected = entries.find(spell => spell.kind === 'spell' && spell.id === item.spellChipSpell)
  return <SearchableSelect aria-label={`Spell on ${item.name}`} value={item.spellChipSpell ?? ''}
    alwaysSearchable primaryDetails onPrepare={() => setReady(true)}
    optionSpell={id => optionsById.get(id)} optionLevel={id => optionsById.get(id)?.level}
    renderDetails={id => {
        const spell = optionsById.get(id)
        return spell && <EntryDescription name={spell.name} entry={spell} className="picker-details" deferDetails />
      }} onChange={event => {
      const spell = optionsById.get(event.target.value)
      if (event.target.value && !spell) return
      const apply = () => save({ equipment: c.equipment.map((row, i) => i === index ? { ...row, spellChipSpell: spell?.id } : row) })
      if (item.spellChipSpell && item.spellChipSpell !== event.target.value) confirmRemoval('spell chip spell selection', apply)
      else apply()
    }}>
    <option value="">Choose spell</option>
    {item.spellChipSpell && !optionsById.has(item.spellChipSpell)
      && <option value={item.spellChipSpell} disabled>{selected?.name ?? item.spellChipSpell}</option>}
    {options.map(spell => <option key={spell.id} value={spell.id}>{spell.name}</option>)}
  </SearchableSelect>
}

export function OwnedScrollSpell({ c, entries, save, index, entry, gem = false }: SectionProps & { index: number; entry?: ContentEntry; gem?: boolean }) {
  const [ready, setReady] = useState(false)
  const item = c.equipment[index]
  const rank = Number((gem ? /^(\d+)(?:st|nd|rd|th)-rank spell gem$/i : /^(\d+)(?:st|nd|rd|th)-rank Scroll$/i).exec(item.name)?.[1])
  const options = useMemo(() => ready && rank ? entries.filter(spell => scrollSpell(spell, c) && spell.level <= rank)
    .sort((a, b) => a.name.localeCompare(b.name)) : [], [ready, rank, entries, c])
  const optionsById = useMemo(() => indexSpellOptions(options), [options])
  if (!rank || !entry) return null
  const spellId = gem ? item.spellGemSpell : item.scrollSpell
  const selected = entries.find(spell => spell.kind === 'spell' && spell.id === spellId)
  const casting = classSpellcasting(c, entries)
  const traditions = [...(casting?.traditions ?? []), ...(wizardArchetypeSpellSlots(c) ? ['Arcane'] : [])]
  const thaumaturgy = !gem && scrollThaumaturgy(c)
  const canCast = !!selected && (thaumaturgy || String(selected.data.tradition ?? '').split(/,\s*/)
    .some(tradition => traditions.some(known => known.toLowerCase() === tradition.toLowerCase())))
  const change = (patch: Partial<typeof item>) => save({ equipment: c.equipment.map((row, i) => i === index ? { ...row, ...patch } : row) })
  const picker = <SearchableSelect aria-label={`Spell on ${item.name}`} value={spellId ?? ''} alwaysSearchable primaryDetails onPrepare={() => setReady(true)}
      optionSpell={id => optionsById.get(id)} optionLevel={id => optionsById.get(id)?.level}
      renderDetails={id => {
        const spell = optionsById.get(id)
        return spell && (gem ? <SpellGemDetails spell={spell} rank={rank} />
          : <EntryDescription name={spell.name} entry={spell} className="picker-details" deferDetails />)
      }}
      onChange={event => {
        const spell = optionsById.get(event.target.value)
        if (event.target.value && !spell) return
        const apply = () => change(gem ? { spellGemSpell: spell?.id } : { scrollSpell: spell?.id })
        if (spellId && spellId !== event.target.value) confirmRemoval(`${gem ? 'spell gem' : 'scroll'} spell selection`, apply)
        else apply()
      }}>
      <option value="">Choose spell</option>
      {spellId && !optionsById.has(spellId)
        && <option value={spellId} disabled>{selected?.name ?? spellId}</option>}
      {options.map(spell => <option key={spell.id} value={spell.id}>{spell.name}</option>)}
    </SearchableSelect>
  const cast = () => {
    if (!selected || !canCast) return
    confirmRemoval(`${gem ? 'spell gem' : 'scroll'} "${selected.name}"`, () => {
      if (item.qty > 1) change({ qty: item.qty - 1 })
      else save({ equipment: c.equipment.filter((_, i) => i !== index) })
    })
  }
  if (gem || thaumaturgy) {
    const dc = thaumaturgy ? classDifficultyClass(c, entries) : spellDifficultyClass(c, entries)
    return <section className="spell-slot-group">
      <h5>Spell Rank {rank}</h5>
      <SpellColumns />
      <ul><SpellItem c={c} entries={entries} name={selected?.name ?? spellId ?? ''} entry={selected} rank={rank}
        saveDC={dc} attackBonus={dc === undefined ? undefined : dc - 10}
        spellcastingModifier={abilityMod(c.abilities[thaumaturgy ? 'cha' : c.spellcasting?.ability ?? casting?.ability ?? 'int'])}
        nameControl={<>
          <button type="button" aria-label={`Cast ${gem ? 'spell gem' : 'scroll'} ${selected?.name ?? item.name}`} disabled={!canCast} onClick={cast}>Cast</button>
          {spellId ? <SelectedSlotSpell name={selected?.name ?? spellId} entry={selected}
            heightened={selected ? Math.max(0, rank - selected.level) : 0} onClear={() => change(gem ? { spellGemSpell: undefined } : { scrollSpell: undefined })} /> : picker}
        </>} /></ul>
    </section>
  }
  return <span className="row">
    {picker}
    {selected && <><EntryDescription name={selected.name} entry={selected} buttonSuffix={rank > selected.level ? ` (+${rank - selected.level})` : undefined} />
      <SpellActions c={c} name={selected.name} rank={rank} entry={selected}
        spellcastingModifier={abilityMod(c.abilities[c.spellcasting?.ability ?? classSpellcasting(c, entries)?.ability ?? 'int'])} />
      <button type="button" disabled={!canCast} onClick={cast}>Cast</button></>}
  </span>
}
