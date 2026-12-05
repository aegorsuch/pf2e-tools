import { ClassChoiceSlot, type ClassChoiceRow } from './ClassChoiceSlot'
import { confirmRemoval } from './confirmRemoval'
import { RUNESMITH_RUNES, maxEtchedRunes, runicRepertoireSize } from './runesmithRunes'
import { ranksAt, type SectionProps } from './builder'

const RUNE_TRADITIONS: [string, string][] = [['Arcane', 'Arcana'], ['Primal', 'Nature'], ['Occult', 'Occultism'], ['Divine', 'Religion']]

function RuneDetails({ name, faded, tradition }: { name: string; faded?: boolean; tradition?: string }) {
  const rune = RUNESMITH_RUNES.find(item => item.name === name)
  return <details>
    <summary>{name}{faded ? ' (faded)' : ''}</summary>
    {rune && <>
      <small>{[`Rune ${rune.level}`, ...rune.traits.map(trait => trait === 'Magical' && tradition ? tradition : trait), rune.usage].filter(Boolean).join(' · ')}</small>
      <p style={{ whiteSpace: 'pre-line' }}>{rune.description}</p>
    </>}
  </details>
}

export function runesmithBuildChoices({ c, entries, save }: SectionProps): ClassChoiceRow[] {
  if (c.className !== 'Runesmith' || !c.systems.includes('pf2e')) return []
  const known = c.runicRepertoire ?? []
  return Array.from({ length: runicRepertoireSize(c.level) }, (_, index) => ({
    key: `runesmith:repertoire:${index}`, level: index < 4 ? 1 : 5 + 4 * Math.floor((index - 4) / 2),
    name: known[index] ?? `Runic Repertoire ${index + 1}`,
    control: <ClassChoiceSlot c={c} entries={entries} label={`Runic Repertoire ${index + 1}`} value={known[index]}
      options={RUNESMITH_RUNES.filter(rune => rune.level <= c.level
        && !known.some((name, other) => other !== index && name === rune.name)).map(rune => rune.name)}
      entryFor={name => {
        const rune = RUNESMITH_RUNES.find(option => option.name === name)
        return rune ? { level: rune.level, traits: rune.traits, description: rune.description } : undefined
      }}
      onChange={value => {
        const change = () => {
          const next = [...known]
          next[index] = value
          save({ runicRepertoire: next.filter(Boolean),
            etchedRunes: c.etchedRunes?.filter(name => name !== known[index]) })
        }
        if (value && known[index] && value !== known[index]) confirmRemoval(`${known[index]} from your repertoire`, change)
        else change()
      }} />,
  }))
}

export function RunesmithFeatures({ c, entries, save }: SectionProps) {
  const ranks = ranksAt(c, entries)
  const traditions = RUNE_TRADITIONS.filter(([, skill]) => (ranks[skill] ?? 0) >= 1).map(([tradition]) => tradition)
  const isMagical = (name: string) => !!RUNESMITH_RUNES.find(rune => rune.name === name)?.traits.includes('Magical')
  const traditionSelect = (name: string) => isMagical(name) && traditions.length > 0 && <select aria-label={`${name} tradition`}
    value={c.runeTraditions?.[name] ?? ''}
    onChange={event => save({ runeTraditions: { ...c.runeTraditions, [name]: event.target.value } })}>
    <option value="">Magical</option>
    {traditions.map(tradition => <option key={tradition} value={tradition}>{tradition}</option>)}
  </select>
  const known = c.runicRepertoire ?? []
  const etched = (c.etchedRunes ?? []).filter(name => known.includes(name))
  const capacity = runicRepertoireSize(c.level)
  const maxEtched = maxEtchedRunes(c.level)
  return <div className="col" aria-label="Runesmith runes">
    <h4>Runic Repertoire ({known.length}/{capacity})</h4>
    {known.map(name => <div key={name} className="gear-traits">
      <RuneDetails name={name} tradition={c.runeTraditions?.[name]} />
      {traditionSelect(name)}
      <button type="button" aria-label={`Etch ${name}`} disabled={etched.includes(name)}
        onClick={() => save({ etchedRunes: [...etched, name].slice(-maxEtched) })}>Etch</button>
    </div>)}
    <h4>Etched Runes ({etched.length}/{maxEtched})</h4>
    {etched.map(name => <div key={name} className="gear-traits">
      <RuneDetails name={name} tradition={c.runeTraditions?.[name]} />
      <button type="button" aria-label={`Invoke ${name}`} title="Invoke the rune; it fades away"
        onClick={() => save({ etchedRunes: etched.filter(rune => rune !== name) })}>Invoke</button>
    </div>)}
  </div>
}
