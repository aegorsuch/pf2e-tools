import { useState } from 'react'
import { signed } from './builder'

export function AttackRollButton({ label, bonus, penalties, kind, range, critical19 = false, prefix = 'Attack', showInitialPenalties = true }: {
  label: string; bonus: number; penalties: number[]; kind?: 'Melee' | 'Ranged' | 'Thrown'; range?: number | string; critical19?: boolean
  prefix?: string; showInitialPenalties?: boolean
}) {
  const [roll, setRoll] = useState<{ label: string; die: number; totals: number[] }>()
  const result = roll?.label === label ? roll : undefined
  return <span className="weapon-attack-bonuses">
    <button type="button" aria-label={`${result ? 'Hide' : 'Roll'} ${label}${result ? ' result' : ''}`}
      onClick={event => {
        event.stopPropagation()
        if (result) { setRoll(undefined); return }
        const die = Math.floor(Math.random() * 20) + 1
        setRoll({ label, die, totals: penalties.map(penalty => die + bonus + penalty) })
      }}>{kind && `${kind}${range ? ` (${range})` : ''} `}{prefix} {result
        ? <>{result.totals.join('/')}{(result.die === 1 || result.die === 20 || result.die === 19 && critical19) && ` (d20 ${result.die})`}</>
        : (showInitialPenalties ? penalties : penalties.slice(0, 1)).map(penalty => signed(bonus + penalty)).join('/')}</button>
  </span>
}
