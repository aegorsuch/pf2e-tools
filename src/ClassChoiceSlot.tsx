import { confirmRemoval } from './confirmRemoval'
import type { ReactNode } from 'react'
import { SubclassSlot } from './SubclassSlot'
import type { SectionProps } from './builder'
import type { ContentEntry } from './types'

export type ClassChoiceRow = { key: string; level: number; name?: string; control: ReactNode }

export function ClassChoiceSlot({ c, entries, label, value, options, entryFor, displayName = name => name, disabled, onChange }:
  Pick<SectionProps, 'c' | 'entries'> & {
    label: string
    value?: string
    options: readonly string[]
    entryFor?: (name: string) => Partial<ContentEntry> | undefined
    displayName?: (name: string) => string
    disabled?: boolean
    onChange: (value: string) => void
  }) {
  const entry = (name: string): ContentEntry => ({
    kind: 'classFeature', source: 'official', systems: c.systems,
    level: 1, traits: [], description: '', data: {}, effects: [], updatedAt: 0,
    ...entryFor?.(name), id: `class-choice:${label}:${name}`, name,
  })
  const choices = options.map(entry)
  return <span className="feat-choice">
    <SubclassSlot c={c} entries={entries} label={label} disabled={disabled}
      options={choices} selected={value ? choices.find(option => option.name === value) ?? entry(value) : undefined}
      displayName={option => displayName(option.name)}
      describe={option => ({ ...option, name: displayName(option.name) })}
      onChange={next => {
        if (next !== undefined && !options.includes(next)) return
        if (!next && value) confirmRemoval(`${label}: ${displayName(value)}`, () => onChange(''))
        else onChange(next ?? '')
      }} />
  </span>
}
