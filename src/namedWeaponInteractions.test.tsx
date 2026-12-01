// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import snapshot from '../public/data/aon-pf2e.json?raw'
import { mapAonHits } from './aon'
import { WeaponList } from './GearSection'
import type { Character } from './types'

it('tracks each Stoneraiser Javelin activation separately and rolls its damage', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-648', 'weapon-429'].includes(String(hit._id))), 'pf2e')
  const initial: Character = { id: 'c', systems: ['pf2e'], name: 'Test', level: 11,
    abilities: { str: 14, dex: 16, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: ['first', 'second'].map(id => ({ id, name: 'Stoneraiser Javelin', potency: 0, striking: 0, runes: [] })) }
  function Harness() {
    const [c, setCharacter] = useState(initial)
    return <WeaponList c={c} entries={entries} save={patch => setCharacter(current => ({ ...current, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    const uses = container.querySelectorAll<HTMLButtonElement>('[aria-label="Spend Stoneraiser Javelin use 1"]')
    expect(uses).toHaveLength(2)
    const heading = uses[0].closest('.named-weapon-activation-heading')!
    const details = uses[0].closest('details')!
    expect(heading.textContent).toContain('Raise Stalagmites')
    expect(heading.querySelector('[aria-label="Single Action"]')).not.toBeNull()
    expect(details.open).toBe(false)
    await act(async () => uses[0].click())
    expect(details.open).toBe(false)
    expect(container.querySelectorAll('[aria-label="Restore Stoneraiser Javelin use 1"]')).toHaveLength(1)
    expect(container.querySelectorAll('[aria-label="Spend Stoneraiser Javelin use 1"]')).toHaveLength(1)
    const roll = container.querySelector<HTMLButtonElement>('[aria-label="Roll Stoneraiser Javelin stalagmites: Damage"]')!
    await act(async () => roll.click())
    expect(container.textContent).toContain('12 piercing')
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Restore Stoneraiser Javelin use 1"]')!.click())
    expect(container.querySelectorAll('[aria-label="Spend Stoneraiser Javelin use 1"]')).toHaveLength(2)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})
