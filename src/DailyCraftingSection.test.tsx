// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { DailyCraftedInventory, DailyCraftingPreparations } from './DailyCraftingSection'
import { FormulasSection } from './FormulasSection'
import { ArmorList } from './GearSection'
import { StatusesContent } from './StatusesSection'
import { speed, temporaryHpGrant } from './builder'
import { craftedElixirCount } from './dailyCrafting'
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

it('prepares Cheetah’s Elixir and toggles its status without consuming the item', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const lesser: ContentEntry = { ...potion, id: 'cheetah-lesser', name: "Cheetah's Elixir (Lesser)",
    traits: ['Alchemical', 'Consumable', 'Elixir'], level: 1 }
  const greater: ContentEntry = { ...lesser, id: 'cheetah-greater', name: "Cheetah's Elixir (Greater)", level: 9 }
  const entries = [lesser, greater]
  let latest: Character = { ...character, className: 'Alchemist', level: 9, feats: [], equipment: [],
    formulas: [lesser.name], dailyCrafting: {}, alchemyItemCounts: true, elixirItemCounts: true }
  function Sheet() {
    const [c, setCharacter] = useState(latest)
    latest = c
    const save = (patch: Partial<Character>) => setCharacter(previous => ({ ...previous, ...patch }))
    return <><FormulasSection c={c} entries={entries} save={save} /><StatusesContent c={c} entries={entries} save={save} /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const control = <T extends HTMLElement>(label: string) =>
    [...container.querySelectorAll<T>('[aria-label]')].find(element => element.getAttribute('aria-label') === label)
  try {
    await act(async () => root.render(<Sheet />))
    const add = control<HTMLButtonElement>("Increase Cheetah's Elixir items")
    expect(add).toBeDefined()
    await act(async () => add!.click())
    expect(latest.equipment).toEqual([{ name: greater.name, qty: 1 }])
    const toggle = control<HTMLInputElement>(`${greater.name} active (statuses)`)
    expect(toggle).toBeDefined()
    const baseSpeed = speed(latest, entries)
    await act(async () => toggle!.click())
    expect(speed(latest, entries)).toBe(baseSpeed + 10)
    expect(latest.equipment).toEqual([{ name: greater.name, qty: 1 }])
    await act(async () => toggle!.click())
    expect(speed(latest, entries)).toBe(baseSpeed)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('groups daily-crafted elixirs separately from other crafted items', () => {
  const elixir = { ...potion, id: 'cheetah', name: "Cheetah's Elixir (Lesser)",
    traits: ['Alchemical', 'Consumable', 'Elixir'] }
  const c: Character = { ...character, dailyItemPreparations: { 'archetype-alchemy': [
    { entryId: elixir.id, name: elixir.name, quantity: 1, remaining: 1 },
  ] } }
  expect(craftedElixirCount(c, [elixir])).toBe(1)
  expect(renderToStaticMarkup(<DailyCraftedInventory c={c} entries={[elixir]} save={() => {}} category="Elixirs" />))
    .toContain('Cheetah&#x27;s Elixir (Lesser)')
  expect(renderToStaticMarkup(<DailyCraftedInventory c={c} entries={[elixir]} save={() => {}} category="Other" />))
    .not.toContain('Cheetah&#x27;s Elixir')
})

it('rolls crafted Elixir of Life and synchronizes crafted Cheetah status without consuming either', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  const entries = ['Elixir of Life (True)', "Cheetah's Elixir (Greater)"].map(name => ({
    ...potion, id: name, name, level: 19, traits: ['Alchemical', 'Consumable', 'Elixir'],
  }))
  let latest: Character = { ...character, className: 'Fighter', equipment: [], level: 20,
    dailyItemPreparations: { 'advanced-alchemy': entries.map(entry =>
      ({ entryId: entry.id, name: entry.name, quantity: 1, remaining: 1 })) } }
  function Sheet() {
    const [c, setCharacter] = useState(latest)
    latest = c
    const save = (patch: Partial<Character>) => setCharacter(previous => ({ ...previous, ...patch }))
    return <><DailyCraftedInventory c={c} entries={entries} save={save} category="Elixirs" />
      <StatusesContent c={c} entries={entries} save={save} /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    const roll = container.querySelector<HTMLButtonElement>('[aria-label="Roll Elixir of Life (True): Healing"]')!
    expect(roll.textContent?.trim()).toBe('10d6+27')
    await act(async () => roll.click())
    expect(roll.textContent?.trim()).toBe('37')
    const inventory = container.querySelector<HTMLInputElement>('[aria-label="Cheetah\'s Elixir (Greater) active (inventory)"]')!
    const status = container.querySelector<HTMLInputElement>('[aria-label="Cheetah\'s Elixir (Greater) active (statuses)"]')!
    await act(async () => inventory.click())
    expect(status.checked).toBe(true)
    await act(async () => status.click())
    expect(inventory.checked).toBe(false)
    expect(latest.dailyItemPreparations?.['advanced-alchemy']?.map(item => item?.remaining)).toEqual([1, 1])
  } finally {
    await act(async () => root.unmount())
    container.remove()
    random.mockRestore()
    vi.unstubAllGlobals()
  }
})

it.each([6, 20])('prepares Scroll Esoterica through one plus at level %i without formulas and clears a scroll slot', async level => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  const spell: ContentEntry = { ...potion, id: 'fear', name: 'Fear', kind: 'spell', traits: [], data: { tradition: 'Occult' } }
  const spells = [spell, ...Array.from({ length: 6 }, (_, index) =>
    ({ ...spell, id: `scroll-${index + 2}`, name: `Test Spell ${index + 2}` }))]
  let latest: Character = { ...character, className: 'Thaumaturge', level, formulas: [],
    feats: [{ name: 'Scroll Esoterica', type: 'Class Feat', level: 6 },
      { name: 'Elaborate Scroll Esoterica', type: 'Class Feat', level: 12 },
      { name: 'Grand Scroll Esoterica', type: 'Class Feat', level: 18 },
      { name: 'Scroll Thaumaturgy', type: 'Class Feat', level: 1 }], equipment: [] }
  function Sheet() {
    const [c, setCharacter] = useState(latest)
    latest = c
    const save = (patch: Partial<Character>) => setCharacter(previous => ({ ...previous, ...patch }))
    return <><DailyCraftingPreparations c={c} entries={spells} save={save} />
      <DailyCraftedInventory c={c} entries={spells} save={save} scrolls /></>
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
    const ranks = level === 20 ? [7, 1, 2, 3, 4, 5, 6] : [1]
    for (const [prepared, rank] of ranks.entries()) {
      expect(container.querySelector('h4')?.textContent).toBe(`Scrolls ${prepared}/${ranks.length}`)
      const add = container.querySelectorAll('button[aria-label="Add scroll"]')
      expect(add).toHaveLength(1)
      expect(add[0].textContent).toBe('+')
      await click('Add scroll')
      for (const selected of latest.dailyItemPreparations?.['scroll-esoterica'] ?? []) {
        if (selected) expect(document.querySelector(`button[aria-label^="Add scroll: ${selected.name} ("]`)).toBeNull()
      }
      await click(`Add scroll: ${spells[rank - 1].name} (${String(rank).padStart(2, '0')})`)
      expect(latest.dailyItemPreparations?.['scroll-esoterica']?.[rank - 1]?.rank).toBe(rank)
    }
    expect(container.querySelector('button[aria-label="Add scroll"]')).toBeNull()
    expect(latest.dailyItemPreparations?.['scroll-esoterica']?.[0]).toMatchObject({ entryId: spell.id, rank: 1, remaining: 1 })
    expect(container.querySelector('button[aria-label^="Cast crafted"]')).toBeNull()
    const remove = container.querySelector('button[aria-label="Remove prepared scroll Fear (rank 1)"]')!
    expect(remove.textContent).toBe('×')
    expect(remove.closest('.spell-title')?.textContent).toContain('Fear')
    confirm.mockReturnValueOnce(false)
    await click('Remove prepared scroll Fear (rank 1)')
    expect(latest.dailyItemPreparations?.['scroll-esoterica']?.[0]?.entryId).toBe(spell.id)
    const otherSlots = latest.dailyItemPreparations?.['scroll-esoterica']?.slice(1)
    await click('Remove prepared scroll Fear (rank 1)')
    expect(latest.dailyItemPreparations?.['scroll-esoterica']?.[0]).toBeNull()
    expect(latest.dailyItemPreparations?.['scroll-esoterica']?.slice(1)).toEqual(otherSlots)
    expect(container.querySelector('button[aria-label="Add scroll"]')).not.toBeNull()
    await click('Add scroll')
    await click('Add scroll: Fear (01)')
    expect(latest.dailyItemPreparations?.['scroll-esoterica']?.[0]).toMatchObject({ entryId: spell.id, rank: 1, remaining: 1 })
    expect(latest.formulas).toEqual([])
    expect(latest.equipment).toEqual([])
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('shows compact talisman counts and a plus-only picker until preparations are full', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const talisman: ContentEntry = { ...potion, id: 'jade-bauble', name: 'Jade Bauble', traits: ['Talisman', 'Consumable'],
    data: { sourceBook: 'GM Core' } }
  let latest: Character = { ...character, className: 'Thaumaturge', level: 20,
    feats: [{ name: 'Talisman Esoterica', type: 'Class Feat', level: 2 },
      { name: 'Elaborate Talisman Esoterica', type: 'Class Feat', level: 8 },
      { name: 'Elaborate Talisman Esoterica', type: 'Class Feat', level: 14 }] }
  function Sheet() {
    const [c, setCharacter] = useState(latest)
    latest = c
    return <DailyCraftingPreparations c={c} entries={[talisman]}
      save={patch => setCharacter(previous => ({ ...previous, ...patch }))} />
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
    for (let count = 0; count < 6; count++) {
      expect(container.querySelector('h4')?.textContent).toBe(`Talismans ${count}/6`)
      const add = container.querySelectorAll('button[aria-label="Add talisman"]')
      expect(add).toHaveLength(1)
      expect(add[0].textContent).toBe('+')
      expect(container.textContent).not.toContain('Choose item')
      expect(container.textContent).not.toContain('Prepared')
      await click('Add talisman')
      await click('Add talisman: Jade Bauble (01)')
    }
    expect(container.querySelector('h4')?.textContent).toBe('Talismans 6/6')
    expect(container.querySelector('button[aria-label="Add talisman"]')).toBeNull()
    expect(container.textContent).not.toContain('Daily preparations')
    expect(latest.dailyItemPreparations?.['talisman-esoterica']).toHaveLength(6)
    const inventory = document.createElement('div')
    inventory.innerHTML = renderToStaticMarkup(<DailyCraftedInventory c={latest} entries={[talisman]} save={() => {}} />)
    const row = inventory.querySelector('.daily-talisman-row')!
    expect(row.querySelector('strong button')?.textContent).toBe(talisman.name)
    expect(row.querySelector('.formula-batches')).not.toBeNull()
    expect(inventory.querySelector('[aria-label^="Use crafted "]')).toBeNull()
    expect(inventory.querySelector('.gear-card')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('prepares max-level plating with inspectable rules and applies 40 HP to self or shield', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true,
    value(this: HTMLDialogElement) { this.setAttribute('open', '') } })
  const entries = ['Armor', 'Shield'].flatMap(target => [
    { ...potion, id: `${target}:base`, name: `Ablative ${target} Plating`, traits: ['Gadget', 'Consumable'],
      data: { item_category: 'Gadgets' } },
    { ...potion, id: `${target}:true`, name: `Ablative ${target} Plating (True)`, level: 19,
      traits: ['Gadget', 'Consumable'], description: `${target} gains 40 temporary Hit Points.`,
      data: { item_category: 'Gadgets' } },
  ])
  let latest: Character = { ...character, className: 'Inventor', level: 20,
    feats: [{ name: 'Gadget Specialist', type: 'Class Feat', level: 4 }],
    gadgetFormulaChoices: ['Ablative Armor Plating', 'Ablative Shield Plating'], equipment: [],
    shield: { id: 'steel', name: 'Steel Shield', equipped: true, hardness: 5, hp: 115, damage: 0, raised: false } }
  function Sheet() {
    const [c, setCharacter] = useState(latest)
    latest = c
    const save = (patch: Partial<Character>) => setCharacter(previous => ({ ...previous, ...patch }))
    return <><FormulasSection c={c} entries={entries} save={save} />
      <StatusesContent c={c} entries={entries} save={save} />
      <ArmorList c={c} entries={entries} save={save} part="shield" /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const click = async (label: string) => {
    const control = container.querySelector<HTMLInputElement | HTMLButtonElement>(`[aria-label="${label}"]`)
    expect(control).not.toBeNull()
    await act(async () => control!.click())
  }
  try {
    await act(async () => root.render(<Sheet />))
    const description = [...container.querySelectorAll<HTMLButtonElement>('button[aria-haspopup="dialog"]')]
      .find(button => button.textContent === 'Ablative Shield Plating')!
    await act(async () => description.click())
    expect(container.querySelector('dialog[open]')?.textContent).toContain('Shield gains 40 temporary Hit Points.')
    await click('Increase Ablative Shield Plating batches')
    expect(latest.equipment).toEqual([{ name: 'Ablative Shield Plating (True)', qty: 1 }])
    await click('Ablative Shield Plating active (statuses)')
    expect(container.textContent).toContain('Hit Points 115+40 / 115')
    expect(temporaryHpGrant(latest, entries)).toBeUndefined()
    await click('Decrease Steel Shield HP')
    expect(container.textContent).toContain('Hit Points 115+39 / 115')
    expect(latest.shield?.damage).toBe(0)
    await click('Increase Ablative Armor Plating batches')
    await click('Ablative Armor Plating active (statuses)')
    expect(temporaryHpGrant(latest, entries)?.value).toBe(40)
    await click('Ablative Shield Plating active (statuses)')
    expect(container.textContent).toContain('Hit Points 115 / 115')
    expect(latest.ablativeShieldPlating).toBeUndefined()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.unstubAllGlobals()
  }
})

it('syncs prepared copies with inventory consumption and expires only the chosen temporary source', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  const other = { entryId: 'other', name: 'Other Item', quantity: 1, remaining: 1 }
  let latest: Character = { ...character, dailyItemPreparations: { other: [other] } }
  function Sheet() {
    const [c, setCharacter] = useState(latest)
    latest = c
    const save = (patch: Partial<Character>) => setCharacter(previous => ({ ...previous, ...patch }))
    return <><FormulasSection c={c} entries={[potion]} save={save} />
      <DailyCraftingPreparations c={c} entries={[potion]} save={save} />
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
    await click(`Increase Cauldron ${potion.name} items`)
    expect(latest.dailyItemPreparations?.cauldron[0]).toMatchObject({ name: potion.name, quantity: 2, remaining: 2 })
    expect(container.textContent).toContain('Potions')
    const inventoryControl = (action: string) => container.querySelectorAll<HTMLButtonElement>(
      `[aria-label="${action} Cauldron ${potion.name} items"]`)[1]
    expect(container.querySelector(`[aria-label="Use crafted ${potion.name}"]`)).toBeNull()
    confirm.mockReturnValueOnce(false)
    await act(async () => inventoryControl('Decrease').click())
    expect(latest.dailyItemPreparations?.cauldron[0]?.remaining).toBe(2)
    await act(async () => inventoryControl('Decrease').click())
    expect(latest.dailyItemPreparations?.cauldron[0]?.remaining).toBe(1)
    expect(container.querySelector('[aria-label="Daily Cauldron Healing Potion items"]')?.textContent).toBe('1')
    expect([...container.querySelectorAll('[aria-label="Daily Cauldron Healing Potion items"]')].map(node => node.textContent)).toEqual(['1', '1'])
    const reset = [...container.querySelectorAll('button')].find(button => button.textContent === 'Daily preparations')!
    confirm.mockReturnValueOnce(false)
    await act(async () => reset.click())
    expect(latest.dailyItemPreparations?.cauldron[0]?.remaining).toBe(1)
    await act(async () => reset.click())
    expect(latest.dailyItemPreparations?.cauldron).toEqual([])
    expect(latest.dailyItemPreparations?.other).toEqual([other])
    expect(latest.equipment).toEqual(character.equipment)
    expect(container.querySelector(`[aria-label="Use crafted ${potion.name}"]`)).toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})

it.each([1, 2])('shares Witch potion and oil limits and changes preparation counts by %i copies', async step => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  const oil: ContentEntry = { ...potion, id: 'oil', name: 'Blessed Oil', traits: ['Oil', 'Consumable'] }
  const entries = [potion, oil]
  let latest: Character = { ...character, className: 'Witch', cauldronFormulaChoices: [potion.name, oil.name],
    feats: [{ name: 'Cauldron', type: 'Class Feat', level: 1 },
      ...(step === 2 ? [{ name: 'Double, Double', type: 'Class Feat', level: 10 }] : [])],
    spellcasting: { ability: 'int', tradition: 'Arcane', rank: 3, slots: {} } }
  function Sheet() {
    const [c, setCharacter] = useState(latest)
    latest = c
    const save = (patch: Partial<Character>) => setCharacter(previous => ({ ...previous, ...patch }))
    return <><FormulasSection c={c} entries={entries} save={save} />
      <DailyCraftingPreparations c={c} entries={entries} save={save} />
      <DailyCraftedInventory c={c} entries={entries} save={save} /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const control = (label: string) => container.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!
  const click = async (label: string) => {
    expect(control(label)).not.toBeNull()
    await act(async () => control(label).click())
  }
  const count = () => latest.dailyItemPreparations?.cauldron.reduce((sum, item) => sum + (item?.remaining ?? 0), 0)
  try {
    await act(async () => root.render(<Sheet />))
    expect([...container.querySelectorAll('b')].map(heading => heading.firstChild?.textContent)).toEqual(['Oils', 'Potions'])
    expect(container.querySelector('[aria-label="Cauldron item 1"]')).toBeNull()
    await click(`Increase Cauldron ${potion.name} items`)
    expect(count()).toBe(step)
    await click(`Increase Cauldron ${oil.name} items`)
    expect([...container.querySelectorAll('.col > h4')].map(heading => heading.firstChild?.textContent)).toEqual(['Oils', 'Potions'])
    expect(count()).toBe(step * 2)
    expect(control(`Increase Cauldron ${potion.name} items`).disabled).toBe(true)
    expect(control(`Increase Cauldron ${oil.name} items`).disabled).toBe(true)
    await click(`Decrease Cauldron ${oil.name} items`)
    expect(count()).toBe(step)
    expect(container.querySelector(`[aria-label="Use crafted ${oil.name}"]`)).toBeNull()
    const inventoryControl = (action: string) => container.querySelectorAll<HTMLButtonElement>(
      `[aria-label="${action} Cauldron ${potion.name} items"]`)[1]
    const inventoryIncrease = inventoryControl('Increase')
    await act(async () => inventoryIncrease.click())
    expect(count()).toBe(step + 1)
    await act(async () => inventoryControl('Decrease').click())
    expect(count()).toBe(step)
    await click(`Decrease Cauldron ${potion.name} items`)
    expect(count()).toBe(0)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('syncs single-bottle potion counters with Formulae prepared totals and keeps each potion on one row', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  let latest: Character = { ...character, className: 'Witch', level: 20,
    spellcasting: { ability: 'int', tradition: 'Arcane', rank: 4, slots: {} },
    dailyItemPreparations: { cauldron: [{ entryId: potion.id, name: potion.name, quantity: 6, remaining: 6 }] } }
  function Sheet() {
    const [c, setCharacter] = useState(latest)
    latest = c
    const save = (patch: Partial<Character>) => setCharacter(previous => ({ ...previous, ...patch }))
    return <><FormulasSection c={c} entries={[potion]} save={save} />
      <DailyCraftedInventory c={c} entries={[potion]} save={save} category="Potions" hideHeading /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const inventoryButton = (action: string) => container.querySelectorAll<HTMLButtonElement>(
    `[aria-label="${action} Cauldron ${potion.name} items"]`)[1]
  const expectCount = (count: number) => {
    expect(container.querySelector('[aria-label="Formula counts"]')?.textContent).toContain(`${count}/6 Prepared`)
    expect([...container.querySelectorAll('[aria-label="Daily Cauldron Healing Potion items"]')].map(node => node.textContent))
      .toEqual([String(count), String(count)])
  }
  try {
    await act(async () => root.render(<Sheet />))
    expectCount(6)
    expect(inventoryButton('Increase').disabled).toBe(true)
    await act(async () => inventoryButton('Decrease').click())
    expectCount(5)
    expect(inventoryButton('Increase').disabled).toBe(false)
    await act(async () => inventoryButton('Increase').click())
    expectCount(6)
    const formulaDecrease = container.querySelector<HTMLButtonElement>(`[aria-label="Decrease Cauldron ${potion.name} items"]`)!
    await act(async () => formulaDecrease.click())
    expectCount(4)
    const row = [...container.querySelectorAll('strong')].find(element => element.textContent === potion.name)?.parentElement
    expect(row?.className).toBe('row')
    expect(row?.querySelector('[aria-label="Roll Healing Potion: Healing"]')).not.toBeNull()
    expect(row?.querySelector('[aria-label="Increase Cauldron Healing Potion items"]')).not.toBeNull()
    expect(row?.querySelector('button[aria-label^="Use crafted"]')).toBeNull()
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

it('rolls prepared potions inline without consuming and keeps applied Oak after its last bottle', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  const entries = ['Healing Potion (Major)', 'Potion of Retaliation (Fire) (Major)', 'Oak Potion', 'Roaring Potion (Greater)']
    .map(name => ({ ...potion, id: name, name, level: 18 }))
  let latest: Character = { ...character, level: 20, equipment: [],
    dailyItemPreparations: { cauldron: entries.map(entry =>
      ({ entryId: entry.id, name: entry.name, quantity: 1, remaining: 1 })) } }
  function Sheet() {
    const [c, setCharacter] = useState(latest)
    latest = c
    const save = (patch: Partial<Character>) => setCharacter(previous => ({ ...previous, ...patch }))
    return <><DailyCraftedInventory c={c} entries={entries} save={save} category="Potions" hideHeading />
      <StatusesContent c={c} entries={entries} save={save} /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const button = (label: string) => container.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!
  try {
    await act(async () => root.render(<Sheet />))
    const healing = button('Roll Healing Potion (Major): Healing')
    expect(healing.textContent?.trim()).toBe('8d8+30')
    await act(async () => healing.click())
    expect(healing.textContent?.trim()).toBe('38')
    expect(latest.dailyItemPreparations?.cauldron[0]?.remaining).toBe(1)
    await act(async () => healing.click())
    expect(healing.textContent?.trim()).toBe('8d8+30')
    expect(container.querySelector('button[aria-label^="Use crafted"]')).toBeNull()
    expect(button('Roll Potion of Retaliation (Fire) (Major): Damage').textContent).toContain('4d8 Fire')
    const roaring = button('Roll Roaring Potion (Greater): Damage')
    expect(roaring.textContent).toContain('10d4 Sonic')
    expect(roaring.title).toContain('DC 38 Fortitude')
    const oak = container.querySelector<HTMLInputElement>('[aria-label="Oak Potion active (statuses)"]')!
    await act(async () => oak.click())
    expect(latest.activeFeatEffects).toContain('Oak Potion')
    await act(async () => button('Decrease Cauldron Oak Potion items').click())
    expect(latest.dailyItemPreparations?.cauldron[2]).toBeNull()
    expect(oak.checked).toBe(true)
    expect(latest.activeFeatEffects).toContain('Oak Potion')
    await act(async () => oak.click())
    expect(latest.activeFeatEffects).not.toContain('Oak Potion')
    expect(container.querySelector('[aria-label="Oak Potion active (statuses)"]')).toBeNull()
    const roaringEffect = container.querySelector<HTMLInputElement>('[aria-label="Roaring Potion (Greater) active (statuses)"]')!
    await act(async () => roaringEffect.click())
    expect(latest.activeFeatEffects).toContain('Roaring Potion (Greater)')
    expect(button('Roll Roaring Potion (Greater): Damage')).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    random.mockRestore()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('shows shared Cauldron known and physical preparation capacity in Potion headings', () => {
  const entries = ['Healing Potion', 'Oak Potion', 'Potion of Swimming', 'Potion of Flying', 'Roaring Potion']
    .map(name => ({ ...potion, id: name, name }))
  const c: Character = { ...character, level: 20, cauldronFormulaChoices: entries.map(entry => entry.name),
    spellcasting: { ability: 'int', tradition: 'Arcane', rank: 4, slots: {} },
    dailyItemPreparations: { cauldron: entries.slice(0, 3).map(entry =>
      ({ entryId: entry.id, name: entry.name, quantity: 2, remaining: 2 })) } }
  expect(renderToStaticMarkup(<FormulasSection c={c} entries={entries} save={() => {}} />))
    .toContain('5/13 Known, 6/6 Prepared')
})

it('uses shared daily item counters, quantity controls and stacked inventory for archetype Advanced Alchemy', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  const elixir = { ...potion, id: 'elixir', name: 'Healing Elixir', traits: ['Alchemical', 'Consumable', 'Healing'] }
  let latest: Character = { ...character, className: 'Fighter', formulas: [elixir.name],
    feats: [{ name: 'Alchemist Dedication', type: 'Archetype Feat', level: 2 },
      { name: 'Advanced Alchemy', type: 'Archetype Feat', level: 4 }],
    investigatorVialsSpent: 2, investigatorQuickTincture: 'Saved Tincture' }
  function Sheet() {
    const [c, setCharacter] = useState(latest)
    latest = c
    const save = (patch: Partial<Character>) => setCharacter(previous => ({ ...previous, ...patch }))
    return <><DailyCraftingPreparations c={c} entries={[elixir]} save={save} />
      <DailyCraftedInventory c={c} entries={[elixir]} save={save} /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const button = (label: string) => document.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!
  const click = async (label: string) => {
    expect(button(label)).not.toBeNull()
    await act(async () => button(label).click())
  }
  const prepared = () => latest.dailyItemPreparations?.['archetype-alchemy'] ?? []
  try {
    await act(async () => root.render(<Sheet />))
    expect(container.textContent).toContain('0/4 Prepared')
    await click('Advanced Alchemy item 1')
    await click(`Advanced Alchemy item 1: ${elixir.name}`)
    expect(container.textContent).toContain('1/4 Prepared')
    const increase = `Increase Advanced Alchemy ${elixir.name} items`
    for (let i = 0; i < 3; i++) await click(increase)
    expect(button(increase).disabled).toBe(true)
    expect(container.textContent).toContain('4/4 Prepared')
    expect(prepared().filter(Boolean)).toHaveLength(4)
    expect(container.querySelectorAll('.gear-card')).toHaveLength(1)
    expect(container.querySelector('.gear-card')?.textContent).toContain('4')
    await click(`Use crafted ${elixir.name}`)
    expect(prepared().reduce((sum, item) => sum + (item?.remaining ?? 0), 0)).toBe(3)
    expect(container.textContent).toContain('3/4 Prepared')
    expect(button(increase).disabled).toBe(false)
    const decrease = `Decrease Advanced Alchemy ${elixir.name} items`
    confirm.mockReturnValueOnce(false)
    await click(decrease)
    expect(prepared().filter(Boolean)).toHaveLength(3)
    await click(decrease)
    expect(prepared().filter(Boolean)).toHaveLength(2)
    expect(container.textContent).toContain('2/4 Prepared')
    await click(increase)
    for (let i = 0; i < 3; i++) await click(`Use crafted ${elixir.name}`)
    expect(container.querySelectorAll('.gear-card')).toHaveLength(0)
    expect(container.textContent).toContain('0/4 Prepared')
    expect(latest.equipment).toEqual(character.equipment)
    expect(latest.investigatorVialsSpent).toBe(2)
    expect(latest.investigatorQuickTincture).toBe('Saved Tincture')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('hides empty inventory categories and keeps scrolls separate from crafted consumables', () => {
  expect(renderToStaticMarkup(<DailyCraftedInventory c={character} entries={[]} save={() => {}} />)).toBe('')
  const c: Character = { ...character, dailyItemPreparations: { 'scroll-cache': [
    { entryId: 'spell', name: 'Fear', rank: 1, quantity: 1, remaining: 1 },
  ], cauldron: [{ entryId: potion.id, name: potion.name, quantity: 2, remaining: 0 }] } }
  expect(renderToStaticMarkup(<DailyCraftedInventory c={c} entries={[potion]} save={() => {}} />)).toBe('')
  const scrolls = renderToStaticMarkup(<DailyCraftedInventory c={c} entries={[]} save={() => {}} scrolls />)
  expect(scrolls).toContain('Fear (rank 1)')
  expect(scrolls).not.toContain('Oils')
  expect(scrolls).not.toContain('Potions')
})
