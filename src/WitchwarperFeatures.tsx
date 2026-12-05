import { Info } from './Info'
import { ClassChoiceSlot } from './ClassChoiceSlot'
import { isWitchwarper, witchwarperSetup, WITCHWARPER_ANCHORS } from './witchwarper'
import type { SectionProps } from './builder'

export function WitchwarperAnchor({ c, entries, save }: SectionProps) {
  if (!isWitchwarper(c)) return null
  const anchor = WITCHWARPER_ANCHORS.find(option => option.name === c.witchwarper?.anchor)
  return <ClassChoiceSlot c={c} entries={entries} label="Anchor" value={anchor?.name}
    options={WITCHWARPER_ANCHORS.map(option => option.name)}
    entryFor={name => {
      const option = WITCHWARPER_ANCHORS.find(option => option.name === name)
      return option && { id: `anchor:${name}`, name, kind: 'classFeature', source: 'official', systems: ['sf2e'],
        level: 1, traits: [], description: option.description, data: {}, effects: [], updatedAt: 0 }
    }}
    onChange={value => {
      const option = WITCHWARPER_ANCHORS.find(option => option.name === value)
      save({ witchwarper: { ...c.witchwarper, anchor: option?.name } })
    }} />
}

export function WitchwarperFeatures({ c, save }: Pick<SectionProps, 'c' | 'save'>) {
  const setup = witchwarperSetup(c)
  if (!setup) return null
  return <div className="col">
    <Info label={`Quantum Field (${setup.quantumField.radiusFeet}-foot burst)`}>{setup.quantumField.effect}</Info>
    {setup.paradox.name === 'Precog' && <label>
      <input type="checkbox" aria-label="Moving within quantum field" checked={!!c.witchwarper?.movingInQuantumField}
        onChange={event => save({ witchwarper: { ...c.witchwarper, movingInQuantumField: event.target.checked } })} />
      {' '}Moving within quantum field
    </label>}
  </div>
}
