// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { MinionsContent } from './MinionsSection'
import type { Character, ContentEntry } from './types'

it('rolls companion strikes and toggles Ferocity temporary HP independently', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  const cat: ContentEntry = { id: 'cat', systems: ['pf2e'], kind: 'companion', source: 'official',
    name: 'Cat', level: 1, traits: ['Animal'], description: '', effects: [], updatedAt: 0,
    data: { size: 'Small', hp: 6, strength: 3, companion_attacks: 'Claw|1d6 slashing|agile' } }
  const initial: Character = { id: 'c', systems: ['pf2e'], name: 'Test', level: 13, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Ferocious Beasts', type: 'Ancestry Feat', level: 13 },
      { name: 'Undying Ferocity', type: 'Ancestry Feat', level: 9 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    companions: [{ id: 'first', type: 'Cat', name: 'First' }, { id: 'second', type: 'Cat', name: 'Second' }] }
  function Harness() {
    const [c, setCharacter] = useState(initial)
    return <MinionsContent c={c} entries={[cat]} save={patch => setCharacter(current => ({ ...current, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    const attack = container.querySelector<HTMLButtonElement>('[aria-label="Roll First Claw attack"]')!
    const damage = container.querySelector<HTMLButtonElement>('[aria-label="Roll First Claw: Damage"]')!
    expect(attack.textContent).toBe('Melee Attack +18/+14/+10')
    expect(damage.textContent).toBe('Melee Damage 1d6+3 slashing')
    await act(async () => { attack.click(); damage.click() })
    expect(attack.textContent).toContain('29/25/21')
    expect(damage.textContent).toContain('7 slashing')
    await act(async () => { attack.click(); damage.click() })
    expect(attack.textContent).toBe('Melee Attack +18/+14/+10')
    expect(damage.textContent).toBe('Melee Damage 1d6+3 slashing')

    const first = container.querySelector<HTMLInputElement>('[aria-label="Orc Ferocity on First active"]')!
    const second = container.querySelector<HTMLInputElement>('[aria-label="Orc Ferocity on Second active"]')!
    expect(container.textContent).not.toContain('Temporary Hit Points')
    await act(async () => first.click())
    expect(first.checked).toBe(true)
    expect(second.checked).toBe(false)
    expect(container.textContent).toContain('Temporary Hit Points13')
    await act(async () => first.click())
    expect(container.textContent).not.toContain('Temporary Hit Points')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})
