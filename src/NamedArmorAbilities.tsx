import type { ComponentProps, ReactNode } from 'react'
import { ActionIcon } from './ActionIcon'
import { namedArmorAbilities } from './namedArmor'
import { DamageRoll } from './SpellDamage'
import type { ContentEntry } from './types'

export function NamedArmorAbilities({ entry, inlineSummary = false, avatar, activations, damageRolls, uses, hideDetailsFor, hideActionIconFor, abilityLabels }: {
  entry?: ContentEntry; inlineSummary?: boolean
  avatar?: { active: boolean; disabled: boolean; toggle: () => void }
  activations?: Record<string, { label: string; active?: boolean; disabled?: boolean; toggle: () => void }>
  damageRolls?: Record<string, Omit<ComponentProps<typeof DamageRoll>, 'actions'>>
  uses?: Record<string, ReactNode>
  hideDetailsFor?: string[]
  hideActionIconFor?: string[]
  abilityLabels?: Record<string, string>
}) {
  const abilities = namedArmorAbilities(entry)
  if (!abilities.length) return null
  return <div className="col">
    {abilities.map(ability => {
      if (inlineSummary && ability.name === 'Summary')
        return <div className="col" key={ability.name}>{ability.paragraphs.map((paragraph, index) => <small key={index}>{paragraph}</small>)}</div>
      const hideDetails = hideDetailsFor?.includes(ability.name)
      const Container = hideDetails ? 'div' : 'details'
      const Heading = hideDetails ? 'span' : 'summary'
      return <Container key={ability.name}>
      <Heading>{abilityLabels?.[ability.name] ?? ability.name} {damageRolls?.[ability.name]
        ? <span onClick={event => event.stopPropagation()}>
          {activations?.[ability.name] && <button type="button" className={`spell-action-button${activations[ability.name].active ? ' on' : ''}`}
            aria-label={activations[ability.name].label} aria-pressed={!!activations[ability.name].active}
            disabled={activations[ability.name].disabled}
            onClick={event => { event.preventDefault(); event.stopPropagation(); activations[ability.name].toggle() }}><ActionIcon actions={ability.actions} /></button>}
          <DamageRoll {...damageRolls[ability.name]} actions={activations?.[ability.name] || hideActionIconFor?.includes(ability.name) ? undefined : ability.actions} /></span>
        : activations?.[ability.name]
        ? <button type="button" className={`spell-action-button${activations[ability.name].active ? ' on' : ''}`}
          aria-label={activations[ability.name].label} aria-pressed={!!activations[ability.name].active}
          disabled={activations[ability.name].disabled}
          onClick={event => { event.preventDefault(); event.stopPropagation(); activations[ability.name].toggle() }}><ActionIcon actions={ability.actions} /></button>
        : avatar && ability.actions === 'Two Actions' && ability.paragraphs.some(p => /\bcasts avatar\b/i.test(p))
        ? <button type="button" className={`spell-action-button${avatar.active ? ' on' : ''}`}
          aria-label={`${avatar.active ? 'Dismiss' : 'Activate'} Ancestral Embrace Avatar`}
          aria-pressed={avatar.active} disabled={avatar.disabled}
          onClick={event => { event.preventDefault(); event.stopPropagation(); avatar.toggle() }}><ActionIcon actions={ability.actions} /></button>
        : <ActionIcon actions={ability.actions} />}{uses?.[ability.name]}</Heading>
      {!hideDetails && ability.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
    </Container>
    })}
  </div>
}
