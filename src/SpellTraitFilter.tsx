import { useState } from 'react'
import { PickerDialog } from './PickerDialog'
import type { ContentEntry } from './types'

export function spellTraits(entries: Iterable<ContentEntry>) {
  const traits = new Map<string, string>()
  for (const entry of entries) for (const trait of entry.traits) {
    const label = trait.trim()
    const key = label.toLowerCase()
    if (key && !traits.has(key)) traits.set(key, label)
  }
  return [...traits.entries()].sort((a, b) => a[1].localeCompare(b[1]))
}

export function matchesSpellTrait(entry: ContentEntry | undefined, traits: string[]) {
  return traits.every(trait => entry?.traits.some(value => value.trim().toLowerCase() === trait))
}

export function SpellTraitFilter({ selected, traits, onChange, label = 'Spell traits', title = 'Traits' }: {
  selected: string[]; traits: [string, string][]; onChange: (selected: string[]) => void
  label?: string; title?: string
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [container, setContainer] = useState<HTMLElement>()
  const options = new Map(traits)
  for (const value of selected) if (!options.has(value)) options.set(value, value)
  const visible = [...options]
    .sort((a, b) => a[1].localeCompare(b[1]))
    .filter(([key, label]) => `${key} ${label}`.toLowerCase().includes(query.trim().toLowerCase()))
  const close = () => { setOpen(false); setQuery('') }
  return <>
    <button type="button" aria-label={label} aria-haspopup="dialog" aria-expanded={open}
      onClick={event => {
        setContainer(event.currentTarget.closest('dialog[open]') ?? undefined)
        setOpen(true)
      }}>{selected.length ? `${title} (${selected.length})` : `All ${title}`}</button>
    {open && <PickerDialog label={`${label} picker`} searchLabel={`Search ${label.toLowerCase()}`} query={query}
      onQuery={setQuery} onClose={close} closeLabel="Done" container={container}>
      <ul className="feat-modal-list gear-trait-options">
        {visible.map(([key, label]) => <li key={key}><label>
          <input type="checkbox" checked={selected.includes(key)} onChange={event => onChange(event.target.checked
            ? [...selected, key] : selected.filter(value => value !== key))} /> {label}
        </label></li>)}
      </ul>
    </PickerDialog>}
  </>
}
