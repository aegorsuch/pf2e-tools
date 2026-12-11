// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { SkillItemPicker } from './SkillItemPicker'
import { EquipmentSearch } from './EquipmentSearch'
import type { Character, ContentEntry } from './types'

afterEach(() => {
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close')
  vi.unstubAllGlobals()
  document.body.replaceChildren()
})

it('excludes elixirs from equipment searches without excluding other gear', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = { id: 'elixir-search', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const elixir: ContentEntry = { id: 'elixir', name: 'Elixir of Life', kind: 'item', systems: ['pf2e'],
    source: 'official', level: 1, traits: ['Alchemical', 'Elixir'], description: '', data: {}, effects: [], updatedAt: 0 }
  const other: ContentEntry = { ...elixir, id: 'other', name: 'Elixir Case', traits: [] }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<EquipmentSearch c={c} entries={[elixir, other]} save={() => {}} />))
    const input = container.querySelector<HTMLInputElement>('[aria-label="Search equipment"]')!
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, 'elixir')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(container.querySelector('[aria-label="Add Elixir of Life"]')).toBeNull()
    expect(container.querySelector('[aria-label="Add Elixir Case"]')).not.toBeNull()
    await act(async () => root.render(<EquipmentSearch c={c} entries={[elixir, other]} save={() => {}} category="Elixirs" />))
    expect(container.querySelector('[aria-label="Add Elixir of Life"]')).toBeNull()
  } finally { await act(async () => root.unmount()) }
})

it('offers one scaling graft and adds to an already upgraded graft', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = { id: 'graft-picker', systems: ['pf2e'], name: 'Test', level: 7,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: 'Constricting Whip Tail', qty: 1, group: 'Grafts' }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const base: ContentEntry = { id: 'tail', name: 'Whip Tail', kind: 'item', systems: ['pf2e'],
    source: 'official', level: 3, traits: ['Graft'], description: '', data: { item_category: 'Grafts' }, effects: [], updatedAt: 0 }
  const upgraded: ContentEntry = { ...base, id: 'constricting', name: 'Constricting Whip Tail', level: 7 }
  const container = document.createElement('div')
  const root = createRoot(container)
  const save = vi.fn()
  try {
    await act(async () => root.render(<EquipmentSearch c={c} entries={[base, upgraded]} save={save} category="Grafts" />))
    expect(container.querySelectorAll('.gear-results > li')).toHaveLength(1)
    expect(container.querySelector('[aria-label="Add Constricting Whip Tail"]')).toBeNull()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Add Whip Tail"]')!.click())
    expect(save).toHaveBeenCalledWith({ equipment: [{ name: 'Constricting Whip Tail', qty: 2, group: 'Grafts' }] })
  } finally { await act(async () => root.unmount()) }
})

it('refreshes equipment results and character restrictions when reopening cached categories', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = { id: 'cache', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const boots: ContentEntry = { id: 'boots', name: 'Boots', kind: 'item', systems: ['pf2e'],
    source: 'official', level: 1, traits: [], description: '', data: { usage: 'worn boots' }, effects: [], updatedAt: 0 }
  const ring: ContentEntry = { ...boots, id: 'ring', name: 'Ring', data: { usage: 'worn ring' } }
  const entries = [boots, ring]
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const save = vi.fn()
  try {
    await act(async () => root.render(<EquipmentSearch c={c} entries={entries} save={save} category="Boots" />))
    expect(container.querySelector('[aria-label="Add Boots"]')).not.toBeNull()
    expect(container.querySelector('[aria-label="Add Ring"]')).toBeNull()
    await act(async () => root.render(<EquipmentSearch c={c} entries={entries} save={save} category="Feet" />))
    expect(container.querySelector('[aria-label="Add Boots"]')).not.toBeNull()
    expect(container.querySelector('[aria-label="Add Ring"]')).toBeNull()
    await act(async () => root.render(<EquipmentSearch c={c} entries={entries} save={save} category="Rings" />))
    expect(container.querySelector<HTMLButtonElement>('[aria-label="Add Ring"]')?.disabled).toBe(false)
    const full = { ...c, equipment: [{ name: 'Ring', qty: 10, group: 'Rings' as const }] }
    await act(async () => root.render(<EquipmentSearch c={full} entries={entries} save={save} category="Rings" />))
    expect(container.querySelector<HTMLButtonElement>('[aria-label="Add Ring"]')?.disabled).toBe(true)
    await act(async () => root.render(<EquipmentSearch c={c} entries={[ring]} save={save} category="Boots" />))
    expect(container.querySelector('[aria-label="Add Boots"]')).toBeNull()
    await act(async () => root.render(<EquipmentSearch c={c} entries={entries} save={save} category="Boots" />))
    expect(container.querySelector('[aria-label="Add Boots"]')).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
  }
})

it('pages equipment results while searching and sorting the complete list', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = { id: 'pages', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries: ContentEntry[] = Array.from({ length: 125 }, (_, index) => ({
    id: `item-${index}`, name: `Item ${String(index).padStart(3, '0')}`, kind: 'item',
    systems: ['pf2e'], source: 'official', level: 125 - index, traits: [],
    description: '+1 item bonus to Acrobatics checks.', data: {}, effects: [], updatedAt: 0,
  }))
  const save = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const results = () => container.querySelectorAll('.gear-results .equipment-name')
  const more = () => [...container.querySelectorAll<HTMLButtonElement>('.gear-results button')]
    .find(button => button.textContent?.startsWith('Show more'))
  const search = async (value: string) => {
    const input = container.querySelector<HTMLInputElement>('[aria-label="Search other equipment"]')!
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
  }
  try {
    await act(async () => root.render(<EquipmentSearch c={c} entries={entries} save={save} category="Other equipment" />))
    expect(results()).toHaveLength(100)
    expect(more()?.textContent).toContain('25 left')
    expect(container.querySelector('[aria-label="Add Item 124"]')).toBeNull()
    await act(async () => more()!.click())
    expect(results()).toHaveLength(125)
    expect(more()).toBeUndefined()
    await search('Item')
    expect(results()).toHaveLength(100)
    await search('Item 124')
    expect(results()).toHaveLength(1)
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Add Item 124"]')!.click())
    expect(save).toHaveBeenCalledWith({ equipment: [{ name: 'Item 124', qty: 1, group: 'Other equipment' }] })
    await search('')
    await act(async () => more()!.click())
    const sort = container.querySelector<HTMLSelectElement>('[aria-label="Sort other equipment by"]')!
    await act(async () => { sort.value = 'level'; sort.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(results()).toHaveLength(100)
    expect(results()[0].textContent).toBe('Item 124')
    await act(async () => more()!.click())
    const skill = container.querySelector<HTMLSelectElement>('[aria-label="Skill item bonus"]')!
    await act(async () => { skill.value = 'Acrobatics'; skill.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(results()).toHaveLength(100)
    await act(async () => more()!.click())
    const system = container.querySelector<HTMLSelectElement>('[aria-label="Systems"]')!
    await act(async () => { system.value = 'pf2e'; system.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(results()).toHaveLength(100)
  } finally {
    await act(async () => root.unmount())
  }
})

it('opens a skill-filtered picker, adds equipment, and closes', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: function (this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close', { bubbles: true }))
  } })
  const c: Character = { id: 'picker', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const boots: ContentEntry = { id: 'boots', name: 'Boots', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 1, traits: [], description: '+2 item bonus to Acrobatics checks.', data: {}, effects: [], updatedAt: 0 }
  const armbands = { ...boots, id: 'armbands', name: 'Armbands', description: '+2 item bonus to Athletics checks.' }
  const save = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  await act(async () => root.render(<SkillItemPicker c={c} entries={[boots, armbands]} save={save} skill="Acrobatics" value="+0" />))
  const trigger = container.querySelector<HTMLButtonElement>('button[aria-label="Acrobatics item bonus equipment"]')!
  const dialog = container.querySelector<HTMLDialogElement>('dialog')!
  expect(dialog.querySelector('input')).toBeNull()
  await act(async () => trigger.click())
  expect(dialog.open).toBe(true)
  expect(dialog.querySelector('[aria-label="Add Boots"]')).not.toBeNull()
  expect(dialog.querySelector('.gear-results li')?.textContent).toContain('(+2)')
  expect(dialog.querySelector('[aria-label="Add Armbands"]')).toBeNull()
  expect(dialog.querySelector('.entry-dialog')).toBeNull()
  await act(async () => dialog.querySelector<HTMLButtonElement>('.equipment-name')!.click())
  const details = dialog.querySelector<HTMLDialogElement>('.entry-dialog')!
  expect(details.open).toBe(true)
  expect(details.textContent).toContain(boots.description)
  expect(document.activeElement).toBe(details.querySelector('h4'))
  await act(async () => details.close())
  expect(dialog.querySelector('.entry-dialog')).toBeNull()
  await act(async () => dialog.querySelector<HTMLButtonElement>('.equipment-name')!.click())
  expect(dialog.querySelector<HTMLDialogElement>('.entry-dialog')?.open).toBe(true)
  await act(async () => dialog.querySelector<HTMLDialogElement>('.entry-dialog')!.close())
  expect(dialog.open).toBe(true)
  expect(dialog.querySelector('[aria-label="Add Boots"]')).not.toBeNull()
  await act(async () => dialog.querySelector<HTMLButtonElement>('[aria-label="Add Boots"]')!.click())
  expect(save).toHaveBeenCalledWith({ equipment: [{ name: 'Boots', qty: 1 }] })
  expect(dialog.open).toBe(false)
  await act(async () => trigger.click())
  await act(async () => [...dialog.querySelectorAll('button')].find(button => button.textContent === 'Cancel')!.click())
  expect(dialog.open).toBe(false)
  await act(async () => root.unmount())
})

it('opens the selected duplicate equipment description for priced and owned entries', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: function (this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  } })
  const c: Character = { id: 'duplicates', systems: ['pf2e'], name: 'Test', level: 10,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const parent: ContentEntry = { id: 'parent', name: "Killer's Belt", kind: 'item', systems: ['pf2e'], source: 'official',
    level: 4, traits: [], description: 'Base parent rules.', data: { usage: 'worn belt', url: 'https://2e.aonprd.com/Equipment.aspx?ID=3968' }, effects: [], updatedAt: 0 }
  const priced = { ...parent, id: 'priced', name: 'Killer\u2019s Belt', description: 'Base priced rules.',
    data: { ...parent.data, price: 9500 } }
  const entries = [parent, priced]
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    const cases: [Character, string][] = [
      [c, priced.description],
      [{ ...c, equipment: [{ name: parent.name, qty: 1 }] }, parent.description],
    ]
    for (const [character, expected] of cases) {
      await act(async () => root.render(<EquipmentSearch c={character} entries={entries} save={() => {}} category="Belt" />))
      expect(container.querySelector('.entry-dialog')).toBeNull()
      await act(async () => container.querySelector<HTMLButtonElement>('.equipment-name')!.click())
      const details = container.querySelector<HTMLDialogElement>('.entry-dialog')!
      expect(details.open).toBe(true)
      expect(details.textContent).toContain(expected)
      await act(async () => details.close())
    }
  } finally {
    await act(async () => root.unmount())
  }
})

it('opens descriptions for equipment beyond the first forty results', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const c: Character = { id: 'tattoos', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries = Array.from({ length: 60 }, (_, index): ContentEntry => ({
    id: `tattoo-${index}`, name: `Tattoo ${String(index).padStart(2, '0')}`, kind: 'item', systems: ['pf2e'], source: 'official',
    level: 1, traits: ['Tattoo'], description: `Rules for tattoo ${index}.`, data: { item_category: 'Tattoos' }, effects: [], updatedAt: 0,
  }))
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<EquipmentSearch c={c} entries={entries} save={() => {}} category="Tattoos" />))
    const button = [...container.querySelectorAll<HTMLButtonElement>('.equipment-name')].find(item => item.textContent === 'Tattoo 59')!
    await act(async () => button.click())
    expect(container.querySelector('.entry-dialog')?.textContent).toContain('Rules for tattoo 59.')
  } finally {
    await act(async () => root.unmount())
  }
})

it.each([true, false])('sorts skill equipment by highest known item bonus (fixed skill: %s)', async fixed => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = { id: 'sort-picker', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entry = (name: string, description: string): ContentEntry => ({
    id: name, name, kind: 'item', systems: ['pf2e'], source: 'official', level: 1,
    traits: [], description, data: {}, effects: [], updatedAt: 0,
  })
  const entries = [
    entry('Alpha unknown', 'An item bonus to Acrobatics checks.'),
    entry('Bravo low', '+1 item bonus to Acrobatics checks.'),
    entry('Charlie high', '+3 item bonus to Acrobatics checks.'),
    entry('Delta high', '+3 item bonus to Acrobatics checks.'),
    entry('Echo athletics', '+4 item bonus to Athletics checks.'),
  ]
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const change = async (select: HTMLSelectElement, value: string) => {
    await act(async () => { select.value = value; select.dispatchEvent(new Event('change', { bubbles: true })) })
  }
  const names = () => [...container.querySelectorAll('.gear-results .equipment-name')].map(button => button.textContent)
  try {
    await act(async () => root.render(<EquipmentSearch c={c} entries={entries} save={() => {}} fixedSkill={fixed ? 'Acrobatics' : undefined} />))
    const sort = container.querySelector<HTMLSelectElement>('[aria-label="Sort equipment by"]')!
    if (!fixed) {
      expect([...sort.options].map(option => option.value)).not.toContain('item-bonus')
      await change(container.querySelector<HTMLSelectElement>('[aria-label="Skill item bonus"]')!, 'Acrobatics')
    }
    await change(sort, 'item-bonus')
    expect(names()).toEqual(['Charlie high', 'Delta high', 'Bravo low', 'Alpha unknown'])
    await change(sort, 'name')
    expect(names()).toEqual(['Alpha unknown', 'Bravo low', 'Charlie high', 'Delta high'])
    if (!fixed) {
      await change(sort, 'item-bonus')
      const skill = container.querySelector<HTMLSelectElement>('[aria-label="Skill item bonus"]')!
      await change(skill, 'Athletics')
      expect(names()).toEqual(['Echo athletics'])
      await change(skill, '')
      expect(sort.value).toBe('name')
      expect([...sort.options].map(option => option.value)).not.toContain('item-bonus')
    }
  } finally {
    await act(async () => root.unmount())
  }
})

it.each([
  ['Tradecraft Tattoo (Greater)', 'Crafting', '+2'],
  ['Wildwood Ink (Major)', 'Stealth', '+1'],
] as const)('shows the upgraded %s bonus in the skill item picker', async (name, skill, baseBonus) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = { id: 'upgraded-picker', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const item: ContentEntry = { id: name, name, kind: 'item', systems: ['pf2e'], source: 'official', level: 17,
    traits: [], description: `You gain a ${baseBonus} item bonus to ${skill} checks.\n\n${name}\n\nSource\n\n---\n\nThe item bonus to ${skill} checks is +3.`,
    data: {}, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<EquipmentSearch c={c} entries={[item]} save={() => {}} fixedSkill={skill} />))
    expect(container.querySelector('.gear-results li')?.textContent).toContain('(+3)')
  } finally {
    await act(async () => root.unmount())
  }
})

it("shows graded Antigrav Harness and Programmer's Plushie bonuses and Ephemeral Exoskeleton in skill picker", async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = { id: 'sf2e-skill-gear', systems: ['sf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const item = (name: string, skill: string, description: string): ContentEntry => ({
    id: name, name, kind: 'item', systems: ['sf2e'], source: 'official', level: 1,
    traits: [], description, data: { skill }, effects: [], updatedAt: 0,
  })
  const entries = [
    item('Antigrav Harness (Tactical)', 'Acrobatics',
      'Gain a +1 item bonus to Acrobatics checks.\n\nAntigrav Harness (Tactical)\n\nSource\n\n---\n\nThe item bonus is +2.'),
    item('Ephemeral Exoskeleton', 'Athletics', 'You gain a +3 item bonus to Athletics checks.'),
    item("Programmer's Plushie (Tactical)", 'Computers',
      "Gain a +1 item bonus to Computers checks.\n\nProgrammer's Plushie (Tactical)\n\nSource\n\n---\n\nThe item bonus is +2."),
  ]
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    for (const [skill, name, bonus] of [
      ['Acrobatics', 'Antigrav Harness (Tactical)', '+2'],
      ['Athletics', 'Ephemeral Exoskeleton', '+3'],
      ['Computers', "Programmer's Plushie (Tactical)", '+2'],
    ] as const) {
      await act(async () => root.render(<EquipmentSearch c={c} entries={entries} save={() => {}} fixedSkill={skill} />))
      expect(container.querySelector('.gear-results li')?.textContent).toContain(name)
      expect(container.querySelector('.gear-results li')?.textContent).toContain(`(${bonus})`)
    }
  } finally {
    await act(async () => root.unmount())
  }
})
