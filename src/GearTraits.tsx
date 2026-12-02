import { EntryDescription } from './EntryDescription'
import type { ContentEntry, GameSystem } from './types'

const traitCatalogs = new WeakMap<ContentEntry[], ReturnType<typeof indexTraits>>()

function indexTraits(entries: ContentEntry[]) {
  const definitions: { name: string; entry: ContentEntry }[] = []
  const groups: { name: string; entry: ContentEntry }[] = []
  let concealed: ContentEntry | undefined
  for (const entry of entries) {
    if (entry.deleted) continue
    if (entry.kind === 'trait') definitions.push({ name: entry.name.toLowerCase(), entry })
    else if (entry.kind === 'weaponGroup') groups.push({ name: entry.name.toLowerCase(), entry })
    else if (!concealed && entry.kind === 'item' && entry.systems.includes('sf2e')
      && /^Smuggler's Grip(?:\s*\(|$)/i.test(entry.name)) concealed = entry
  }
  definitions.sort((a, b) => b.name.length - a.name.length)
  return { definitions, groups, concealed, resolved: new Map<string, ContentEntry | undefined>() }
}

function traitDefinition(catalog: ReturnType<typeof indexTraits>, name: string, system?: GameSystem) {
  const key = `${system ?? ''}:${name}`
  if (catalog.resolved.has(key)) return catalog.resolved.get(key)
  const matches = (definition: (typeof catalog.definitions)[number]) =>
    name === definition.name || name.startsWith(`${definition.name} `)
  const entry = catalog.definitions.find(definition => (!system || definition.entry.systems.includes(system)) && matches(definition))?.entry
    ?? catalog.definitions.find(matches)?.entry
    ?? (system === 'sf2e' && name === 'concealed' ? catalog.concealed : undefined)
  catalog.resolved.set(key, entry)
  return entry
}

export const formatTraitLabel = (trait: string) =>
  trait.replace(/(^|,\s*|-)([a-z])/g, (_, prefix: string, letter: string) => prefix + letter.toUpperCase())

export function GearTraits({ traits, entries, system, weaponGroup, boost }: { traits: string[]; entries: ContentEntry[]; system?: GameSystem; weaponGroup?: string;
  boost?: { active: boolean; disabled?: boolean; toggle: () => void } }) {
  let catalog = traitCatalogs.get(entries)
  if (!catalog) {
    catalog = indexTraits(entries)
    traitCatalogs.set(entries, catalog)
  }
  const groupName = weaponGroup?.trim()
  const group = groupName ? catalog.groups.find(({ name, entry }) =>
    (!system || entry.systems.includes(system)) && name === groupName.toLowerCase())?.entry
    : undefined
  const sharedGroup = groupName && traits.some(trait => trait.trim().toLowerCase() === groupName.toLowerCase())
  const labels = [...traits.map(trait => ({ name: trait, kind: 'trait' as const })),
    ...(groupName && !sharedGroup ? [{ name: groupName, kind: 'group' as const }] : [])]
  return <div className="gear-traits">
    {labels.sort((a, b) => a.name.localeCompare(b.name)).map(({ name: trait, kind }) => {
      const name = trait.trim().toLowerCase()
      const entry = kind === 'group' ? group
        : traitDefinition(catalog, name, system)
      if (kind === 'trait' && /^boost(?:\s|$)/i.test(trait) && boost) return <span key={`${kind}:${trait}`} className="boost-trait">
        <button type="button" className="gear-trait boost-toggle" aria-pressed={boost.active} disabled={boost.disabled && !boost.active}
          onClick={event => { event.stopPropagation(); boost.toggle() }}>{formatTraitLabel(trait)}</button>
        <EntryDescription name={formatTraitLabel(trait)} entry={entry} buttonLabel="Details" className="picker-details" />
      </span>
      const combined = kind === 'trait' && sharedGroup && name === groupName?.toLowerCase()
      return <EntryDescription key={`${kind}:${trait}`} name={formatTraitLabel(trait)} entry={entry} className="gear-trait"
        dialogContent={combined && <p><strong>Weapon group:</strong>{' '}
          {group?.description || 'Description unavailable. Sync Archives of Nethys content to load it.'}
          {typeof group?.data.url === 'string' && <> <a href={group.data.url} target="_blank" rel="noreferrer">Archives of Nethys</a></>}
        </p>} />
    })}
  </div>
}
