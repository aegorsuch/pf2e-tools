// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { companionStrikeDamage, MinionsContent } from './MinionsSection'
import type { Character, ContentEntry } from './types'

it.each([
  ['Restorative Familiar', 'Healing', '9d8 HP', 'Healing: 9 HP'],
  ['Medic', 'Healing', '7d8 HP', 'Healing: 7 HP'],
  ['Shed Spirit', 'Damage', '16d6 Spirit', '16 Spirit'],
])('shows %s formula and rolled result inside its spell-style button', async (name, label, formula, result) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  const entry: ContentEntry = {
    id: 'restorative', name: 'Restorative Familiar', kind: 'familiar', systems: ['pf2e'], source: 'official',
    level: 0, traits: [], description: 'Your familiar heals you.', data: { ability_type: 'Master' }, effects: [], updatedAt: 0,
  }
  const c: Character = {
    id: 'witch', name: 'Witch', systems: ['pf2e'], className: 'Witch', level: 18,
    abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
    feats: [{ name: 'Divine Emissary', type: 'Class Feat', level: 6, choice: 'Medic' },
      { name: 'Spirit Familiar (Witch)', type: 'Class Feat', level: 8 }],
    familiar: { abilities: [entry.name] }, equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<MinionsContent c={c} entries={[entry]} save={() => {}} />))
    const button = container.querySelector<HTMLButtonElement>(`button[aria-label="Roll ${name}: ${label}"]`)!
    expect(button).not.toBeNull()
    expect(button.textContent).toContain(formula)
    await act(async () => button.click())
    expect(button.textContent).toContain(result)
    expect(button.getAttribute('aria-label')).toBe(`Hide ${name}: ${label} result`)
    expect(button.querySelector('[aria-live="polite"]')).not.toBeNull()
    expect(container.querySelector(`output[aria-label="${name}: ${label} result"]`)).toBeNull()
    await act(async () => button.click())
    expect(button.textContent).toContain(formula)
    expect(button.getAttribute('aria-label')).toBe(`Roll ${name}: ${label}`)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    random.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('keeps ordinary and dice-based companion damage components intact', () => {
  expect(companionStrikeDamage('1d8+3 Piercing')).toMatchObject({ type: 'Piercing', dice: 1, sides: 8, bonus: 3 })
  expect(companionStrikeDamage('1d8+3 Piercing plus 1d4 Fire')).toMatchObject({
    type: 'Piercing', additional: { dice: 1, sides: 4, type: 'Fire' },
  })
})

it.each([
  [false, '1d6+2 Piercing + 2 Poison', '3 Piercing + 2 Poison'],
  [true, '2d6+3 Piercing + 3 Poison', '5 Piercing + 3 Poison'],
])('rolls Wyvern stinger poison separately (mature: %s)', async (mature, formula, result) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  const wyvern: ContentEntry = {
    id: 'wyvern', name: 'Wyvern', kind: 'companion', systems: ['pf2e'], source: 'official',
    level: 1, traits: ['Animal'], description: '', effects: [], updatedAt: 0,
    data: { size: 'Large', hp: 8, strength: 2, dexterity: 2, constitution: 2,
      companion_attacks: 'stinger|1d6 piercing plus poison|;jaws|1d8 piercing|' },
  }
  const c: Character = {
    id: 'wyvern-rider', name: 'Rider', systems: ['pf2e'], className: 'Ranger', level: 8,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: mature ? [{ name: 'Mature Animal Companion', type: 'Class Feat', level: 4 }] : [],
    companions: [{ id: 'wyvern', type: 'Wyvern', name: '' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<MinionsContent c={c} entries={[wyvern]} save={() => {}} />))
    const button = container.querySelector<HTMLButtonElement>('button[aria-label="Roll Wyvern stinger: Damage"]')!
    expect(button.textContent).toContain(formula)
    expect(companionStrikeDamage(formula)).toMatchObject({
      type: 'Piercing', additional: { dice: 0, sides: 0, bonus: mature ? 3 : 2, type: 'Poison' },
    })
    await act(async () => button.click())
    expect(button.textContent).toContain(result)
    await act(async () => button.click())
    expect(button.textContent).toContain(formula)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    random.mockRestore()
    vi.unstubAllGlobals()
  }
})
