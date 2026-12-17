// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import snapshot from '../public/data/aon-pf2e.json?raw'
import { mapAonHits } from './aon'
import { homebrewWeapons } from './supplemental'
import { ArmorList, WeaponDamage, WeaponList } from './GearSection'
import { DamageRoll, MultipleDamageRoll } from './SpellDamage'
import type { Character, ContentEntry } from './types'

it('keeps summaries unchanged when repeatedly clicking damage rolls and their results', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const damage = { label: 'Damage', dice: 5, sides: 10, type: 'sonic' }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<>
      <details><summary>Single <DamageRoll name="Single" damage={damage} toggleResult resultOnButton omitDamageLabel /></summary></details>
      <details open><summary>Multiple <MultipleDamageRoll name="Multiple" damages={[damage]} resultOnButton /></summary></details>
    </>))
    for (const [label, initiallyOpen] of [['Single', false], ['Multiple', true]] as const) {
      const details = [...container.querySelectorAll('details')].find(item => item.textContent?.includes(label))!
      for (let click = 0; click < 4; click++) {
        const button = details.querySelector('button')!
        const target = button.querySelector('span') ?? button
        const event = new MouseEvent('click', { bubbles: true, cancelable: true })
        await act(async () => target.dispatchEvent(event))
        expect(event.defaultPrevented).toBe(true)
        expect(details.open).toBe(initiallyOpen)
      }
      await act(async () => details.querySelector('summary')!.click())
      expect(details.open).toBe(!initiallyOpen)
    }
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('rolls and combines all mixed poison dice in weapon damage', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<WeaponDamage name="Test weapon" value="4d4+12 piercing" extras={[
      { source: 'Poison Weapon', value: '2d4 poison' },
      { source: 'Poison', value: '1d6 poison' },
      { source: 'Precision', value: '1d6 precision' },
    ]} />))
    const roll = container.querySelector<HTMLButtonElement>('[aria-label="Roll Test weapon: Damage"]')!
    expect(roll.textContent).toBe('Damage 4d4+12 Piercing + 2d4+1d6 Poison + 1d6 Precision')
    random.mockClear()
    await act(async () => roll.click())
    expect(roll.textContent).toContain('3 Poison')
    expect(random).toHaveBeenCalledTimes(8)
    await act(async () => roll.click())
    random.mockReturnValue(0.5)
    await act(async () => roll.click())
    expect(roll.textContent).toContain('10 Poison')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('tracks Song of the Bow uses independently and restores them manually', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0.3)
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-2867', 'weapon-434', 'weapon-436']
    .includes(String(hit._id))), 'pf2e')
  const initial: Character = { id: 'song', name: 'Test', systems: ['pf2e'], level: 15,
    abilities: { str: 14, dex: 16, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'bow', name: "Hunter's Anthem", potency: 0, striking: 0, runes: [], stowed: true, quantity: 2 },
      { id: 'other', name: "Hunter's Anthem", potency: 0, striking: 0, runes: [], stowed: true, songOfTheBowSpent: [0] }] }
  let latest = initial
  function Harness() {
    const [c, setCharacter] = useState(initial)
    latest = c
    return <WeaponList c={c} entries={entries} save={patch => setCharacter(current => ({ ...current, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    const tracker = container.querySelector('[aria-label="2 of 3 Song of the Bow uses remaining"]')!
    expect(tracker).not.toBeNull()
    const details = tracker.closest('details')!
    const roll = container.querySelector<HTMLButtonElement>('[aria-label="Roll Song of the Bow: Damage"]')!
    expect(roll.textContent).toBe('5d10 Sonic')
    await act(async () => roll.click())
    expect(roll.textContent?.trim()).toBe('20 Sonic')
    expect(details.open).toBe(false)
    expect(container.querySelector('[aria-label="2 of 3 Song of the Bow uses remaining"]')).not.toBeNull()
    await act(async () => roll.querySelector('span')!.click())
    expect(roll.textContent).toBe('5d10 Sonic')
    await act(async () => roll.click())
    expect(roll.textContent?.trim()).toBe('20 Sonic')
    expect(details.open).toBe(false)
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Spend Song of the Bow use 2"]')!.click())
    expect(details.open).toBe(false)
    expect(latest.weapons?.[0].songOfTheBowSpent).toEqual([1])
    expect(container.querySelector('[aria-label="1 of 3 Song of the Bow uses remaining"]')).not.toBeNull()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Restore Song of the Bow use 2"]')!.click())
    expect(latest.weapons?.[0].songOfTheBowSpent).toEqual([])
    expect(container.querySelector('[aria-label="2 of 3 Song of the Bow uses remaining"]')).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('tracks Bolster Undead daily use without Skeletal Claw critical or temporary-HP controls', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const catalog = mapAonHits(hits.filter(hit => ['Skeletal Claw', 'Tekko-Kagi'].includes(String(hit._source?.name))), 'pf2e')
  const entries = [...catalog, ...homebrewWeapons(catalog)]
  const initial: Character = { id: 'skeletal', name: 'Test', systems: ['pf2e'], level: 9,
    abilities: { str: 14, dex: 16, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'claw', name: 'Skeletal Claw', potency: 0, striking: 0, runes: [] }] }
  let latest = initial
  function Harness() {
    const [c, setCharacter] = useState(initial)
    latest = c
    return <WeaponList c={c} entries={entries} save={patch => setCharacter(current => ({ ...current, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    const name = 'Skeletal Claw Tekko-Kagi'
    expect(container.textContent).toContain(name)
    expect(container.querySelector('[aria-label^="Roll Skeletal Claw critical hit"]')).toBeNull()
    expect(container.querySelector('[aria-label^="Grant Skeletal Claw temporary HP"]')).toBeNull()
    expect(container.querySelector('[aria-label^="Skeletal Claw temporary HP"]')).toBeNull()
    expect(container.textContent).not.toContain('vs. living creatures')
    expect(container.textContent).toContain('Bolster Undead')
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Spend Bolster Undead use 1"]')!.click())
    expect(latest.weapons?.[0].skeletalClawSpent).toEqual([0])
    expect(container.querySelector('[aria-label="0 of 1 Bolster Undead uses remaining"]')).not.toBeNull()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Restore Bolster Undead use 1"]')!.click())
    expect(latest.weapons?.[0].skeletalClawSpent).toEqual([])
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('rolls Cinderclaw critical fire and tracks Ugly Cute Favor activation, damage, and daily use', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => ['Cinderclaw Gauntlet', "Ugly Cute's Gift", 'Spiked Gauntlet']
    .includes(String(hit._source?.name))), 'pf2e')
  const initial: Character = { id: 'gauntlets', name: 'Test', systems: ['pf2e'], level: 18,
    abilities: { str: 14, dex: 16, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: ['Cinderclaw Gauntlet', "Ugly Cute's Gift"].map(name => ({ id: name, name, potency: 0, striking: 0, runes: [] })) }
  let latest = initial
  function Harness() {
    const [c, setCharacter] = useState(initial)
    latest = c
    return <WeaponList c={c} entries={entries} save={patch => setCharacter(current => ({ ...current, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    expect(container.textContent).toContain('Cinderclaw Spiked Gauntlet')
    expect(container.textContent).not.toContain('Cinderclaw Gauntlet Spiked Gauntlet')
    expect(container.textContent).toContain("Ugly Cute's Gift Spiked Gauntlet")
    const fire = container.querySelector<HTMLButtonElement>('[aria-label="Roll Cinderclaw critical hit: Fire"]')!
    expect(fire.textContent).toContain('1d6 Fire')
    await act(async () => fire.click())
    expect(fire.textContent).toContain('4 Fire')
    const active = container.querySelector<HTMLInputElement>('[aria-label="Ugly Cute\'s Favor active"]')!
    expect(active.disabled).toBe(false)
    await act(async () => active.click())
    expect(latest.weapons?.[1]).toMatchObject({ uglyCuteFavorActive: true, uglyCuteFavorSpent: [0] })
    expect(container.querySelector('[aria-label="0 of 1 Ugly Cute\'s Favor uses remaining"]')).not.toBeNull()
    expect(container.textContent).toContain('2 Spirit')
    await act(async () => active.click())
    expect(active.disabled).toBe(true)
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Restore Ugly Cute\'s Favor use 1"]')!.click())
    expect(active.disabled).toBe(false)
    expect(latest.weapons?.[1].uglyCuteFavorSpent).toEqual([])
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('names Shadow Duplicate, persists its daily usage pip, and rolls its own attack and damage', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-1786', 'weapon-413']
    .includes(String(hit._id))), 'pf2e')
  const initial: Character = { id: 'shadow', name: 'Test', systems: ['pf2e'], level: 18,
    abilities: { str: 14, dex: 16, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'kukri', name: "Shadow's Heart", potency: 0, striking: 0, runes: [] }] }
  let latest = initial
  function Harness() {
    const [c, setCharacter] = useState(initial)
    latest = c
    return <><button type="button" onClick={() => setCharacter(current => JSON.parse(JSON.stringify(current)))}>Reload</button>
      <WeaponList c={c} entries={entries} save={patch => setCharacter(current => ({ ...current, ...patch }))} /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    expect(container.textContent).toContain('Shadow Duplicate')
    expect(container.textContent).not.toContain('Activation 1')
    expect(container.querySelector('[aria-label="1 of 1 Shadow Duplicate uses remaining"]')).not.toBeNull()
    const spend = container.querySelector<HTMLButtonElement>('[aria-label="Spend Shadow Duplicate use 1"]')!
    const details = spend.closest('details')!
    await act(async () => spend.click())
    expect(details.open).toBe(false)
    expect(latest.weapons?.[0].shadowDuplicateSpent).toEqual([0])
    await act(async () => [...container.querySelectorAll('button')].find(button => button.textContent === 'Reload')!.click())
    expect(container.querySelector('[aria-label="0 of 1 Shadow Duplicate uses remaining"]')).not.toBeNull()
    const attack = container.querySelector<HTMLButtonElement>('[aria-label="Roll Shadow Duplicate attack"]')!
    expect(attack.textContent).toBe('Melee Attack +28')
    await act(async () => attack.click())
    expect(attack.textContent).toBe('Melee Attack 39')
    const damage = container.querySelector<HTMLButtonElement>('[aria-label="Roll Shadow Duplicate: Damage"]')!
    expect(damage.textContent).toBe('3d6+16 Slashing')
    await act(async () => damage.click())
    expect(damage.textContent).toBe(' 28 Slashing')
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Restore Shadow Duplicate use 1"]')!.click())
    expect(latest.weapons?.[0].shadowDuplicateSpent).toEqual([])
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('upgrades Sanguine Klar with level and adjusts shield damage', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-1859-1616', 'equipment-1859-1617', 'shield-12']
    .includes(String(hit._id))), 'pf2e')
  const initial: Character = { id: 'klar', systems: ['pf2e'], name: 'Test', level: 13,
    abilities: { str: 14, dex: 16, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    shield: { id: 'shield', name: 'Sanguine Klar', hardness: 8, hp: 64, damage: 0, raised: false,
      equipped: true, reinforcingRune: 'Lesser' } }
  let latest = initial
  function Harness() {
    const [c, setCharacter] = useState(initial)
    latest = c
    return <><button type="button" onClick={() => setCharacter(current => ({ ...current, level: 14 }))}>Level up</button>
      <button type="button" onClick={() => setCharacter(current => ({ ...current,
        shield: current.shield && { ...current.shield, damage: 120 } }))}>Break shield</button>
      <ArmorList c={c} entries={entries} save={patch => setCharacter(current => ({ ...current, ...patch }))} part="shield" /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    expect(container.querySelector('[aria-label="Sanguine Klar grade"]')).toBeNull()
    await act(async () => [...container.querySelectorAll('button')].find(button => button.textContent === 'Level up')!.click())
    expect(container.textContent).toContain('Sanguine Klar (Greater)')
    expect(container.textContent).toContain('within 30 feet')
    expect(latest.shield).toMatchObject({ name: 'Sanguine Klar', damage: 0, reinforcingRune: 'Lesser' })
    expect(container.querySelector('[aria-label="Sanguine Klar bleed damage"]')).toBeNull()
    const decrease = container.querySelector<HTMLButtonElement>('[aria-label="Decrease Sanguine Klar (Greater) HP"]')!
    const increase = container.querySelector<HTMLButtonElement>('[aria-label="Increase Sanguine Klar (Greater) HP"]')!
    expect(container.textContent).toContain('Hit Points 120 / 120')
    expect(increase.disabled).toBe(true)
    await act(async () => decrease.click())
    expect(latest.shield).toMatchObject({ name: 'Sanguine Klar (Greater)', damage: 1, reinforcingRune: 'Lesser' })
    expect(container.textContent).toContain('Hit Points 119 / 120')
    await act(async () => increase.click())
    expect(latest.shield?.damage).toBe(0)
    expect(increase.disabled).toBe(true)
    await act(async () => [...container.querySelectorAll('button')].find(button => button.textContent === 'Break shield')!.click())
    expect(container.textContent).toContain('Hit Points 0 / 120')
    expect(decrease.disabled).toBe(true)
    await act(async () => increase.click())
    expect(latest.shield?.damage).toBe(119)
    expect(container.textContent).toContain('Hit Points 1 / 120')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('keeps rune pickers and selections synchronized between equipment and offense', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const sword: ContentEntry = { id: 'sword', systems: ['pf2e'], kind: 'weapon', source: 'official', name: 'Longsword',
    level: 0, traits: [], description: '', data: { weapon_category: 'Martial', weapon_type: 'Melee', damage: '1d8 slashing', hands: 1 }, effects: [], updatedAt: 0 }
  const deity: ContentEntry = { ...sword, id: 'deity', kind: 'deity', name: 'Iomedae', data: { favored_weapon: 'longsword' } }
  const frost: ContentEntry = { ...sword, id: 'frost', kind: 'item', name: 'Frost', level: 8, data: { item_subcategory: 'Weapon Property Runes' } }
  const entries = [sword, deity, frost]
  const initial: Character = { id: 'c', systems: ['pf2e'], name: 'Test', level: 10, className: 'Champion', deity: 'Iomedae',
    blessing: 'Blessed Armament', abilities: { str: 14, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'sword', name: 'Longsword', potency: 3, striking: 1, runes: [] }] }
  function Harness() {
    const [c, setCharacter] = useState(initial)
    const save = (patch: Partial<Character>) => setCharacter(current => ({ ...current, ...patch }))
    return <><section aria-label="Equipment"><WeaponList c={c} entries={entries} save={save} /></section>
      <section aria-label="Offense"><WeaponList c={c} entries={entries} save={save} displayOnly /></section></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    const equipment = container.querySelector('[aria-label="Equipment"]')!
    const offense = container.querySelector('[aria-label="Offense"]')!
    for (const section of [equipment, offense]) {
      expect(section.querySelector<HTMLButtonElement>('button[aria-label="Add property rune"]')?.textContent).toBe('+')
      expect(section.querySelector<HTMLButtonElement>('button[aria-label="Add blessed armament rune"]')?.textContent).toBe('+')
    }
    await act(async () => equipment.querySelector<HTMLButtonElement>('button[aria-label="Add property rune"]')!.click())
    await act(async () => document.querySelector<HTMLButtonElement>('button[aria-label^="Add property rune: Frost"]')!.click())
    expect(offense.querySelector('[aria-label="Remove Frost rune"]')).not.toBeNull()
    await act(async () => offense.querySelector<HTMLButtonElement>('button[aria-label="Add blessed armament rune"]')!.click())
    await act(async () => document.querySelector<HTMLButtonElement>('button[aria-label="Add blessed armament rune: Ghost Touch"]')!.click())
    expect(equipment.querySelector('[aria-label="Remove Ghost Touch rune"]')).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('tracks each Stoneraiser Javelin activation separately and rolls its damage', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-648', 'weapon-429'].includes(String(hit._id))), 'pf2e')
  const initial: Character = { id: 'c', systems: ['pf2e'], name: 'Test', level: 11,
    abilities: { str: 14, dex: 16, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: ['first', 'second'].map(id => ({ id, name: 'Stoneraiser Javelin', potency: 0, striking: 0, runes: [], stowed: true,
      ...(id === 'first' ? { material: 'Cold Iron', handsHeld: 1 as const, runes: ['Returning', 'Grievous', 'Impossible'] } : {}) })) }
  let latest = initial
  function Harness() {
    const [c, setCharacter] = useState(initial)
    latest = c
    return <WeaponList c={c} entries={entries} save={patch => setCharacter(current => ({ ...current, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    const uses = container.querySelectorAll<HTMLButtonElement>('[aria-label^="Spend Stoneraiser Javelin use"]')
    expect(uses).toHaveLength(2)
    expect(container.querySelectorAll('details.gear-card[aria-label="Stoneraiser Javelin"]')).toHaveLength(1)
    expect(container.querySelector('[aria-label="2 of 2 Stoneraiser Javelin available"]')).not.toBeNull()
    const heading = uses[0].closest('.named-weapon-activation-heading')!
    const details = uses[0].closest('details')!
    expect(heading.textContent).toContain('Raise Stalagmites')
    expect(heading.querySelector('[aria-label="Single Action"]')).not.toBeNull()
    expect(details.open).toBe(false)
    await act(async () => uses[0].click())
    expect(details.open).toBe(false)
    expect(container.querySelectorAll('[aria-label="Restore Stoneraiser Javelin use 1"]')).toHaveLength(1)
    expect(container.querySelectorAll('[aria-label="Spend Stoneraiser Javelin use 2"]')).toHaveLength(1)
    expect(latest.weapons?.find(weapon => weapon.id === 'first')?.stoneraiserSpent).toEqual([0])
    expect(container.querySelector('[aria-label="Restore Stoneraiser Javelin 1"]')).not.toBeNull()
    expect(latest.weapons?.find(weapon => weapon.id === 'second')?.stoneraiserSpent).toBeUndefined()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Spend Stoneraiser Javelin 2"]')!.click())
    expect(latest.weapons?.find(weapon => weapon.id === 'second')?.thrownSpent).toEqual([0])
    expect(container.querySelector('[aria-label="0 of 2 Stoneraiser Javelin available"]')).not.toBeNull()
    expect(container.querySelector('[aria-label="Restore Stoneraiser Javelin use 2"]')).not.toBeNull()
    const roll = container.querySelector<HTMLButtonElement>('[aria-label="Roll Stoneraiser Javelin stalagmites: Damage"]')!
    expect(roll.textContent).toBe('4d4 Piercing')
    await act(async () => roll.click())
    expect(roll.textContent).toBe(' 12 Piercing')
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Restore Stoneraiser Javelin use 1"]')!.click())
    expect(container.querySelector('[aria-label="Spend Stoneraiser Javelin 1"]')).not.toBeNull()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Restore Stoneraiser Javelin 2"]')!.click())
    expect(container.querySelectorAll('[aria-label^="Spend Stoneraiser Javelin use"]')).toHaveLength(2)
    expect(container.querySelector('[aria-label="Add one Stoneraiser Javelin to stack"]')).toBeNull()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Remove Stoneraiser Javelin"]')!.click())
    expect(latest.weapons?.filter(weapon => weapon.name === 'Stoneraiser Javelin').map(weapon => weapon.id)).toEqual(['first'])
    expect(container.querySelector('[aria-label="1 of 1 uses remaining"]')).not.toBeNull()
    await act(async () => [...container.querySelectorAll('button')].find(button => button.textContent === 'Add Weapon')!.click())
    await act(async () => [...container.querySelectorAll('button')].find(button => button.textContent === 'Specific')!.click())
    const result = [...container.querySelectorAll('li')].find(item => item.textContent?.includes('Stoneraiser Javelin'))!
    await act(async () => [...result.querySelectorAll('button')].find(button => button.textContent === 'Add')!.click())
    expect(container.querySelectorAll('details.gear-card[aria-label="Stoneraiser Javelin"]')).toHaveLength(1)
    expect(container.querySelector('[aria-label="2 of 2 Stoneraiser Javelin available"]')).not.toBeNull()
    expect(latest.weapons?.filter(weapon => weapon.name === 'Stoneraiser Javelin')).toHaveLength(2)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('rolls Bloody Fang Sweeping Slash and tracks each daily use', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-3486', 'weapon-358'].includes(String(hit._id))), 'pf2e')
  const initial: Character = { id: 'c', systems: ['pf2e'], name: 'Test', level: 15,
    abilities: { str: 14, dex: 16, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'fang', name: 'Bloody Fang', potency: 0, striking: 0, runes: [], stowed: true, quantity: 2 }] }
  let latest = initial
  function Harness() {
    const [c, setCharacter] = useState(initial)
    latest = c
    return <WeaponList c={c} entries={entries} save={patch => setCharacter(current => ({ ...current, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    const tracker = container.querySelector('[aria-label="2 of 2 Sweeping Slash uses remaining"]')!
    expect(tracker).not.toBeNull()
    const details = tracker.closest('details')!
    expect(details.textContent).toContain('DC 34 basic Reflex')
    expect(details.textContent).toContain('failed save')
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Spend Sweeping Slash use 2"]')!.click())
    expect(details.open).toBe(false)
    expect(latest.weapons?.[0].sweepingSlashSpent).toEqual([1])
    expect(container.querySelector('[aria-label="1 of 2 Sweeping Slash uses remaining"]')).not.toBeNull()
    const roll = container.querySelector<HTMLButtonElement>('[aria-label="Roll Sweeping Slash: Damage"]')!
    expect(roll.textContent).toBe('15d6 Slashing + 1d6 Persistent Bleed')
    expect(roll.title).toContain('Persistent bleed on a failed save')
    await act(async () => roll.click())
    expect(roll.textContent).toBe(' 60 Slashing + 4 Persistent Bleed')
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Restore Sweeping Slash use 2"]')!.click())
    expect(latest.weapons?.[0].sweepingSlashSpent).toEqual([])
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Spend Sweeping Slash use 2"]')!.click())
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Remove Bloody Fang Dagger"]')!.click())
    expect(latest.weapons?.[0].sweepingSlashSpent).toEqual([])
    expect(container.querySelector('[aria-label="1 of 1 Sweeping Slash uses remaining"]')).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('keeps separately saved Bloody Fangs grouped after one use is spent', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-3486', 'weapon-358'].includes(String(hit._id))), 'pf2e')
  const c: Character = { id: 'c', systems: ['pf2e'], name: 'Test', level: 15,
    abilities: { str: 14, dex: 16, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [
      { id: 'fang-1', name: 'Bloody Fang', potency: 0, striking: 0, runes: [], stowed: true },
      { id: 'fang-2', name: 'Bloody Fang', potency: 0, striking: 0, runes: [], stowed: true, sweepingSlashSpent: [0] },
    ] }
  const markup = renderToStaticMarkup(<WeaponList c={c} entries={entries} save={() => {}} />)
  expect(markup).toContain('1 of 2 Sweeping Slash uses remaining')
})

it('rolls Clear Cutter activations and the sovereign sword Electric Arc', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-3598', 'weapon-382', 'equipment-775', 'weapon-379']
    .includes(String(hit._id))), 'pf2e')
  const initial: Character = { id: 'c', systems: ['pf2e'], name: 'Test', level: 15,
    abilities: { str: 14, dex: 16, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'axe', name: "Clear Cutter's Hatchet", potency: 0, striking: 0, runes: [], stowed: true, quantity: 2 },
      { id: 'sword', name: 'Blade of the Black Sovereign', potency: 0, striking: 0, runes: [], stowed: true }] }
  let latest = initial
  function Harness() {
    const [c, setCharacter] = useState(initial)
    latest = c
    return <WeaponList c={c} entries={entries} save={patch => setCharacter(current => ({ ...current, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    expect(container.textContent).toContain('Greatsword of the Black Sovereign')
    expect(container.textContent).not.toContain('Activation 1')
    const tracker = container.querySelector('[aria-label="2 of 2 Mow Down uses remaining"]')
    expect(tracker).not.toBeNull()
    const details = tracker!.closest('details')!
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Spend Mow Down use 2"]')!.click())
    expect(details.open).toBe(false)
    expect(latest.weapons?.find(weapon => weapon.id === 'axe')?.mowDownSpent).toEqual([1])
    expect(container.querySelector('[aria-label="1 of 2 Mow Down uses remaining"]')).not.toBeNull()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Restore Mow Down use 2"]')!.click())
    expect(container.querySelector('[aria-label="2 of 2 Mow Down uses remaining"]')).not.toBeNull()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Spend Mow Down use 2"]')!.click())
    for (const [name, formula, result] of [
      ['Mow Down', '5d6 Slashing', ' 20 Slashing'],
      ['Slash and Burn', '1d10 Persistent Fire', ' 6 Persistent Fire'],
      ['Electric Arc', '9d4 Electricity', ' 27 Electricity'],
    ]) {
      const roll = container.querySelector<HTMLButtonElement>(`[aria-label="Roll ${name}: Damage"]`)!
      expect(roll.textContent).toBe(formula)
      await act(async () => roll.click())
      expect(roll.textContent).toBe(result)
    }
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Remove Clear Cutter\'s Hatchet"]')!.click())
    expect(latest.weapons?.find(weapon => weapon.id === 'axe')?.mowDownSpent).toEqual([])
    expect(container.querySelector('[aria-label="1 of 1 Mow Down uses remaining"]')).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('preserves legacy spent uses and separates differently enhanced javelins', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-648', 'weapon-429'].includes(String(hit._id))), 'pf2e')
  const javelin = { name: 'Stoneraiser Javelin', potency: 0, striking: 0, runes: [], stowed: true }
  const c: Character = { id: 'c', systems: ['pf2e'], name: 'Test', level: 11,
    abilities: { str: 14, dex: 16, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ ...javelin, id: 'first', quantity: 2, stoneraiserUsed: true },
      { ...javelin, id: 'second' }, { ...javelin, id: 'different', runes: ['Flaming'] }] }
  const markup = renderToStaticMarkup(<WeaponList c={c} entries={entries} save={() => {}} />)
  expect(markup.match(/aria-label="Stoneraiser Javelin"/g)).toHaveLength(2)
  expect(markup).toContain('aria-label="2 of 3 uses remaining"')
  expect(markup).toContain('aria-label="Restore Stoneraiser Javelin use 1"')
  expect(markup).toContain('aria-label="1 of 1 uses remaining"')
})
