// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { MinionsContent } from './MinionsSection'
import type { Character, ContentEntry } from './types'

it('rolls companion strikes and toggles Ferocity temporary HP independently', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  const cat: ContentEntry = { id: 'cat', systems: ['pf2e'], kind: 'companion', source: 'official',
    name: 'Cat', level: 1, traits: ['Animal'], description: '', effects: [], updatedAt: 0,
    data: { size: 'Small', hp: 6, strength: 3, companion_attacks: 'Claw|1d6 slashing|agile' } }
  const initial: Character = { id: 'c', systems: ['pf2e'], name: 'Test', level: 13, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Ferocious Beasts', type: 'Ancestry Feat', level: 13 },
      { name: 'Undying Ferocity', type: 'Ancestry Feat', level: 9 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    companions: [{ id: 'first', type: 'Cat', name: 'First' }, { id: 'second', type: 'Cat', name: 'Second' }] }
  function Harness() {
    const [c, setCharacter] = useState(initial)
    return <MinionsContent c={c} entries={[cat]} save={patch => setCharacter(current => ({ ...current, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    const attack = container.querySelector<HTMLButtonElement>('[aria-label="Roll First Claw attack"]')!
    const damage = container.querySelector<HTMLButtonElement>('[aria-label="Roll First Claw: Damage"]')!
    expect(attack.textContent).toBe('Melee Attack +18/+14/+10')
    expect(damage.textContent).toBe('Melee Damage 1d6+3 slashing')
    await act(async () => { attack.click(); damage.click() })
    expect(attack.textContent).toContain('29/25/21')
    expect(damage.textContent).toContain('7 slashing')
    await act(async () => { attack.click(); damage.click() })
    expect(attack.textContent).toBe('Melee Attack +18/+14/+10')
    expect(damage.textContent).toBe('Melee Damage 1d6+3 slashing')

    const first = container.querySelector<HTMLInputElement>('[aria-label="Orc Ferocity on First active"]')!
    const second = container.querySelector<HTMLInputElement>('[aria-label="Orc Ferocity on Second active"]')!
    expect(container.textContent).not.toContain('Temporary Hit Points')
    await act(async () => first.click())
    expect(first.checked).toBe(true)
    expect(second.checked).toBe(false)
    expect(container.textContent).toContain('Temporary Hit Points13')
    await act(async () => first.click())
    expect(container.textContent).not.toContain('Temporary Hit Points')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('shows ranged companion strikes without redundant trait text while preserving agile and finesse', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const bird: ContentEntry = { id: 'bird', systems: ['pf2e'], kind: 'companion', source: 'official',
    name: 'Bird', level: 1, traits: ['Animal'], description: '', effects: [], updatedAt: 0,
    data: { size: 'Small', hp: 6, strength: 1, dexterity: 4, speed_raw: '25 feet, fly 40 feet',
      companion_attacks: 'jaws|1d6 piercing|finesse;talon|1d4 slashing|agile, finesse' } }
  const c: Character = { id: 'bird-handler', systems: ['pf2e'], name: 'Test', level: 13, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Billowing Wings', type: 'Archetype Feat', level: 12 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    companions: [{ id: 'bird', type: 'Bird', name: 'Bird' }] }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<MinionsContent c={c} entries={[bird]} save={() => {}} />))
    const strike = (name: string) => container.querySelector(`[aria-label="Roll Bird ${name} attack"]`)!.closest('.companion-action')!
    expect(strike('gust').textContent).toContain('Ranged (30) Attack')
    expect(strike('gust').textContent).toContain('Ranged (30) Damage')
    expect(strike('gust').textContent).not.toMatch(/air|propulsive|range 30 feet/i)
    expect(strike('beak').querySelector('.gear-trait')?.textContent).toBe('Finesse')
    expect(strike('talons').textContent).toContain('Talons')
    expect([...strike('talons').querySelectorAll('.gear-trait')].map(trait => trait.textContent)).toEqual(['Agile', 'Finesse'])
    expect(strike('talons').querySelector('button')?.textContent).toMatch(/\+19\/\+15\/\+11/)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('hides Running Kick only for companions with Flyby Attack and tracks Primal Howl separately', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const bird: ContentEntry = { id: 'bird-flyby', systems: ['pf2e'], kind: 'companion', source: 'official',
    name: 'Bird', level: 1, traits: ['Animal'], description: '', effects: [], updatedAt: 0,
    data: { size: 'Small', hp: 6, companion_attacks: 'talon|1d4 slashing|agile',
      companion_maneuver: 'Flyby Attack', companion_maneuver_actions: 'Two Actions' } }
  const horse: ContentEntry = { ...bird, id: 'horse-running', name: 'Horse',
    data: { size: 'Medium', hp: 8, companion_attacks: 'hoof|1d6 bludgeoning|agile' } }
  const initial: Character = { id: 'minions', systems: ['pf2e'], name: 'Test', level: 12, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Running Kick', type: 'Archetype Feat', level: 8 },
      { name: 'Primal Howl', type: 'Class Feat', level: 10 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    companions: [{ id: 'bird', type: 'Bird', name: 'Sky' }, { id: 'horse', type: 'Horse', name: 'Hooves' }] }
  let latest = initial
  function Harness() {
    const [c, setCharacter] = useState(initial)
    return <MinionsContent c={c} entries={[bird, horse]} save={patch => setCharacter(current => {
      latest = { ...current, ...patch }
      return latest
    })} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    const birdCard = container.querySelector('[data-minion-name*="Bird"]')!
    const horseCard = container.querySelector('[data-minion-name*="Horse"]')!
    expect(birdCard.textContent).toContain('Flyby Attack')
    expect(birdCard.textContent).not.toContain('Running Kick')
    expect(horseCard.textContent).toContain('Running Kick')
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Spend Primal Howl use for Sky"]')!.click())
    expect(latest.companions?.[0].primalHowlUsed).toBe(true)
    expect(latest.companions?.[1].primalHowlUsed).toBeUndefined()
    expect(birdCard.querySelector('[aria-label="0 of 1 Primal Howl uses remaining"]')).not.toBeNull()
    expect(horseCard.querySelector('[aria-label="1 of 1 Primal Howl uses remaining"]')).not.toBeNull()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Restore Primal Howl use for Sky"]')!.click())
    expect(latest.companions?.[0].primalHowlUsed).toBe(false)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('shows Primal Howl spell DC and cone before and after rolling damage', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const cat: ContentEntry = { id: 'cat-howl', systems: ['pf2e'], kind: 'companion', source: 'official',
    name: 'Cat', level: 1, traits: ['Animal'], description: '', effects: [], updatedAt: 0,
    data: { size: 'Small', hp: 6 } }
  const mastery: ContentEntry = { ...cat, id: 'ranger-mastery', kind: 'classFeature', name: 'Master Warden', level: 17,
    data: { class: 'Ranger' }, description: 'Your proficiency rank in spell DCs increases to master.' }
  const c: Character = { id: 'howl', systems: ['pf2e'], name: 'Test', level: 20, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 20, cha: 10 },
    feats: [{ name: 'Primal Howl', type: 'Class Feat', level: 8 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    companions: [{ id: 'cat', type: 'Cat', name: '' }] }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<MinionsContent c={c} entries={[cat, mastery]} save={() => {}} />))
    const roll = container.querySelector<HTMLButtonElement>('[aria-label="Roll Primal Howl: Damage"]')!
    expect(roll.textContent).toContain('DC Fortitude 41 30-Foot Cone; 10d6 Sonic')
    await act(async () => roll.click())
    expect(roll.textContent).toContain('DC Fortitude 41 30-Foot Cone; 10 Sonic')
    await act(async () => roll.click())
    expect(roll.textContent).toContain('DC Fortitude 41 30-Foot Cone; 10d6 Sonic')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('rolls and hides companion skill checks using the displayed modifier', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  const cat: ContentEntry = { id: 'skill-cat', systems: ['pf2e'], kind: 'companion', source: 'official',
    name: 'Cat', level: 1, traits: ['Animal'], description: '', effects: [], updatedAt: 0,
    data: { size: 'Small', hp: 6, strength: 3, skill: 'Athletics, Stealth' } }
  const c: Character = { id: 'skills', systems: ['pf2e'], name: 'Test', level: 8, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    companions: [{ id: 'cat', type: 'Cat', name: 'Buddy' }] }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<MinionsContent c={c} entries={[cat]} save={() => {}} />))
    const roll = container.querySelector<HTMLButtonElement>('[aria-label="Roll Buddy Athletics check"]')!
    expect(roll.textContent).toBe('Athletics +13')
    await act(async () => roll.click())
    expect(roll.textContent).toBe('Athletics 24')
    expect(roll.getAttribute('aria-label')).toBe('Hide Buddy Athletics check result')
    await act(async () => roll.click())
    expect(roll.textContent).toBe('Athletics +13')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})
