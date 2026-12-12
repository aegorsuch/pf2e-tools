// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { ArmorList, WeaponList } from './GearSection'
import { INVENTOR_ARMOR_ID } from './grantedArmor'
import type { Character, ContentEntry } from './types'

it('opens a form trait without toggling the weapon card and keeps the form selector usable', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const melee: ContentEntry = { id: 'melee', name: 'Test Combination (Melee)', kind: 'weapon', source: 'official',
    systems: ['pf2e'], level: 0, traits: ['Combination', 'Sweep'], description: '', effects: [], updatedAt: 0,
    data: { url: 'same', hands: 2, weapon_category: 'Martial', weapon_type: 'Melee', damage: '1d6 bludgeoning' } }
  const ranged: ContentEntry = { ...melee, id: 'ranged', name: 'Test Combination (Ranged)',
    traits: ['Combination', 'Deadly d8'], data: { ...melee.data, weapon_type: 'Ranged', range: 80, damage: '1d6 piercing' } }
  let c: Character = { id: 'forms', name: 'Forms', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'weapon', name: melee.name, potency: 0, striking: 0, runes: [] }] }
  const entries = [melee, ranged]
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  try {
    await act(async () => root.render(<WeaponList c={c} entries={entries} save={save} />))
    const card = container.querySelector<HTMLDetailsElement>('details[aria-label="Test Combination"]')!
    const trait = [...card.querySelectorAll<HTMLButtonElement>('summary button')].find(button => button.textContent === 'Sweep')!
    expect(card.open).toBe(true)
    await act(async () => trait.click())
    expect(card.open).toBe(true)
    expect(trait.parentElement?.querySelector('dialog[open]')).toBeTruthy()
    const select = card.querySelector<HTMLSelectElement>('[aria-label="Combination form: Test Combination"]')!
    await act(async () => { select.value = 'Ranged'; select.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(c.weapons?.[0].combinationForm).toBe('Ranged')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.unstubAllGlobals()
  }
})

it('changes Modular damage and rolls the selected type without closing the weapon card', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const entry: ContentEntry = { id: 'gauntlet', name: 'Bladed Gauntlet', kind: 'weapon', source: 'official',
    systems: ['pf2e'], level: 0, traits: ['Modular'], description: '', effects: [], updatedAt: 0,
    data: { hands: 1, weapon_category: 'Martial', weapon_type: 'Melee', damage: '1d4 modular',
      damage_type: 'Bludgeoning, Piercing, Slashing' } }
  const initial: Character = { id: 'modular', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'weapon', name: entry.name, potency: 0, striking: 0, runes: [] }] }
  function TestWeapon() {
    const [c, setC] = useState(initial)
    return <WeaponList c={c} entries={[entry]} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<TestWeapon />))
    const card = container.querySelector<HTMLDetailsElement>('details[aria-label="Bladed Gauntlet"]')!
    const select = card.querySelector<HTMLSelectElement>('[aria-label="Modular damage: Bladed Gauntlet"]')!
    await act(async () => { select.value = 'modular-slashing'; select.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(card.open).toBe(true)
    expect([...select.options].map(option => option.textContent)).toEqual(['Bludgeoning', 'Piercing', 'Slashing'])
    const roll = card.querySelector<HTMLButtonElement>('[aria-label="Roll Bladed Gauntlet: Damage"]')!
    expect(roll.textContent).toContain('Slashing')
    await act(async () => roll.click())
    expect(roll.textContent).toContain('Slashing')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it.each([false, true])('rolls Tearing bleed separately from Wounding (offense: %s)', async displayOnly => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const entry: ContentEntry = { id: 'tearing', name: 'Tearing Blade', kind: 'weapon', source: 'official',
    systems: ['pf2e'], level: 0, traits: ['Tearing'], description: '', effects: [], updatedAt: 0,
    data: { hands: 1, weapon_category: 'Martial', weapon_type: 'Melee', damage: '1d6 slashing' } }
  const c: Character = { id: 'tearing-test', name: 'Test', systems: ['pf2e'], level: 12,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'weapon', name: entry.name, potency: 0, striking: 0, runes: ['Wounding'] }] }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<WeaponList c={c} entries={[entry]} save={() => {}} displayOnly={displayOnly} />))
    const roll = container.querySelector<HTMLButtonElement>('[aria-label="Roll Tearing Blade: Damage"]')!
    expect(roll.textContent).toContain('1d6 Persistent Bleed')
    expect(roll.textContent).toContain('2 Persistent Bleed')
    await act(async () => roll.click())
    expect(roll.textContent).toContain('1 Persistent Bleed')
    expect(roll.textContent).toContain('2 Persistent Bleed')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('selects and clears inventor modifications with a confirmation, without summaries', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const confirm = vi.spyOn(window, 'confirm')
  const entry: ContentEntry = { id: 'prototype', name: 'Prototype', kind: 'weapon', source: 'official',
    systems: ['pf2e'], level: 0, traits: [], description: '', effects: [], updatedAt: 0,
    data: { hands: 1, weapon_category: 'Simple', weapon_type: 'Melee', damage: '1d6 piercing' } }
  const initial: Character = { id: 'inventor', name: 'Inventor', systems: ['pf2e'], level: 1,
    className: 'Inventor', subclass: 'Weapon', abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'weapon', name: entry.name, potency: 0, striking: 0, runes: [], inventorInnovation: true }] }
  let current = initial
  function TestWeapon() {
    const [c, setC] = useState(initial)
    current = c
    return <WeaponList c={c} entries={[entry]} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<TestWeapon />))
    const picker = container.querySelector<HTMLButtonElement>('button[aria-label="Initial weapon modification"]')!
    expect(picker.textContent).toBe('Choose modification')
    await act(async () => picker.click())
    const choice = document.querySelector<HTMLButtonElement>('button[aria-label="Initial weapon modification: Entangling Form (Melee Only)"]')!
    await act(async () => choice.click())
    expect(current.weapons![0].inventorModifications?.initial).toBe('Entangling Form')
    expect(container.querySelector('button[aria-label="Initial weapon modification"]')).toBeNull()
    const selected = [...container.querySelectorAll('button')].find(button => button.textContent === 'Entangling Form (Melee Only)')!
    expect(container.textContent).not.toContain('Melee only. Adds Disarm')
    expect(container.textContent).not.toContain('Initial modification')
    await act(async () => selected.click())
    expect(container.querySelector('dialog[open]')?.textContent).toContain('Melee only. Adds Disarm, Grapple, and Trip.')
    expect(document.querySelector('button[aria-label="Initial weapon modification: Hampering Spikes (Melee Only)"]')).toBeNull()
    const clear = container.querySelector<HTMLButtonElement>('button[aria-label="Clear Initial weapon modification"]')!
    confirm.mockReturnValueOnce(false)
    await act(async () => clear.click())
    expect(current.weapons![0].inventorModifications?.initial).toBe('Entangling Form')
    confirm.mockReturnValueOnce(true)
    await act(async () => clear.click())
    expect(current.weapons![0].inventorModifications?.initial).toBeUndefined()
    expect(container.querySelector('button[aria-label="Initial weapon modification"]')?.textContent).toBe('Choose modification')
    await act(async () => container.querySelector<HTMLButtonElement>('button[aria-label="Initial weapon modification"]')!.click())
    expect(document.querySelector('button[aria-label="Initial weapon modification: Hampering Spikes (Melee Only)"]')).toBeTruthy()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('opens and clears alphabetized armor modifications while preserving saved material', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const confirm = vi.spyOn(window, 'confirm')
  const initial: Character = { id: 'armor-inventor', name: 'Inventor', systems: ['pf2e'], level: 18,
    className: 'Inventor', subclass: 'Armor', abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    armors: [{ id: INVENTOR_ARMOR_ID, name: 'Power Suit', worn: true, potency: 0, resilient: 0,
      runes: ['Shadow', 'Moonweave'], material: 'Duskwood' },
      { id: 'other', name: 'Other Armor', worn: false, potency: 0, resilient: 0, runes: [] }],
    inventorArmorModifications: { initial: 'Speed Boosters', breakthrough: 'Heavy Construction' } }
  let current = initial
  function TestArmor() {
    const [c, setC] = useState(initial)
    current = c
    return <ArmorList c={c} entries={[]} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<TestArmor />))
    const names = [...container.querySelectorAll('button')].map(button => button.textContent)
    expect(names.indexOf('Heavy Construction')).toBeLessThan(names.indexOf('Speed Boosters'))
    expect(container.textContent).not.toContain('Heavy plate armor; uses medium armor proficiency.')
    await act(async () => [...container.querySelectorAll('button')].find(button => button.textContent === 'Heavy Construction')!.click())
    expect(container.querySelector('dialog[open]')?.textContent).toContain('Heavy plate armor; uses medium armor proficiency.')
    const clear = container.querySelector<HTMLButtonElement>('[aria-label="Clear Breakthrough armor modification"]')!
    confirm.mockReturnValueOnce(false)
    await act(async () => clear.click())
    expect(current.inventorArmorModifications?.breakthrough).toBe('Heavy Construction')
    confirm.mockReturnValueOnce(true)
    await act(async () => clear.click())
    expect(current.inventorArmorModifications?.breakthrough).toBeUndefined()
    expect(current.inventorArmorModifications?.initial).toBe('Speed Boosters')
    const picker = container.querySelector<HTMLButtonElement>('[aria-label="Breakthrough armor modification"]')!
    await act(async () => picker.click())
    await act(async () => document.querySelector<HTMLButtonElement>('[aria-label="Breakthrough armor modification: Dense Plating"]')!.click())
    expect(current.inventorArmorModifications?.breakthrough).toBe('Dense Plating')
    const wear = [...container.querySelectorAll('button')].find(button => button.textContent === 'Wear')!
    await act(async () => wear.click())
    expect(current.armors?.[0].material).toBe('Duskwood')
    expect(current.armors?.[0].runes).toEqual(expect.arrayContaining(['Shadow', 'Moonweave']))
  } finally {
    await act(async () => root.unmount())
    container.remove()
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('labels melee and ranged modifications on combination weapon slots', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const melee: ContentEntry = { id: 'melee-mod', name: 'Prototype (Melee)', kind: 'weapon', source: 'official',
    systems: ['pf2e'], level: 0, traits: ['Combination'], description: '', effects: [], updatedAt: 0,
    data: { url: 'prototype', hands: 1, weapon_category: 'Martial', weapon_type: 'Melee', damage: '1d6 bludgeoning' } }
  const ranged: ContentEntry = { ...melee, id: 'ranged-mod', name: 'Prototype (Ranged)',
    data: { ...melee.data, weapon_type: 'Ranged', range: 40, damage: '1d6 piercing' } }
  const c: Character = { id: 'inventor', name: 'Inventor', systems: ['pf2e'], level: 7,
    className: 'Inventor', subclass: 'Weapon', abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'weapon', name: melee.name, potency: 0, striking: 0, runes: [], inventorInnovation: true,
      inventorModifications: { initial: 'Entangling Form', breakthrough: 'Advanced Rangefinder' } }] }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<WeaponList c={c} entries={[melee, ranged]} save={() => {}} />))
    const buttons = [...container.querySelectorAll('button')].map(button => button.textContent)
    expect(buttons).toContain('Entangling Form (Melee Only)')
    expect(buttons).toContain('Advanced Rangefinder (Ranged Only)')
    expect(buttons.indexOf('Advanced Rangefinder (Ranged Only)')).toBeLessThan(buttons.indexOf('Entangling Form (Melee Only)'))
    expect(container.querySelector('button[aria-label="Breakthrough weapon modification"]')).toBeNull()
    expect(c.weapons![0].inventorModifications).toEqual({ initial: 'Entangling Form', breakthrough: 'Advanced Rangefinder' })
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
