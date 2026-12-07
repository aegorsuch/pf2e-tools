// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { StatusesContent, StatusesSummary } from './StatusesSection'
import type { Character, ContentEntry } from './types'

it.each(['Red Cloak of the Inheritor', 'Aspect of the Alpha'])('opens %s rules from Statuses without changing effects', async name => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const previous = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal')
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true, value(this: HTMLDialogElement) { this.open = true },
  })
  const armor: ContentEntry = { id: 'inheritor', name: 'Bastion Plate of the Inheritor', kind: 'armor',
    systems: ['pf2e'], source: 'official', level: 12, traits: [], effects: [], updatedAt: 0,
    description: 'Activate (concentrate) Effect The armor cloak becomes red for 1 minute.',
    data: { named_armor: true, ac: 6, armor_category: 'Heavy' } }
  const alpha: ContentEntry = { ...armor, id: 'alpha', name: 'Spirit of the Alpha', kind: 'feat',
    level: 20, description: 'Permanent Alpha aspect rules.', data: {} }
  const spell: ContentEntry = { ...alpha, id: 'spirit', name: 'Spirit of the Beast', kind: 'spell', level: 2 }
  const c: Character = { id: 'status-buttons', name: 'Test', systems: ['pf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Cavalier Dedication', type: 'Archetype Feat', level: 2 },
      { name: alpha.name, type: 'Archetype Feat', level: 20, sourceId: alpha.id }],
    spells: [{ name: spell.name, rank: 2, cantrip: false }],
    companions: [{ id: 'bear', type: 'Bear', name: 'Bristle' }],
    armors: [{ id: armor.id, name: armor.name, worn: true, potency: 0, resilient: 0,
      runes: ['Custom Rune'], inheritorCloakRed: true }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries = [armor, alpha, spell]
  const save = vi.fn()
  const snapshot = structuredClone(c)
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<details open><StatusesSummary c={c} entries={entries} save={save} />
      <StatusesContent c={c} entries={entries} save={save} /></details>))
    const buttons = [...container.querySelectorAll<HTMLButtonElement>('button[aria-haspopup="dialog"]')]
      .filter(button => button.textContent === name)
    expect(buttons).toHaveLength(1)
    expect(container.querySelector('summary')?.querySelector('button')).toBeNull()
    for (const button of buttons) {
      expect(button.disabled).toBe(false)
      expect(button.classList.contains('spell-action-button')).toBe(true)
      await act(async () => button.click())
      const dialog = container.querySelector<HTMLDialogElement>('dialog[open]')!
      expect(dialog).not.toBeNull()
      expect(dialog.textContent).toContain(name === 'Aspect of the Alpha'
        ? alpha.description : 'The armor cloak becomes red for 1 minute.')
      expect(container.querySelector('details')?.open).toBe(true)
      expect(save).not.toHaveBeenCalled()
      await act(async () => { dialog.open = false; dialog.dispatchEvent(new Event('close')) })
    }
    const checkbox = container.querySelector<HTMLInputElement>('[aria-label="Aspect of the Alpha: Bristle status"]')!
    expect(checkbox.checked).toBe(true)
    expect(checkbox.disabled).toBe(true)
    expect(container.querySelector('[aria-label="Spirit of the Beast aspect on Bristle"]')).toBeNull()
    expect(c).toEqual(snapshot)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    if (previous) Object.defineProperty(HTMLDialogElement.prototype, 'showModal', previous)
    else delete (HTMLDialogElement.prototype as { showModal?: () => void }).showModal
    vi.unstubAllGlobals()
  }
})

it('opens Shield and Telluric Power descriptions separately from their status toggles', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const previous = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal')
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true, value(this: HTMLDialogElement) { this.open = true },
  })

  const spell: ContentEntry = { id: 'shield', name: 'Shield', kind: 'spell', systems: ['pf2e'], source: 'official',
    level: 1, traits: ['Cantrip'], description: 'Shield spell description.', data: {}, effects: [], updatedAt: 0 }
  const feat: ContentEntry = { id: 'telluric', name: 'Telluric Power', kind: 'feat', systems: ['pf2e'], source: 'official',
    level: 13, traits: ['Dwarf'], description: 'Telluric feat description.', data: {}, effects: [], updatedAt: 0 }
  const c: Character = { id: 'descriptions', name: 'Test', systems: ['pf2e'], level: 13,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: feat.name, type: 'Ancestry Feat', level: 13, sourceId: feat.id }],
    spells: [{ name: spell.name, rank: 1, cantrip: true }], activeSpells: ['Shield'], activeFeatEffects: [feat.name],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<details open><StatusesSummary c={c} entries={[spell, feat]} save={save} />
      <StatusesContent c={c} entries={[spell, feat]} save={save} /></details>))
    const summary = container.querySelector('summary')!
    const shield = container.querySelector<HTMLButtonElement>('[aria-label="Raise Shield Cantrip: Shield"]')!
    expect(shield.textContent).toBe('Raise Shield Cantrip (+1 AC)')
    expect(shield.classList.contains('spell-action-button')).toBe(true)
    await act(async () => shield.click())
    expect(container.querySelector('dialog[open]')?.textContent).toContain('Shield spell description.')
    expect(container.querySelector('details')?.open).toBe(true)
    expect(save).not.toHaveBeenCalled()
    const telluric = [...container.querySelectorAll<HTMLButtonElement>('.status-row button')]
      .find(button => button.textContent === 'Telluric Power')!
    await act(async () => telluric.click())
    expect([...container.querySelectorAll('dialog[open]')].some(dialog => dialog.textContent?.includes('Telluric feat description.'))).toBe(true)
    expect(save).not.toHaveBeenCalled()
    expect(summary.querySelector('input[type="checkbox"]')).toBeNull()
    const toggle = container.querySelector<HTMLInputElement>('[aria-label="Telluric Power status"]')!
    await act(async () => toggle.click())
    expect(save).toHaveBeenCalledWith({ activeFeatEffects: [] })
  } finally {
    await act(async () => root.unmount())
    container.remove()
    if (previous) Object.defineProperty(HTMLDialogElement.prototype, 'showModal', previous)
    else delete (HTMLDialogElement.prototype as { showModal?: () => void }).showModal
    vi.unstubAllGlobals()
  }
})

it.each(['Ablative Armor Plating', 'Ablative Shield Plating'])('opens %s rules from Statuses without deactivating it', async name => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const previous = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal')
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true, value(this: HTMLDialogElement) { this.open = true },
  })
  const entry: ContentEntry = {
    id: name, name: `${name} (True)`, kind: 'item', systems: ['pf2e'], source: 'official',
    level: 19, traits: ['Gadget', 'Consumable'], description: 'Grants 40 temporary Hit Points.',
    data: {}, effects: [], updatedAt: 0,
  }
  const c: Character = {
    id: 'plating', name: 'Plating', systems: ['pf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], activeFeatEffects: [name], equipment: [{ name: entry.name, qty: 1 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const save = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<details open><StatusesSummary c={c} entries={[entry]} save={save} />
      <StatusesContent c={c} entries={[entry]} save={save} /></details>))
    const summary = container.querySelector('summary')!
    expect(summary.querySelectorAll('button')).toHaveLength(0)
    const button = [...container.querySelectorAll<HTMLButtonElement>('.status-row button')].find(item => item.textContent === entry.name)!
    await act(async () => button.click())
    expect(container.querySelector('dialog[open]')?.textContent).toContain('Grants 40 temporary Hit Points.')
    expect(save).not.toHaveBeenCalled()
    expect(container.querySelector('details')?.open).toBe(true)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    if (previous) Object.defineProperty(HTMLDialogElement.prototype, 'showModal', previous)
    else delete (HTMLDialogElement.prototype as { showModal?: () => void }).showModal
    vi.unstubAllGlobals()
  }
})

it.each(['Ablative Armor Plating', 'Ablative Shield Plating'].flatMap(name =>
  ['success', 'failure'].map(outcome => ({ name, outcome }))))('updates $name immediately while persistence is pending ($outcome)', async ({ name, outcome }) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let finish!: () => void
  let fail!: (error: Error) => void
  const persisted = new Promise<void>((resolve, reject) => { finish = resolve; fail = reject })
  const save = vi.fn((_patch: Partial<Character>) => persisted)
  const entry: ContentEntry = {
    id: name, name: `${name} (True)`, kind: 'item', systems: ['pf2e'], source: 'official',
    level: 19, traits: ['Gadget', 'Consumable'], description: 'Plating rules loaded only on demand.',
    data: {}, effects: [], updatedAt: 0,
  }
  const c: Character = {
    id: 'plating-pending', name: 'Plating', systems: ['pf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: entry.name, qty: 1 }],
    shield: { id: 'steel', name: 'Steel Shield', hardness: 5, hp: 20, damage: 0, raised: false },
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = (character: Character) => root.render(<StatusesContent c={character} entries={[entry]} save={save} />)
  try {
    await act(async () => render(c))
    expect(container.textContent).not.toContain('(40 temporary HP')
    const toggle = container.querySelector<HTMLInputElement>(`[aria-label="${name} active (statuses)"]`)!
    await act(async () => toggle.click())
    expect(toggle.checked).toBe(true)
    expect(toggle.disabled).toBe(true)
    expect(container.textContent).not.toContain(entry.description)
    if (outcome === 'failure') {
      await act(async () => fail(new Error('Storage unavailable')))
      expect(toggle.checked).toBe(false)
      expect(toggle.disabled).toBe(false)
      expect(container.querySelector('[role="alert"]')?.textContent).toContain(`Could not update ${name}: Storage unavailable`)
      return
    }
    await act(async () => finish())
    expect(toggle.checked).toBe(true)
    await act(async () => render({ ...c, ...save.mock.calls[0][0] }))
    expect(toggle.checked).toBe(true)
    expect(toggle.disabled).toBe(false)
    await act(async () => toggle.click())
    expect(toggle.checked).toBe(false)
    expect(save.mock.calls.at(-1)?.[0].activeFeatEffects).toEqual([])
  } finally {
    await act(async () => { finish(); root.unmount() })
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('opens an active mutagen description without deactivating it', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const previous = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal')
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true, value(this: HTMLDialogElement) { this.open = true },
  })
  const mutagen: ContentEntry = { id: 'bestial', name: 'Bestial Mutagen (Moderate)', kind: 'item', systems: ['pf2e'],
    source: 'official', level: 3, traits: ['Mutagen'], description: 'Bestial mutagen rules.', data: {}, effects: [], updatedAt: 0 }
  const c: Character = { id: 'mutagen-status', name: 'Test', systems: ['pf2e'], level: 3,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    activeMutagen: 'Bestial Mutagen', equipment: [{ name: mutagen.name, qty: 1 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<details open><StatusesSummary c={c} entries={[mutagen]} save={save} />
      <StatusesContent c={c} entries={[mutagen]} save={save} /></details>))
    const summary = container.querySelector('summary')!
    const description = [...container.querySelectorAll<HTMLButtonElement>('.status-row button')].find(button => button.textContent === mutagen.name)!
    await act(async () => description.click())
    expect(container.querySelector('dialog[open]')?.textContent).toContain('Bestial mutagen rules.')
    expect(container.querySelector('details')?.open).toBe(true)
    expect(save).not.toHaveBeenCalled()
    expect(summary.querySelector('input[type="checkbox"]')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    if (previous) Object.defineProperty(HTMLDialogElement.prototype, 'showModal', previous)
    else delete (HTMLDialogElement.prototype as { showModal?: () => void }).showModal
    vi.unstubAllGlobals()
  }
})

it('shows each mutagen as a separate status and can activate two', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let c: Character = { id: 'two-mutagens', name: 'Test', systems: ['pf2e'], className: 'Alchemist',
    subclass: 'Mutagenist', level: 13, abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], activeMutagen: 'Bestial Mutagen',
    equipment: [{ name: 'Bestial Mutagen (Moderate)', qty: 1 }, { name: 'Quicksilver Mutagen (Moderate)', qty: 1 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries: ContentEntry[] = c.equipment.map(item => ({ id: item.name, name: item.name, kind: 'item',
    systems: ['pf2e'], source: 'official', level: 3, traits: ['Mutagen'], description: 'Mutagen rules.',
    data: {}, effects: [], updatedAt: 0 }))
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = () => root.render(<details><StatusesSummary c={c} entries={entries} save={save} />
    <StatusesContent c={c} entries={entries} save={save} /></details>)
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch }; render() }
  try {
    await act(async () => render())
    const best = container.querySelector<HTMLInputElement>('[aria-label="Bestial Mutagen active (statuses)"]')!
    const quick = container.querySelector<HTMLInputElement>('[aria-label="Quicksilver Mutagen active (statuses)"]')!
    expect(best.closest('.status-row')).not.toBe(quick.closest('.status-row'))
    expect(best.closest('.status-row')?.querySelector('[aria-label="Bestial Mutagen options"]')).not.toBeNull()
    await act(async () => quick.click())
    expect(c.additionalActiveMutagen).toBe('Quicksilver Mutagen')
    expect(container.querySelector<HTMLInputElement>('[aria-label="Bestial Mutagen active (statuses)"]')?.checked).toBe(true)
    expect(container.querySelector<HTMLInputElement>('[aria-label="Quicksilver Mutagen active (statuses)"]')?.checked).toBe(true)
    expect(container.querySelector('summary input[type="checkbox"]')).toBeNull()
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Bestial Mutagen active (statuses)"]')!.click())
    expect(c.activeMutagen).toBe('Quicksilver Mutagen')
    expect(c.additionalActiveMutagen).toBeUndefined()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
