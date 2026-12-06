// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { FormulasContent } from './FormulasSection'
import { SnaresContent } from './SnaresSection'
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

it('prepares unlocked bomb snare variants and preserves previously named preparations', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const entries: ContentEntry[] = [
    { id: 'bomb-snare', name: 'Bomb Snare', level: 6, traits: ['Snare'] },
    { id: 'lightning', name: 'Bottled Lightning (Moderate)', level: 3, traits: ['Bomb'] },
  ].map(item => ({ ...item, kind: 'item', source: 'official', systems: ['pf2e'], data: {},
    description: 'The bomb deals 2d6 electricity damage and 2 electricity splash damage.', effects: [], updatedAt: 0 }))
  const initial: Character = {
    id: 'bomb-snares', name: 'Ranger', systems: ['pf2e'], level: 8, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Snarecrafter Dedication', type: 'Archetype Feat', level: 2 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    skillPicks: ['Survival'], skillIncreases: { 3: 'Survival', 7: 'Survival' },
    formulas: ['Bomb Snare', 'Bottled Lightning Snare'], dailyCrafting: { 'bottled lightning snare': 2 },
  }
  let latest = initial
  function Harness() {
    const [c, setCharacter] = useState(initial)
    latest = c
    const save = (patch: Partial<Character>) => setCharacter(current => ({ ...current, ...patch }))
    return <><FormulasContent c={c} entries={entries} save={save} /><SnaresContent c={c} entries={entries} save={save} /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    expect(container.querySelector('[aria-label="Daily Bottled Lightning Bomb Snare batches"]')?.textContent).toBe('2')
    const increase = container.querySelector<HTMLButtonElement>('[aria-label="Increase Bottled Lightning Bomb Snare batches"]')!
    await act(async () => increase.click())
    expect(latest.dailyCrafting).toEqual({ 'bottled lightning bomb snare': 3 })
    expect(container.querySelector('[aria-label="Daily Bottled Lightning Bomb Snare batches"]')?.textContent).toBe('3')
    const builtCount = () => container.querySelector('[aria-label="Bottled Lightning Bomb Snare built"]')?.textContent
    const builtIncrease = () => container.querySelector<HTMLButtonElement>('[aria-label="Increase Bottled Lightning Bomb Snare built"]')!
    const builtDecrease = () => container.querySelector<HTMLButtonElement>('[aria-label="Decrease Bottled Lightning Bomb Snare built"]')!
    expect(builtCount()).toBe('3')
    await act(async () => builtIncrease().click())
    expect(builtCount()).toBe('4')
    expect(container.querySelector('[aria-label="Daily Bottled Lightning Bomb Snare batches"]')?.textContent).toBe('4')
    await act(async () => builtIncrease().click())
    await act(async () => builtIncrease().click())
    expect(builtCount()).toBe('6')
    expect(builtIncrease().disabled).toBe(true)
    for (let count = 6; count > 0; count--) await act(async () => builtDecrease().click())
    expect(container.querySelector('[aria-label="Bottled Lightning Bomb Snare built"]')).toBeNull()
    expect(latest.dailyCrafting).toEqual({ 'bottled lightning bomb snare': 0 })
    expect(container.querySelector('[aria-label="Daily Bottled Lightning Bomb Snare batches"]')?.textContent).toBe('0')
    await act(async () => increase.click())
    expect(builtCount()).toBe('1')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
