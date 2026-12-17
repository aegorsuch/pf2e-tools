import { activeFeatsNamed, classDifficultyClass, ranksAt, type SectionProps } from './builder'
import { EntryDescription } from './EntryDescription'
import { formulaKey as key, knownFormulas } from './formulas'
import { preparedByCategory } from './FormulasSection'
import { DamageRoll, type Damage } from './SpellDamage'
import { bombSnareAliases, bombSnareVariants, snareBatchCount, updateSnareBatches } from './bombSnares'
import type { ContentEntry } from './types'

function snareDamages(entry: ContentEntry): Damage[] {
  if (/^bomb snare$/i.test(entry.name)) return []
  const bombDamage = /^(\d+)(?:d(\d+))? (.+)$/.exec(String(entry.data.bomb_snare_damage ?? ''))
  if (bombDamage) {
    return [{ label: 'Damage', dice: bombDamage[2] ? Number(bombDamage[1]) : 0,
      sides: bombDamage[2] ? Number(bombDamage[2]) : 0, ...(!bombDamage[2] ? { bonus: Number(bombDamage[1]) } : {}),
      type: bombDamage[3] }]
  }
  const found = new Map<string, { label: string; dice: number; sides: number; type: string }>()
  for (const match of entry.description.matchAll(/\b(\d+)d(\d+)\s+((?:acid|bleed|bludgeoning|cold|electricity|fire|force|mental|piercing|poison|slashing|sonic|spirit|vitality|void))\s+damage/gi))
    found.set(match[0].toLowerCase(), { label: 'Damage', dice: Number(match[1]), sides: Number(match[2]), type: match[3].toLowerCase().replace(/\s+/g, ' ') })
  const [first, ...rest] = [...found.values()]
  return first ? [{ ...first, ...(rest.length ? { components: rest.map(({ dice, sides, type }) => ({ dice, sides, type })) } : {}) }] : []
}

const snareIndexes = new WeakMap<ContentEntry[], Map<string, ContentEntry>>()
function snareIndex(entries: ContentEntry[]) {
  let index = snareIndexes.get(entries)
  if (!index) {
    index = new Map()
    for (const item of entries)
      if (!item.deleted && item.traits.some(trait => key(trait) === 'snare') && !index.has(key(item.name))) index.set(key(item.name), item)
    snareIndexes.set(entries, index)
  }
  return index
}

function builtSnares({ c, entries }: Pick<SectionProps, 'c' | 'entries'>) {
  if (!c.systems.includes('pf2e')) return []
  const batches = c.dailyCrafting ?? {}
  if (!Object.values(batches).some(count => count > 0)) return []
  const index = snareIndex(entries)
  const variants = new Map(bombSnareVariants(c, entries).map(entry => [key(entry.name), entry]))
  const aliases = bombSnareAliases(c, entries)
  return knownFormulas(c, entries).flatMap(formula => {
    const entry = variants.get(key(formula.name)) ?? index.get(key(formula.name))
    const count = snareBatchCount(batches, formula.name, entry, aliases)
    return entry && count > 0 ? [{ formula, entry, count }] : []
  }).sort((a, b) => a.formula.name.localeCompare(b.formula.name))
}

export function SnaresSummary({ c, entries }: Pick<SectionProps, 'c' | 'entries'>) {
  const prepared = preparedByCategory(c, entries, 'Snares')
  const total = builtSnares({ c, entries }).reduce((sum, snare) => sum + snare.count, 0)
  return <summary className="character-section-summary"><strong>Snares</strong><span>{prepared ? `${prepared.used}/${prepared.limit} Prepared` : total}</span></summary>
}

export function SnaresContent({ c, entries, save }: Pick<SectionProps, 'c' | 'entries' | 'save'>) {
  const built = builtSnares({ c, entries })
  const dc = classDifficultyClass(c, entries)
  const prepared = preparedByCategory(c, entries, 'Snares')
  const aliases = bombSnareAliases(c, entries)
  const batches = c.dailyCrafting ?? {}
  const vicious = activeFeatsNamed(c, 'Vicious Snares').length > 0
  const ranks = vicious ? ranksAt(c, entries) : {}
  const snareRank = Math.max(ranks.Crafting ?? 0, c.className === 'Ranger' ? ranks.Survival ?? 0 : 0)
  const viciousDice = vicious ? snareRank >= 4 ? 2 : 1 : 0
  return <div className="character-section-content">
    {built.length > 0 && <ul>{built.map(({ formula, entry, count }) => <li key={key(formula.name)} className="spellbook-row">
      <EntryDescription name={formula.name} entry={entry} />
      <span className="formula-batches">
        <button type="button" aria-label={`Decrease ${formula.name} built`}
          onClick={() => save({ dailyCrafting: updateSnareBatches(batches, formula.name, count - 1, entry, aliases) })}>-</button>
        <span aria-label={`${formula.name} built`}>{count}</span>
        <button type="button" aria-label={`Increase ${formula.name} built`} disabled={!!prepared && prepared.used >= prepared.limit}
          onClick={() => save({ dailyCrafting: updateSnareBatches(batches, formula.name, count + 1, entry, aliases) })}>+</button>
      </span>
      {dc !== undefined && <small aria-label={`${formula.name} DC`}> DC {dc}</small>}
      {snareDamages(entry).map(damage => <DamageRoll key={damage.type} name={`${formula.name} ${damage.label.toLowerCase()}`}
        toggleResult preserveDamage resultOnButton omitDamageLabel showFormula={!!viciousDice} damage={viciousDice ? { ...damage,
          components: [...(damage.components ?? []), { dice: viciousDice, sides: 6, type: 'precision' }] } : damage} />)}
    </li>)}</ul>}
  </div>
}

export function hasBuiltSnares(props: Pick<SectionProps, 'c' | 'entries'>) {
  return builtSnares(props).length > 0
}
