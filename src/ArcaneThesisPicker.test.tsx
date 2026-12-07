// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import type { Character, ContentEntry } from './types'

const state = vi.hoisted(() => ({ character: undefined as Character | undefined }))
vi.mock('dexie-react-hooks', () => ({ useLiveQuery: () => undefined }))
vi.mock('./db', async importOriginal => {
  const original = await importOriginal<typeof import('./db')>()
  return { ...original, db: {
    ...original.db,
    characters: {
      get: async () => state.character,
      put: async (character: Character) => { state.character = character },
    },
    transaction: async (_mode: string, _table: unknown, run: () => Promise<void>) => run(),
  } }
})

import { CharacterBuilder } from './CharacterBuilder'

it.each([false, true])('keeps blank-slot saves quiet unless stale rage effects need clearing (stale: %s)', async stale => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = { id: 'blank-slot-save', systems: ['pf2e'], name: 'Test', level: 2, className: 'Wizard',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 123,
    ...(stale ? { elementalExplosionUsed: true, scouringRageUsed: true, animalRageForm: true } : {}) }
  state.character = c
  const catalog: ContentEntry[] = []
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = async () => act(async () => root.render(
    <CharacterBuilder character={state.character!} catalog={catalog} onClose={() => {}} />,
  ))
  try {
    await render()
    const section = [...container.querySelectorAll('details')].find(details =>
      details.querySelector(':scope > summary > strong')?.textContent === 'Class')!
    await act(async () => { section.open = true; section.dispatchEvent(new Event('toggle')) })
    const add = () => section.querySelector<HTMLButtonElement>('[aria-label="Add L02 Class feat slot"]')!
    await act(async () => add().click())
    const saved = state.character!
    expect(saved.extraSlots).toEqual([{ category: 'class', level: 2, count: 1 }])
    if (stale) expect(saved.updatedAt).toBeGreaterThan(c.updatedAt)
    else expect(saved.updatedAt).toBe(c.updatedAt)
    expect(JSON.parse(JSON.stringify(saved))).toEqual({
      ...c, extraSlots: saved.extraSlots, updatedAt: saved.updatedAt,
      ...(stale ? { elementalExplosionUsed: false, scouringRageUsed: false, animalRageForm: false } : {}),
    })
    await render()
    await act(async () => add().click())
    expect(state.character!.extraSlots).toHaveLength(2)
    expect(state.character!.updatedAt).toBe(saved.updatedAt)
    expect(section.querySelectorAll('[aria-label="L02 Class feat"]')).toHaveLength(3)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('selects and clears Wizard theses without changing feat slots', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  state.character = { id: 'wizard', systems: ['pf2e'], name: 'Test', level: 1, className: 'Wizard',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const catalog: import('./types').ContentEntry[] = []
  const render = async () => act(async () => root.render(
    <CharacterBuilder character={state.character!} catalog={catalog} onClose={() => {}} />,
  ))
  try {
    await render()
    const section = [...container.querySelectorAll('details')].find(details =>
      details.querySelector(':scope > summary > strong')?.textContent === 'Class')!
    await act(async () => { section.open = true; section.dispatchEvent(new Event('toggle')) })
    expect(section.querySelector('button[aria-label="Arcane Thesis feat"]')).not.toBeNull()
    const names = ['Improved Familiar Attunement', 'Metamagical Experimentation', 'Spell Blending', 'Spell Substitution', 'Staff Nexus']
    for (const name of names) {
      await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Arcane Thesis feat"]')!.click())
      const dialog = document.querySelector('[aria-label="Arcane Thesis feat picker"]')!
      expect([...dialog.querySelectorAll('.feat-modal-list button')].map(button => button.textContent)).toEqual(names)
      await act(async () => [...dialog.querySelectorAll('button')].find(button => button.textContent === name)!.click())
      expect(state.character!.arcaneThesis).toBe(name)
      expect(state.character!.feats).toEqual([])
      await render()
      expect(container.textContent).toContain(name)
      await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Clear Arcane Thesis"]')!.click())
      expect(state.character!.arcaneThesis).toBeUndefined()
      await render()
    }
    state.character = { ...state.character!, level: 16, arcaneThesis: 'Spell Blending' }
    await render()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="L16 Class feat"]')!.click())
    const featDialog = document.querySelector('[aria-label="L16 Class feat picker"]')!
    expect(featDialog.textContent).not.toContain('Versatile Thesis (Spell Blending)')
    await act(async () => featDialog.querySelector<HTMLButtonElement>('[aria-label="L16 Class: Versatile Thesis (Staff Nexus)"]')!.click())
    expect(state.character!.feats).toEqual([expect.objectContaining({ name: 'Versatile Thesis', choice: 'Staff Nexus' })])
    await render()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Clear Arcane Thesis"]')!.click())
    await render()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Arcane Thesis feat"]')!.click())
    expect(document.querySelector('[aria-label="Arcane Thesis feat picker"]')!.textContent).not.toContain('Staff Nexus')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

const choiceBase: Character = { id: 'class-choices', systems: ['pf2e'], name: 'Test', level: 17,
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }

it.each<{ name: string; character: Character; choices: [string, number][]; catalog?: ContentEntry[] }>([
  { name: 'Thaumaturge implements and paragon',
    character: { ...choiceBase, className: 'Thaumaturge', thaumaturge: { implements: ['Tome', 'Wand', 'Weapon'], paragon: 'Tome' } },
    choices: [['Clear First Implement', 1], ['Clear Second Implement', 5], ['Clear Third Implement', 15], ['Clear Paragon implement', 17]] },
  { name: 'Thaumaturge adept',
    character: { ...choiceBase, className: 'Thaumaturge', level: 7, thaumaturge: { implements: ['Tome', 'Wand'] } },
    choices: [['Clear First Implement', 1], ['Clear Second Implement', 5], ['Adept implement feat', 7]] },
  { name: 'Barbarian animal', character: { ...choiceBase, className: 'Barbarian', subclass: 'Animal' },
    choices: [['Animal Instinct animal feat', 1]] },
  { name: 'Barbarian resistance', character: { ...choiceBase, className: 'Barbarian', subclass: 'Superstition' },
    choices: [['Superstition Raging Resistance feat', 9]] },
  { name: 'Cleric font', character: { ...choiceBase, className: 'Cleric', deity: 'Test deity' },
    catalog: [{ id: 'deity', name: 'Test deity', kind: 'deity', systems: ['pf2e'], source: 'official',
      level: 0, traits: [], description: '', data: { divine_font: 'Heal, Harm' }, effects: [], updatedAt: 0 }],
    choices: [['Divine Font feat', 1]] },
  { name: 'Witchwarper anchor', character: { ...choiceBase, systems: ['sf2e'], className: 'Witchwarper' },
    choices: [['Anchor feat', 1]] },
  { name: 'Drone gained at level six', character: { ...choiceBase, systems: ['sf2e'], className: 'Mechanic', subclass: 'Mine',
    feats: [{ name: 'Exocortex Experimenter', type: 'Class Feat', level: 6, choice: 'Drone' },
      { name: 'Tactical Drone', type: 'Class Feat', level: 4, slot: 'class:8:0' }] },
    choices: [['Drone chassis feat', 6], ['Commercial drone customization 1 feat', 6], ['Tactical drone customization 1 feat', 8]] },
  { name: 'Turret extra arrays', character: { ...choiceBase, systems: ['sf2e'], className: 'Mechanic', subclass: 'Turret',
    feats: [{ name: 'Expansive Array', type: 'Class Feat', level: 8, slot: 'class:14:0' }] },
    choices: [['Expansive Array 1 feat', 14], ['Expansive Array 2 feat', 14]] },
  { name: 'Runesmith repertoire', character: { ...choiceBase, level: 9, className: 'Runesmith' },
    choices: [['Runic Repertoire 1 feat', 1], ['Runic Repertoire 4 feat', 1],
      ['Runic Repertoire 5 feat', 5], ['Runic Repertoire 8 feat', 9]] },
])('places $name inside acquisition-level feat rows, without runtime duplicates', async ({ character, choices, catalog = [] }) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  state.character = character
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<CharacterBuilder character={character} catalog={catalog} onClose={() => {}} />))
    const section = [...container.querySelectorAll('details')].find(details =>
      details.querySelector(':scope > summary > strong')?.textContent === 'Class')!
    await act(async () => { section.open = true; section.dispatchEvent(new Event('toggle')) })
    const minions = [...container.querySelectorAll('details')].find(details =>
      details.querySelector(':scope > summary > strong')?.textContent === 'Minions')
    if (minions) await act(async () => { minions.open = true; minions.dispatchEvent(new Event('toggle')) })
    for (const [label, level] of choices) {
      const buttons = container.querySelectorAll(`[aria-label="${label}"]`)
      expect(buttons, label).toHaveLength(1)
      const row = buttons[0].closest('.feat-slot-row')!
      expect(row?.parentElement?.matches('ul.feat-slot-list'), label).toBe(true)
      expect(section.contains(row), label).toBe(true)
      let heading = row.previousElementSibling
      while (heading && !heading.classList.contains('feat-level-heading')) heading = heading.previousElementSibling
      expect(heading?.textContent, label).toBe(`Level ${String(level).padStart(2, '0')}`)
    }
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
