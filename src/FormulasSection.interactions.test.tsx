// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { FormulasContent } from './FormulasSection'
import type { Character, ContentEntry } from './types'

it('shows snare levels and one add control, filling restricted slots before higher-level choices', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const snares = [
    ['Alarm Snare', 1], ['Spike Snare', 1], ['Trip Snare', 1], ['Biting Snare', 1],
    ['Expert A', 2], ['Expert B', 2], ['Expert C', 3],
    ['Master A', 4], ['Master B', 5], ['Master C', 7],
  ] as const
  const entries: ContentEntry[] = snares.map(([name, level]) => ({
    id: name, name, level, kind: 'item', source: 'official', systems: ['pf2e'], traits: ['Snare'],
    data: {}, description: 'Snare rules.', effects: [], updatedAt: 0,
  }))
  const initial: Character = {
    id: 'snares', name: 'Ranger', systems: ['pf2e'], level: 8, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Snarecrafter Dedication', type: 'Archetype Feat', level: 2 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    skillPicks: ['Survival'], skillIncreases: { 3: 'Survival', 7: 'Survival' },
  }
  let latest = initial
  function Harness() {
    const [c, setCharacter] = useState(initial)
    latest = c
    return <FormulasContent c={c} entries={entries} save={patch => setCharacter(current => ({ ...current, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    for (let index = 0; index < snares.length; index++) {
      const adds = container.querySelectorAll<HTMLButtonElement>('.feat-picker-button.icon-button')
      expect(adds).toHaveLength(1)
      const cap = index < 4 ? 1 : index < 7 ? 3 : 7
      await act(async () => adds[0].click())
      const dialog = document.querySelector<HTMLElement>('[role="dialog"].feat-modal')!
      const rows = [...dialog.querySelectorAll('li.picker-option-row')]
      expect(rows.length).toBeGreaterThan(0)
      for (const row of rows) {
        const level = Number(/\(Level (\d+)\)/.exec(row.textContent ?? '')?.[1])
        expect(level).toBeGreaterThan(0)
        expect(level).toBeLessThanOrEqual(cap)
      }
      const [name, level] = snares[index]
      const choose = [...dialog.querySelectorAll<HTMLButtonElement>('button')]
        .find(button => button.getAttribute('aria-label') === `Select ${name} (${String(level).padStart(2, '0')})`)!
      expect(choose).toBeTruthy()
      await act(async () => choose.click())
    }
    expect(container.querySelector('.feat-picker-button.icon-button')).toBeNull()
    expect(latest.snareFormulaChoices).toEqual(snares.slice(0, 4).map(([name]) => name))
    expect(latest.snareAdvancementFormulaChoices).toEqual(snares.slice(4).map(([name]) => name))
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
