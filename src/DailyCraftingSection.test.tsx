// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { DailyCraftedInventory, DailyCraftingPreparations } from './DailyCraftingSection'
import type { Character, ContentEntry } from './types'

const potion: ContentEntry = {
  id: 'potion', name: 'Healing Potion', kind: 'item', systems: ['pf2e'], source: 'official',
  level: 1, traits: ['Potion', 'Consumable'], description: '', data: { bulk: 0.1 }, effects: [], updatedAt: 0,
}
const character: Character = {
  id: 'crafter', name: 'Crafter', systems: ['pf2e'], level: 10,
  abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
  feats: [{ name: 'Cauldron', type: 'Class Feat', level: 1 }, { name: 'Double, Double', type: 'Class Feat', level: 10 }],
  cauldronFormulaChoices: [potion.name], equipment: [{ name: potion.name, qty: 3 }],
  lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}

it('prepares copies, consumes individually, locks used slots, and expires only the chosen temporary source', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  const other = { entryId: 'other', name: 'Other Item', quantity: 1, remaining: 1 }
  let latest: Character = { ...character, dailyItemPreparations: { other: [other] } }
  function Sheet() {
    const [c, setCharacter] = useState(latest)
    latest = c
    const save = (patch: Partial<Character>) => setCharacter(previous => ({ ...previous, ...patch }))
    return <><DailyCraftingPreparations c={c} entries={[potion]} save={save} />
      <DailyCraftedInventory c={c} entries={[potion]} save={save} /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const click = async (label: string) => {
    const button = document.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)
    expect(button).not.toBeNull()
    await act(async () => button!.click())
  }
  try {
    await act(async () => root.render(<Sheet />))
    await click('Cauldron item 1')
    await click(`Cauldron item 1: ${potion.name}`)
    expect(latest.dailyItemPreparations?.cauldron[0]).toMatchObject({ name: potion.name, quantity: 2, remaining: 2 })
    expect(container.textContent).toContain('Potions and Oils')
    confirm.mockReturnValueOnce(false)
    await click(`Use crafted ${potion.name}`)
    expect(latest.dailyItemPreparations?.cauldron[0]?.remaining).toBe(2)
    await click(`Use crafted ${potion.name}`)
    expect(latest.dailyItemPreparations?.cauldron[0]?.remaining).toBe(1)
    expect(container.querySelector<HTMLButtonElement>('[aria-label="Cauldron item 1"]')?.disabled).toBe(true)
    const reset = [...container.querySelectorAll('button')].find(button => button.textContent === 'Daily preparations')!
    confirm.mockReturnValueOnce(false)
    await act(async () => reset.click())
    expect(latest.dailyItemPreparations?.cauldron[0]?.remaining).toBe(1)
    await act(async () => reset.click())
    expect(latest.dailyItemPreparations?.cauldron).toEqual([])
    expect(latest.dailyItemPreparations?.other).toEqual([other])
    expect(latest.equipment).toEqual(character.equipment)
    expect(container.textContent).not.toContain('Potions and Oils')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('retains unavailable saved preparations without allowing preparation from a lost grant', () => {
  const c: Character = { ...character, feats: [], dailyItemPreparations: {
    cauldron: [{ entryId: potion.id, name: potion.name, quantity: 2, remaining: 1 }],
  } }
  const markup = renderToStaticMarkup(<DailyCraftingPreparations c={c} entries={[potion]} save={() => {}} />)
  expect(markup).toContain('Healing Potion')
  expect(markup).toContain('0 Prepared')
  expect(markup).toContain('disabled=""')
  expect(renderToStaticMarkup(<DailyCraftedInventory c={c} entries={[potion]} save={() => {}} />)).toContain('Healing Potion')
  expect(c.dailyItemPreparations?.cauldron[0]?.remaining).toBe(1)
})

it('hides empty inventory categories and keeps scrolls separate from crafted consumables', () => {
  expect(renderToStaticMarkup(<DailyCraftedInventory c={character} entries={[]} save={() => {}} />)).toBe('')
  const c: Character = { ...character, dailyItemPreparations: { 'scroll-cache': [
    { entryId: 'spell', name: 'Fear', rank: 1, quantity: 1, remaining: 1 },
  ], cauldron: [{ entryId: potion.id, name: potion.name, quantity: 2, remaining: 0 }] } }
  expect(renderToStaticMarkup(<DailyCraftedInventory c={c} entries={[potion]} save={() => {}} />)).toBe('')
  const scrolls = renderToStaticMarkup(<DailyCraftedInventory c={c} entries={[]} save={() => {}} scrolls />)
  expect(scrolls).toContain('Fear (rank 1)')
  expect(scrolls).not.toContain('Potions and Oils')
})
