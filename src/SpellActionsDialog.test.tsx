// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, onTestFinished, vi } from 'vitest'
import { SpellActions, SpellDamageRolls } from './SpellDamage'
import { AnimalFeatureOptions, SpellsSection, SpiritOfTheBeastOptions, TailwindActions } from './SpellsSection'
import { StatusesContent, StatusesSummary } from './StatusesSection'
import { SensesAndSpeedSummary, SkillsSection } from './SkillsSection'
import { MinionsSection } from './MinionsSection'
import { Augmentations, EnergyMutagenActions, WeaponList } from './GearSection'
import { activeAnimalFeatures, armorClass, focusSpells, knownSpellNames, movementSpeeds, ownedWeapons, resistances, savingThrowBreakdown, speed, spellDifficultyClass, weaponAttack } from './builder'
import { OVERSIZED_THROW } from './supplemental'
import { companionStats } from './companions'
import type { Character, ContentEntry } from './types'
import { getSettings, updateSettings } from './settings'
import { mapAonHit } from './aon'
import { FeatSlots, WhirlingThrowRoll } from './FeatSlots'
import snapshot from '../public/data/aon-pf2e.json?raw'
import sfSnapshot from '../public/data/aon-sf2e.json?raw'
import { withSpellVariants } from './spellVariants'

it.each([
  ['Blood Infusion', 'Failure damage', '10d6 Persistent Bleed', '10 Persistent Bleed'],
  ['Blossoming Gore', 'Persistent bleed', '20 Persistent Bleed', '20 Persistent Bleed'],
  ['Song of the Soul', 'Healing', '10d8 HP', '10 HP'],
])('shows concise damage or healing on %s rollers', async (name, label, formula, result) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const entry: ContentEntry = { id: name, name, systems: ['pf2e'], kind: 'spell', source: 'official', level: 1,
    traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    for (const action of [true, false]) {
      await act(async () => root.render(action ? <SpellActions name={name} rank={10} entry={entry} />
        : <SpellDamageRolls name={name} rank={10} />))
      const button = container.querySelector<HTMLButtonElement>(`[aria-label="Roll ${name}: ${label}"]`)!
      expect(button.textContent).toBe(formula)
      await act(async () => button.click())
      expect(button.textContent?.trim()).toBe(result)
      await act(async () => button.click())
      expect(button.textContent).toBe(formula)
    }
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('shows Despoiler Maw dice and acid result on its roller', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.34)
  const c: Character = { id: 'maw', name: 'Test', systems: ['sf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    augmentations: [{ id: 'maw', entryId: 'maw', name: 'Despoiler Maw', slot: 'standard' }] }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Augmentations c={c} entries={[]} save={() => {}} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Spew Acid: Damage"]')!
    expect(button.textContent).toBe('14d6 Acid')
    random.mockReturnValueOnce(0.5).mockReturnValueOnce(0.5)
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('44 Acid')
    await act(async () => button.click())
    expect(button.textContent).toBe('14d6 Acid')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('keeps Energy Mutagen damage rollable after its benefits end', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let current: Character = { id: 'energy-roll', name: 'Test', systems: ['pf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    activeMutagen: 'Energy Mutagen (Acid)', equipment: [{ name: 'Energy Mutagen (Acid) (Major)', qty: 1 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  let revision = 0
  const render = () => root.render(<EnergyMutagenActions key={revision} c={current} entries={[]} name="Energy Mutagen (Acid)"
    save={patch => { current = { ...current, ...patch }; render() }} />)
  try {
    await act(async () => render())
    const button = container.querySelector('button')!
    expect(button.textContent).toBe('12d6 Acid')
    await act(async () => button.click())
    expect(current.energyMutagenBenefitsEnded).toBe(true)
    expect(button.textContent).not.toBe('12d6 Acid')
    await act(async () => button.click())
    expect(button.textContent).toBe('12d6 Acid')
    expect(button.disabled).toBe(false)
    await act(async () => button.click())
    expect(button.textContent).not.toBe('12d6 Acid')
    revision++
    await act(async () => render())
    expect(container.querySelector('button')!.disabled).toBe(false)
    await act(async () => container.querySelector('button')!.click())
    expect(container.querySelector('button')!.textContent).not.toBe('12d6 Acid')
  } finally { await act(async () => root.unmount()); vi.unstubAllGlobals() }
})

it('toggles Heroic Presence Zealous Conviction from the spell row at its granted rank', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const previous = getSettings().innateAutoHeighten
  updateSettings({ innateAutoHeighten: true })
  let current: Character = { id: 'heroic-presence', name: 'Test', systems: ['pf2e'], level: 17,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Heroic Presence', type: 'Class Feat', level: 17 }], equipment: [], lores: [],
    languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const spell: ContentEntry = { id: 'zealous-conviction', name: 'Zealous Conviction', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 6, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  const render = () => root.render(<SpellsSection c={current} entries={[spell]} save={patch => {
    current = { ...current, ...patch }
    render()
  }} />)
  try {
    await act(async () => render())
    const checkbox = container.querySelector<HTMLInputElement>('[aria-label="Zealous Conviction active (spell)"]')!
    expect(checkbox.checked).toBe(false)
    await act(async () => checkbox.click())
    expect(current.zealousConvictionRank).toBe(9)
    expect(checkbox.checked).toBe(true)
    await act(async () => checkbox.click())
    expect(current.zealousConvictionRank).toBeUndefined()
    expect(checkbox.checked).toBe(false)
  } finally {
    await act(async () => root.unmount())
    updateSettings({ innateAutoHeighten: previous })
    vi.unstubAllGlobals()
  }
})

it('shows spell damage on the roll button and restores its formula when dismissed', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    const entry: ContentEntry = { id: 'animal-allies', name: 'Animal Allies', systems: ['pf2e'], kind: 'spell',
      source: 'official', level: 1, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
    await act(async () => root.render(<SpellActions name="Animal Allies" rank={1} entry={entry} />))
    const button = container.querySelector<HTMLButtonElement>('button[aria-label="Roll Animal Allies: Damage"]')!
    expect(button.textContent).toContain('3d4 Piercing')
    expect(button.textContent).not.toContain('Damage')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('3 Piercing')
    expect(button.getAttribute('aria-label')).toContain('Hide')
    expect(container.querySelector('output')).toBeNull()
    await act(async () => button.click())
    expect(button.textContent).toContain('3d4')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('rolls heightened Personal Blizzard cold damage inline using its official action', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const entry = mapAonHit(hits.find(hit => hit._id === 'spell-1883')!, 'pf2e')!
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellActions name={entry.name} rank={5} entry={entry} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Personal Blizzard: Damage"]')!
    expect(button.textContent).toContain('1d6+2 Cold')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('3 Cold')
    await act(async () => button.click())
    expect(button.textContent).toContain('1d6+2 Cold')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('requires Dragon Turret tradition and resets its result when damage type changes', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellActions name="Dragon Turret" rank={10} />))
    const select = container.querySelector<HTMLSelectElement>('[aria-label="Dragon Turret casting tradition"]')!
    const roll = () => container.querySelector<HTMLButtonElement>('[aria-label="Roll Dragon Turret: Damage"]')!
    expect(roll().disabled).toBe(true)
    for (const [tradition, type] of [['arcane', 'Force'], ['divine', 'Spirit'], ['occult', 'Mental'], ['primal', 'Fire']]) {
      await act(async () => {
        select.value = tradition
        select.dispatchEvent(new Event('change', { bubbles: true }))
      })
      const button = roll()
      expect(button.disabled).toBe(false)
      expect(button.textContent).toContain(`13d8 ${type}`)
      await act(async () => button.click())
      expect(button.textContent?.trim()).toBe(`13 ${type}`)
    }
    await act(async () => root.render(<SpellActions name="Dragon Turret" rank={10} tradition="Divine" />))
    expect(container.querySelector('select')).toBeNull()
    expect(roll().textContent).toContain('13d8 Spirit')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('rolls Ignition melee and ranged separately', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const entry: ContentEntry = { id: 'ignition', name: 'Ignition', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Cantrip'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellActions name="Ignition" rank={3} entry={entry} />))
    const melee = container.querySelector<HTMLButtonElement>('[aria-label="Roll Ignition: Melee"]')!
    const ranged = container.querySelector<HTMLButtonElement>('[aria-label="Roll Ignition: Ranged"]')!
    expect(melee.textContent).toBe('Melee: 4d6 Fire')
    expect(ranged.textContent).toBe('Ranged: 4d4 Fire')
    await act(async () => melee.click())
    expect(melee.textContent?.trim()).toBe('Melee 4 Fire')
    expect(ranged.textContent).toBe('Ranged: 4d4 Fire')
    await act(async () => ranged.click())
    expect(ranged.textContent?.trim()).toBe('Ranged 4 Fire')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('keeps Poison Weapon activation in the status body without tracking doses', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const initial: Character = { id: 'poison', name: 'Test', systems: ['pf2e'], level: 4,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Poison Weapon', type: 'Class Feat', level: 4 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  let current = initial
  function Statuses() {
    const [c, setC] = useState(initial)
    current = c
    const save = (patch: Partial<Character>) => setC(previous => ({ ...previous, ...patch }))
    return <details open><StatusesSummary c={c} entries={[]} save={save} /><StatusesContent c={c} entries={[]} save={save} /></details>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Statuses />))
    const status = container.querySelector<HTMLInputElement>('[aria-label="Poison Weapon active"]')!
    expect(container.querySelector('[aria-label="Poison Weapon active (status summary)"]')).toBeNull()
    await act(async () => status.click())
    expect(current).toMatchObject({ poisonWeaponActive: true })
    expect(current.simplePoisonsSpent).toBeUndefined()
    expect(status.checked).toBe(true)
    expect(container.querySelector('details')?.open).toBe(true)
    await act(async () => status.click())
    expect(current).toMatchObject({ poisonWeaponActive: false })
    expect(current.simplePoisonsSpent).toBeUndefined()
    expect(status.checked).toBe(false)
  } finally { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals() }
})

it('shows Poison Weapon checkbox beside its status and syncs it with the feat', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const hit = (JSON.parse(snapshot) as Parameters<typeof mapAonHit>[0][]).find(item => item._id === 'feat-4933')!
  const entry = mapAonHit(hit, 'pf2e')!
  const initial: Character = { id: 'poison', name: 'Test', systems: ['pf2e'], className: 'Rogue', level: 4,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Poison Weapon', type: 'Class Feat', level: 4, slot: 'class:4:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  function Sheet() {
    const [c, setC] = useState(initial)
    const save = (patch: Partial<Character>) => setC(previous => ({ ...previous, ...patch }))
    return <><StatusesContent c={c} entries={[entry]} save={save} />
      <FeatSlots c={c} entries={[entry]} categories={['class']} save={save} /></>
  }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    const status = container.querySelector<HTMLInputElement>('[aria-label="Poison Weapon active (status)"]')!
    const feat = container.querySelector<HTMLInputElement>('[aria-label="Poison Weapon active (feat)"]')!
    expect(status.closest('.status-row')?.textContent).toContain('Poison Weapon')
    await act(async () => status.click())
    expect(feat.checked).toBe(true)
    await act(async () => feat.click())
    expect(status.checked).toBe(false)
  } finally { await act(async () => root.unmount()); vi.unstubAllGlobals() }
})

it('opens Living Flame details from Statuses', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const c: Character = { id: 'flame', name: 'Test', systems: ['pf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    armors: [{ id: 'armor', name: 'Incendiary Full Plate', worn: true, potency: 0, resilient: 0, runes: [],
      livingFlameActive: true, livingFlameUsed: true }] }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<details open><StatusesSummary c={c} entries={[]} save={() => {}} />
      <StatusesContent c={c} entries={[]} save={() => {}} /></details>))
    const button = [...container.querySelectorAll<HTMLButtonElement>('.status-row button')].find(item => item.textContent === 'Living Flame')!
    expect(button).toBeDefined()
    await act(async () => button.click())
    expect(container.querySelector('dialog[open]')?.textContent).toContain('10d6 fire damage')
    expect(container.querySelector('details')?.open).toBe(true)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.unstubAllGlobals()
  }
})

it('replaces Boil Blood formula with its rolled fire damage', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const random = vi.spyOn(Math, 'random')
  for (let i = 0; i < 6; i++) random.mockReturnValueOnce(0.6)
  for (let i = 0; i < 4; i++) random.mockReturnValueOnce(0.4)
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    const entry: ContentEntry = { id: 'boil-blood', name: 'Boil Blood', systems: ['pf2e'], kind: 'spell',
      source: 'official', level: 8, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
    await act(async () => root.render(<SpellActions name="Boil Blood" rank={8} entry={entry} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Boil Blood: Damage"]')!
    expect(button.textContent).toBe('10d10 Fire')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('62 Fire')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('shows only the primary formula when spell damage has conditional effects', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    const entry: ContentEntry = { id: 'needle-darts', name: 'Needle Darts', systems: ['pf2e'], kind: 'spell',
      source: 'official', level: 1, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
    await act(async () => root.render(<SpellActions name="Needle Darts" rank={10} entry={entry} damageBonus={8} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Needle Darts: Damage"]')!
    expect(button.textContent).toBe('12d4+8 Piercing + 4 Persistent Bleed')
    expect(button.title).not.toContain('Critical hit persistent')
    expect(button.title).toContain('Rage: 4 persistent bleed')
    vi.spyOn(Math, 'random').mockReturnValue(0)
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('20 Piercing + 4 Persistent Bleed')
    vi.restoreAllMocks()
  } finally { await act(async () => root.unmount()); vi.unstubAllGlobals() }
})

it('rolls Draw Blood with its heightened persistent bleed and non-stacking Rage bleed', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const entry: ContentEntry = { id: 'draw-blood', name: 'Draw Blood', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 2, traits: ['Attack'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellActions name="Draw Blood" rank={2} entry={entry} damageBonus={8} />))
    let button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Draw Blood: Damage"]')!
    expect(button.textContent).toBe('4d4+8 Piercing + 4 Persistent Bleed')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('12 Piercing + 4 Persistent Bleed')
    await act(async () => root.render(<SpellActions name="Draw Blood" rank={5} entry={entry} damageBonus={8} />))
    await act(async () => button.click())
    button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Draw Blood: Damage"]')!
    expect(button.textContent).toBe('10d4+8 Piercing + 5 Persistent Bleed')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('18 Piercing + 5 Persistent Bleed')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('rolls both heightened Crystallized Vapors damage types with Blood Rage', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const entry: ContentEntry = { id: 'crystallized-vapors', name: 'Crystallized Vapors', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 4, traits: ['Attack'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellActions name={entry.name} rank={7} entry={entry} damageBonus={8} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Crystallized Vapors: Damage"]')!
    expect(button.textContent).toBe('2d12+8 Bludgeoning + 2d12 Cold + 4 Persistent Bleed')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('10 Bludgeoning + 2 Cold + 4 Persistent Bleed')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('shows both Warshard Shot damage types and Blood Rage bleed before and after rolling', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const entry = mapAonHit(hits.find(hit => hit._id === 'spell-2862')!, 'pf2e')!
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellActions name={entry.name} rank={5} entry={entry} damageBonus={8} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Warshard Shot: Damage"]')!
    expect(button.textContent).toBe('5d6+8 Piercing + 5d6 Spirit + 4 Persistent Bleed')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('13 Piercing + 5 Spirit + 4 Persistent Bleed')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it("shows and rolls both Deity's Strike damage components at each heightening", async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const entry: ContentEntry = { id: 'deitys-strike', name: "Deity's Strike", systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 7, traits: ['Attack'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    for (const [rank, formula, result] of [[7, '7d12 Force + 5d6 Spirit', '7 Force + 5 Spirit'],
      [9, '8d12 Force + 6d6 Spirit', '8 Force + 6 Spirit']] as const) {
      await act(async () => root.render(<SpellActions name={entry.name} rank={rank} entry={entry} />))
      const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Deity\'s Strike: Damage"]')!
      expect(button.textContent).toBe(formula)
      await act(async () => button.click())
      expect(button.textContent?.trim()).toBe(result)
      await act(async () => button.click())
    }
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('rolls Boneshaker damage without Blood Rage bonuses on its Fortitude save', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const spell = mapAonHit(hits.find(hit => hit._id === 'spell-1098')!, 'pf2e')!
  const c: Character = { id: 'barbarian', name: 'Bloodrager', className: 'Barbarian', subclass: 'Bloodrager',
    systems: ['pf2e'], level: 20, raging: true,
    abilities: { str: 18, dex: 10, con: 10, int: 10, wis: 10, cha: 18 },
    feats: [{ name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: 'Primal' },
      { name: 'Rising Blood Magic', type: 'Class Feat', level: 4 },
      { name: 'Surging Blood Magic', type: 'Class Feat', level: 12 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spellcasting: { ability: 'cha', tradition: 'Primal', rank: 2, slots: {}, prepared: { '2:0': spell.id } } }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellsSection c={c} entries={[spell]} save={() => {}} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Boneshaker: Damage"]')!
    expect(button.querySelector('small')?.textContent).toBe('3d8 Bludgeoning')
    expect(button.querySelector('[aria-label="Two Actions or Three Actions"]')).not.toBeNull()
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('3 Bludgeoning')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('adds Blood Rage bleed to the physical Poison Dart attack only while raging', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const entry: ContentEntry = { id: 'poison-dart', name: 'Poison Dart', systems: ['pf2e'], kind: 'spell',
    source: 'homebrew', level: 1, traits: ['Attack', 'Cantrip'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellActions name={entry.name} rank={5} entry={entry} />))
    let button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Poison Dart: Damage"]')!
    expect(button.textContent).toBe('6d4 Poison')
    await act(async () => root.render(<SpellActions name={entry.name} rank={5} entry={entry} damageBonus={8} />))
    button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Poison Dart: Damage"]')!
    expect(button.textContent).toBe('6d4+8 Poison + 4 Persistent Bleed')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('14 Poison + 4 Persistent Bleed')
    await act(async () => root.render(<SpellActions key="camel" name="Camel Spit" rank={1} entry={entry} damageBonus={8} />))
    expect(container.querySelector<HTMLButtonElement>('[aria-label="Roll Camel Spit: Damage"]')?.textContent).toBe('1d6+8 Acid')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('rolls heightened Camel Spit with Blood Rage', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const entry = mapAonHit(hits.find(hit => hit._id === 'spell-1948')!, 'pf2e')!
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellActions name={entry.name} rank={4} entry={entry} damageBonus={8} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Camel Spit: Damage"]')!
    expect(button.textContent).toBe('4d6+8 Acid')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('12 Acid')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('rolls heightened Briny Bolt with Blood Rage', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const entry: ContentEntry = { id: 'briny-bolt', name: 'Briny Bolt', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Attack'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellActions name={entry.name} rank={4} entry={entry} damageBonus={8} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Briny Bolt: Damage"]')!
    expect(button.textContent).toBe('8d6+8 Bludgeoning + 4 Persistent Bleed')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('16 Bludgeoning + 4 Persistent Bleed')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('formats Gouging Claw damage types consistently before and after rolling', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const entry: ContentEntry = { id: 'gouging-claw', name: 'Gouging Claw', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Attack', 'Cantrip'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellActions name={entry.name} rank={10} entry={entry} damageBonus={8} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Gouging Claw: Damage"]')!
    expect(button.textContent).toBe('11d6+8 Piercing/Slashing + 11 Persistent Bleed')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('19 Piercing/Slashing + 11 Persistent Bleed')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('rolls heightened Murder of Crows damage with Blood Rage', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const entry: ContentEntry = { id: 'murder-of-crows', name: 'Murder of Crows', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 2, traits: ['Attack'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellActions name={entry.name} rank={3} entry={entry} damageBonus={8} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Murder of Crows: Damage"]')!
    expect(button.textContent).toBe('9d4+8 Piercing + 4 Persistent Bleed')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('17 Piercing + 4 Persistent Bleed')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('rolls Silver Spear piercing, conditional spirit, and Blood Rage bleed', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.5)
  for (let i = 0; i < 5; i++) random.mockReturnValueOnce(0.67)
  const entry: ContentEntry = { id: 'silver-spear', name: 'Silver Spear', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 6, traits: ['Attack'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellActions name={entry.name} rank={6} entry={entry} damageBonus={8} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Silver Spear: Damage"]')!
    expect(button.textContent).toBe('12d6+8 Piercing + 12d6 Spirit + 4 Persistent Bleed')
    expect(button.title).toContain('Extra damage against fiends')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('61 Piercing + 48 Spirit + 4 Persistent Bleed')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('rolls heightened Iron Rain damage and persistent bleed', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const entry: ContentEntry = { id: 'iron-rain', name: 'Iron Rain', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 3, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellActions name="Iron Rain" rank={5} entry={entry} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Iron Rain: Damage"]')!
    expect(button.textContent).toBe('10d4 Piercing + 5 Persistent Bleed')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('10 Piercing + 5 Persistent Bleed')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it("rolls heightened Rose's Thorns damage", async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const entry: ContentEntry = { id: 'roses-thorns', name: "Rose's Thorns", systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 6, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellActions name={entry.name} rank={9} entry={entry} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Rose\'s Thorns: Damage"]')!
    expect(button.textContent).toBe('12d8 Piercing')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('12 Piercing')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('uses the higher Blood Rage bleed roll only while its house rule is enabled', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  const previous = getSettings().higherBloodRageBleed
  updateSettings({ higherBloodRageBleed: true })
  const entry: ContentEntry = { id: 'spiked-carapace', name: 'Spiked Carapace', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 5, traits: ['Attack'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellActions name={entry.name} rank={5} entry={entry} damageBonus={8} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Spiked Carapace: Damage"]')!
    expect(button.textContent).toBe('5d8+8 Piercing + 1d8 Persistent Bleed')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('13 Piercing + 4 Persistent Bleed')
    await act(async () => button.click())
    random.mockReturnValue(0.5)
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('33 Piercing + 5 Persistent Bleed')
    await act(async () => { button.click(); updateSettings({ higherBloodRageBleed: false })
      root.render(<SpellActions name={entry.name} rank={5} entry={entry} damageBonus={8} />) })
    expect(button.textContent).toBe('5d8+8 Piercing + 1d8 or 4 Persistent Bleed')
    random.mockReturnValue(0)
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('13 Piercing + 1 Persistent Bleed or 4 Persistent Bleed')
  } finally {
    await act(async () => root.unmount())
    updateSettings({ higherBloodRageBleed: previous })
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('rolls spell attacks with multiple attack penalties and restores the bonus', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0.45)
  const attack: ContentEntry = { id: 'needle-darts', name: 'Needle Darts', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Attack', 'Cantrip'], description: '', data: { tradition: 'Primal', actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const initial: Character = { id: 'druid', name: 'Druid', className: 'Druid', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 18, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spellcasting: { ability: 'wis', tradition: 'Primal', rank: 1, slots: {}, prepared: { '0:0': attack.id } } }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellsSection c={initial} entries={[attack]} save={() => {}} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Needle Darts spell attack"]')!
    expect(button.textContent).toBe('AC, +7')
    await act(async () => button.click())
    expect(button.textContent).toBe('AC, 17/12/7')
    await act(async () => button.click())
    expect(button.textContent).toBe('AC, +7')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('shows Disintegrate attack roller separately from its basic Fortitude DC', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0.45)
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const spell = mapAonHit(hits.find(hit => hit._id === 'spell-1492')!, 'pf2e')!
  const klass: ContentEntry = { ...spell, id: 'wizard-class', name: 'Wizard', kind: 'class', data: { tradition: 'Arcane' } }
  const c: Character = { id: 'wizard', name: 'Wizard', className: 'Wizard', systems: ['pf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 24, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spells: [{ name: spell.name, entryId: spell.id, rank: 6, cantrip: false }],
    spellcasting: { ability: 'int', tradition: 'Arcane', rank: 4, slots: {}, prepared: { '6:0': spell.id } } }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellsSection c={c} entries={[spell, klass]} save={() => {}} />))
    const attack = container.querySelector<HTMLButtonElement>('[aria-label="Roll Disintegrate spell attack"]')!
    const defense = attack.closest('.weapon-attack-bonuses')!.parentElement!
    expect(defense.textContent).toContain('AC, +35 and basic Fortitude DC 45')
    await act(async () => attack.click())
    expect(attack.textContent).toBe('AC, 45/40/35')
    expect(defense.textContent).toContain('and basic Fortitude DC 45')
    await act(async () => attack.click())
    expect(attack.textContent).toBe('AC, +35')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it.each([
  ['Lightning Bolt', 'spell-1586', 3, 'pf2e', '120-foot line'],
  ['Arctic Rift', 'spell-1444', 8, 'pf2e', '120-foot line'],
  ['Atomic Blast', 'spells--13-atomic-blast', 9, 'sf2e', '100-foot burst'],
] as const)('shows %s Area/Targets correctly with cached numeric area data', async (name, id, rank, system, area) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(system === 'sf2e' ? sfSnapshot : snapshot)
  const spell = mapAonHit(hits.find(hit => hit._id === id)!, system)!
  const c: Character = { id: 'wizard', name: 'Wizard', className: 'Wizard', systems: [system], level: rank * 2 - 1,
    abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spells: [{ name: spell.name, entryId: spell.id, rank, cantrip: false }],
    spellcasting: { ability: 'int', tradition: 'Arcane', rank: 1, slots: {}, prepared: { [`${rank}:0`]: spell.id } } }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellsSection c={c} entries={[spell]} save={() => {}} />))
    const row = container.querySelector(`[aria-label="Roll ${name}: Damage"]`)!.closest('.spellbook-row, .innate-spell-row')!
    expect([...row.querySelectorAll(':scope > span')].find(cell => cell.querySelector('small')?.textContent === 'Area/Targets')?.textContent)
      .toBe(`Area/Targets${area}`)
  } finally { await act(async () => root.unmount()); vi.unstubAllGlobals() }
})

it('shows Slashing Gust targets according to available hands', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const spell: ContentEntry = { id: 'slashing-gust', name: 'Slashing Gust', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Attack', 'Cantrip'], description: '',
    data: { tradition: 'Primal', actions: 'Two Actions', targets: '1 or 2 creatures' }, effects: [], updatedAt: 0 }
  const sword: ContentEntry = { id: 'sword', name: 'Sword', systems: ['pf2e'], kind: 'weapon',
    source: 'official', level: 0, traits: [], description: '', data: { hands: 1, weapon_category: 'Martial' }, effects: [], updatedAt: 0 }
  const weapon = { id: 'sword', name: sword.name, potency: 0, striking: 0, runes: [] }
  const c: Character = { id: 'druid', name: 'Druid', className: 'Druid', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 18, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spellcasting: { ability: 'wis', tradition: 'Primal', rank: 1, slots: {}, prepared: { '0:0': spell.id } } }
  const entries = [spell, sword]
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    const render = async (character: Character) => act(async () => root.render(<SpellsSection c={character} entries={entries} save={() => {}} />))
    await render(c)
    expect(container.textContent).toContain('1 or 2 creatures')
    await render({ ...c, weapons: [weapon] })
    expect(container.textContent).not.toContain('1 or 2 creatures')
    expect(container.textContent).toContain('1 creature')
    await render({ ...c, weapons: [weapon, { ...weapon, id: 'other' }] })
    expect(container.textContent).toContain('Requires a free hand')
    await render({ ...c, weapons: [{ ...weapon, stowed: true }] })
    expect(container.textContent).toContain('1 or 2 creatures')
  } finally { await act(async () => root.unmount()); vi.unstubAllGlobals() }
})

it('keeps ring spell choices in item spells and heightens Fireball when enabled', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const previous = getSettings().innateAutoHeighten
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const official = (name: string) => mapAonHit(hits.find(hit => hit._source?.name === name)!, 'pf2e')!
  const ring = official('Ring of Maniacal Devices (Greater)')
  const entries = [ring, official('Fireball'), official('Howling Blizzard')]
  const c: Character = { id: 'item-caster', name: 'Test', systems: ['pf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [{ name: ring.name, qty: 1 }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    updateSettings({ innateAutoHeighten: true })
    await act(async () => root.render(<SpellsSection c={c} entries={entries} save={() => {}} />))
    expect(container.querySelector('[aria-label="Ring of Maniacal Devices spell"]')?.closest('div[hidden]')).toBeNull()
    expect(container.querySelector('[aria-label="Spell categories"]')?.textContent).toContain('Item Spells')
    expect(container.querySelector('[aria-label="Spell categories"]')?.textContent).not.toContain('Innate Spells')
    const selected = { ...c, itemSpellChoices: { [ring.id]: 'Fireball' } }
    await act(async () => root.render(<SpellsSection c={selected} entries={entries} save={() => {}} />))
    const roll = container.querySelector<HTMLButtonElement>('[aria-label="Roll Fireball: Damage"]')!
    expect(roll.closest('div[hidden]')).toBeNull()
    expect(roll.textContent).toBe('20d6 Fire')
    expect(container.querySelector('.innate-spell-row')?.textContent).toContain('20-foot burst')
    await act(async () => roll.click())
    expect(roll.textContent?.trim()).toBe('20 Fire')
    await act(async () => roll.click())
    updateSettings({ innateAutoHeighten: false })
    await act(async () => root.render(<SpellsSection c={{ ...selected }} entries={entries} save={() => {}} />))
    expect(container.querySelector<HTMLButtonElement>('[aria-label="Roll Fireball: Damage"]')?.textContent).toBe('14d6 Fire')
  } finally {
    updateSettings({ innateAutoHeighten: previous })
    await act(async () => root.unmount())
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('shows Crystallized Vapors as a 15-foot emanation', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const spell = mapAonHit(hits.find(hit => hit._id === 'spell-2667')!, 'pf2e')!
  const c: Character = { id: 'barbarian', name: 'Bloodrager', className: 'Barbarian', subclass: 'Bloodrager',
    systems: ['pf2e'], level: 20,
    abilities: { str: 18, dex: 10, con: 10, int: 10, wis: 10, cha: 18 },
    feats: [{ name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: 'Primal' },
      { name: 'Rising Blood Magic', type: 'Class Feat', level: 4 },
      { name: 'Surging Blood Magic', type: 'Class Feat', level: 12 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spellcasting: { ability: 'cha', tradition: 'Primal', rank: 4, slots: {}, prepared: { '4:0': spell.id } } }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellsSection c={c} entries={[spell]} save={() => {}} />))
    expect(container.textContent).toContain('15-foot emanation')
  } finally { await act(async () => root.unmount()); vi.unstubAllGlobals() }
})

it('offers Comet Charge variants in the spell picker and restores saved variants', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const spell = mapAonHit(hits.find(hit => hit._id === 'spell-2658')!, 'pf2e')!
  const initial: Character = { id: 'barbarian', name: 'Bloodrager', className: 'Barbarian', subclass: 'Bloodrager',
    systems: ['pf2e'], level: 20, raging: true,
    abilities: { str: 18, dex: 10, con: 10, int: 10, wis: 10, cha: 18 },
    feats: [{ name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: 'Primal' },
      { name: 'Rising Blood Magic', type: 'Class Feat', level: 4 },
      { name: 'Surging Blood Magic', type: 'Class Feat', level: 12 },
      { name: 'Exultant Blood Magic', type: 'Class Feat', level: 18 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries = [spell]
  const variants = withSpellVariants(entries)
  const container = document.createElement('div')
  const root = createRoot(container)
  let saved = initial
  function Harness() {
    const [character, setCharacter] = useState(initial)
    return <SpellsSection c={character} entries={entries} save={patch => setCharacter(previous => {
      saved = { ...previous, ...patch }; return saved
    })} />
  }
  try {
    await act(async () => root.render(<Harness />))
    const picker = container.querySelector<HTMLSelectElement>('select[aria-label="Spell Rank 7 slot 1"]')!
    for (const variant of ['Acid', 'Fire', 'Ice', 'Lightning', 'Rust', 'Splinters'])
      expect([...picker.options].some(option => option.textContent?.includes(`Comet Charge of ${variant}`))).toBe(true)
    const splinters = variants.find(entry => entry.name === 'Comet Charge of Splinters')!
    await act(async () => { picker.value = splinters.id; picker.dispatchEvent(new Event('change', { bubbles: true })) })
    let roll = container.querySelector<HTMLButtonElement>('[aria-label="Roll Comet Charge of Splinters: Damage"]')!
    expect(roll.textContent).toContain('10d6')
    await act(async () => roll.click())
    expect(roll.textContent).toContain('Piercing')
    expect(knownSpellNames(saved, variants)).toContain('comet charge')
    expect(knownSpellNames(saved, variants)).toContain('comet charge of ice')
    await act(async () => root.render(<SpellsSection c={saved} entries={entries} save={() => {}} />))
    roll = container.querySelector<HTMLButtonElement>('[aria-label="Roll Comet Charge of Splinters: Damage"]')!
    expect(roll.textContent).toContain('10d6')
    const legacy = { ...saved, spellcasting: { ...saved.spellcasting!, prepared: { '7:0': spell.id } } }
    await act(async () => root.render(<SpellsSection c={legacy} entries={entries} save={() => {}} />))
    expect(container.querySelector<HTMLButtonElement>('[aria-label="Roll Comet Charge: Acid"]')).not.toBeNull()
    const rust = variants.find(entry => entry.name === 'Comet Charge of Rust')!
    const rustSaved = { ...saved, spellcasting: { ...saved.spellcasting!, prepared: { '7:0': rust.id } } }
    await act(async () => root.render(<SpellsSection c={rustSaved} entries={entries} save={() => {}} />))
    const rustRoll = container.querySelector<HTMLButtonElement>('[aria-label="Roll Comet Charge of Rust: Damage"]')!
    const metalRoll = container.querySelector<HTMLButtonElement>('[aria-label="Roll Comet Charge of Rust: Damage (metal)"]')!
    expect(rustRoll.textContent).toContain('10d8')
    expect(metalRoll.textContent).toContain('10d10')
    await act(async () => metalRoll.click())
    expect(metalRoll.textContent).toContain('Persistent Bleed')
    const wizard: Character = { ...initial, className: 'Wizard', subclass: undefined, feats: [], raging: false,
      spells: [{ name: spell.name, entryId: spell.id, rank: 7, cantrip: false }],
      spellcasting: { ability: 'int', tradition: 'Arcane', rank: 3, slots: {} } }
    const wizardEntry: ContentEntry = { ...spell, id: 'wizard', name: 'Wizard', kind: 'class', data: { tradition: 'Arcane' } }
    await act(async () => root.render(<SpellsSection c={wizard} entries={[...entries, wizardEntry]} save={() => {}} />))
    const wizardPicker = container.querySelector<HTMLSelectElement>('select[aria-label="Spell Rank 7 slot 1"]')!
    expect([...wizardPicker.options].some(option => option.value === splinters.id)).toBe(true)
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('allows Bloodragers to learn a spell at multiple ranks', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const spell: ContentEntry = { id: 'murder-of-crows', name: 'Murder of Crows', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 2, traits: ['Attack'], description: '', data: { tradition: 'Primal', actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const otherSpell: ContentEntry = { ...spell, id: 'other-spell', name: 'Other Spell' }
  const nativeSpell: ContentEntry = { ...spell, id: 'rank-eight-spell', name: 'Rank Eight Spell', level: 8 }
  const initial: Character = { id: 'barbarian', name: 'Bloodrager', className: 'Barbarian', subclass: 'Bloodrager',
    systems: ['pf2e'], level: 20,
    abilities: { str: 18, dex: 10, con: 10, int: 10, wis: 10, cha: 18 },
    feats: [{ name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: 'Primal' },
      { name: 'Rising Blood Magic', type: 'Class Feat', level: 4 },
      { name: 'Surging Blood Magic', type: 'Class Feat', level: 12 },
      { name: 'Exultant Blood Magic', type: 'Class Feat', level: 18 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spellcasting: { ability: 'cha', tradition: 'Primal', rank: 3, slots: {}, prepared: { '2:0': spell.id } } }
  const container = document.createElement('div')
  const root = createRoot(container)
  function Harness() {
    const [character, setCharacter] = useState(initial)
    return <SpellsSection c={character} entries={[spell, otherSpell, nativeSpell]} save={patch => setCharacter(previous => ({ ...previous, ...patch }))} />
  }
  try {
    await act(async () => root.render(<Harness />))
    const rank1 = container.querySelector<HTMLSelectElement>('select[aria-label="Spell Rank 1 slot 1"]')!
    const rank8 = container.querySelector<HTMLSelectElement>('select[aria-label="Spell Rank 8 slot 1"]')!
    expect([...rank1.options].some(option => option.value === spell.id)).toBe(false)
    expect([...rank8.options].find(option => option.value === spell.id)?.textContent).toContain('+6 Murder of Crows')
    expect([...rank8.options].some(option => option.value === otherSpell.id)).toBe(false)
    expect([...rank8.options].some(option => option.value === nativeSpell.id)).toBe(true)
    await act(async () => { rank8.value = spell.id; rank8.dispatchEvent(new Event('change', { bubbles: true })) })
    const rolls = [...container.querySelectorAll<HTMLButtonElement>('[aria-label="Roll Murder of Crows: Damage"]')]
    expect(rolls.map(button => button.textContent)).toEqual(expect.arrayContaining(['6d4 Piercing', '24d4 Piercing']))
    const saved = { ...initial, spellcasting: { ...initial.spellcasting!, prepared: { '8:0': spell.id } } }
    await act(async () => root.render(<SpellsSection c={saved} entries={[spell]} save={() => {}} />))
    expect(container.querySelector<HTMLButtonElement>('[aria-label="Roll Murder of Crows: Damage"]')?.textContent).toBe('24d4 Piercing')
  } finally { await act(async () => root.unmount()); vi.unstubAllGlobals() }
})

it('updates signature spell damage when the cast rank changes', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const spell: ContentEntry = { id: 'lightning-storm', name: 'Lightning Storm', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 5, traits: [], description: '', data: { tradition: 'Primal', actions: 'Three Actions' }, effects: [], updatedAt: 0 }
  const initial: Character = { id: 'barbarian', name: 'Bloodrager', className: 'Barbarian', subclass: 'Bloodrager',
    systems: ['pf2e'], level: 20, raging: true,
    abilities: { str: 18, dex: 10, con: 10, int: 10, wis: 10, cha: 18 },
    feats: [{ name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: 'Primal' },
      { name: 'Rising Blood Magic', type: 'Class Feat', level: 4 },
      { name: 'Surging Blood Magic', type: 'Class Feat', level: 12 },
      { name: 'Exultant Blood Magic', type: 'Class Feat', level: 18 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spellcasting: { ability: 'cha', tradition: 'Primal', rank: 3, slots: {}, prepared: { '5:0': spell.id },
      signatureSpells: { 5: '5:0' } } }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellsSection c={initial} entries={[spell]} save={() => {}} />))
    const rank = container.querySelector<HTMLSelectElement>('[aria-label="Cast rank for Lightning Storm"]')!
    const damage = () => container.querySelector<HTMLButtonElement>('[aria-label="Roll Lightning Storm: Damage"]')!
    expect(rank.value).toBe('5')
    expect(damage().textContent).toBe('4d12 Electricity')
    await act(async () => { rank.value = '7'; rank.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(damage().textContent).toBe('5d12 Electricity')
    await act(async () => { rank.value = '8'; rank.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(damage().textContent).toBe('5d12 Electricity')
  } finally { await act(async () => root.unmount()); vi.unstubAllGlobals() }
})

it('toggles Tailwind from its spell-row checkbox and keeps the dialog in sync', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const entry: ContentEntry = { id: 'tailwind', name: 'Tailwind', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const initial: Character = { id: 'test', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 18, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  function Harness() {
    const [c, setC] = useState(initial)
    return <TailwindActions c={c} entry={entry} rank={1} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  try {
    await act(async () => root.render(<Harness />))
    const row = container.querySelector<HTMLInputElement>('[aria-label="Tailwind active (spell)"]')!
    const dialog = container.querySelector<HTMLInputElement>('[aria-label="Tailwind active"]')!
    expect(row.checked).toBe(false)
    await act(async () => row.click())
    expect(row.checked).toBe(true)
    expect(dialog.checked).toBe(true)
    await act(async () => dialog.click())
    expect(row.checked).toBe(false)
  } finally { await act(async () => root.unmount()); vi.unstubAllGlobals() }
})

it('selects a signature spell once per rank without per-spell signature buttons', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const spell: ContentEntry = { id: 'fear', name: 'Fear', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: [], description: '', data: { tradition: 'Occult' }, effects: [], updatedAt: 0 }
  const classEntry: ContentEntry = { ...spell, id: 'bard', name: 'Bard', kind: 'class', level: 0,
    data: { tradition: 'Occult', attribute: 'Charisma' } }
  const initial: Character = { id: 'bard', name: 'Bard', className: 'Bard', systems: ['pf2e'], level: 5,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 18 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spells: [{ name: 'Fear', entryId: 'fear', rank: 1, cantrip: false }],
    spellcasting: { ability: 'cha', tradition: 'Occult', rank: 1, slots: {}, prepared: { '1:0': 'fear' } } }
  const container = document.createElement('div')
  const root = createRoot(container)
  function Harness() {
    const [c, setC] = useState(initial)
    return <SpellsSection c={c} entries={[spell, classEntry]} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  try {
    await act(async () => root.render(<Harness />))
    const select = container.querySelector<HTMLSelectElement>('[aria-label="Signature spell rank 1"]')!
    expect(select).toBeTruthy()
    expect(container.querySelector('[aria-label^="Signature spell rank 1 choice"]')).toBeNull()
    await act(async () => { select.value = '1:0'; select.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(select.value).toBe('1:0')
    expect(container.querySelector('[aria-label="Cast rank for Fear"]')).toBeTruthy()
  } finally { await act(async () => root.unmount()); vi.unstubAllGlobals() }
})

it('shows multiple spell roll results together on the action button', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellActions name="Supercharge Prism" rank={5} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Supercharge Prism: Damage"]')!
    await act(async () => button.click())
    expect(button.textContent).toContain('6 Force')
    expect(button.textContent).not.toContain('Damage:')
    expect(button.textContent).toContain('Temporary HP: 6 Temporary HP')
    expect(container.querySelector('output')).toBeNull()
    await act(async () => button.click())
    expect(button.textContent).toContain('6d6')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('omits the generic damage label but retains conditional damage details', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    const entry: ContentEntry = { id: 'chilling-darkness', name: 'Chilling Darkness', systems: ['pf2e'], kind: 'spell',
      source: 'official', level: 3, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
    await act(async () => root.render(<SpellActions name="Chilling Darkness" rank={3} entry={entry} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Chilling Darkness: Damage and Extra damage against holy creatures"]')!
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('5 Cold; Extra damage against holy creatures: 5 Spirit')
    await act(async () => button.click())
    expect(button.textContent).toContain('5d6')
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('rolls Whirling Throw for the chosen distance or maximum distance against a solid obstacle', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  const c: Character = { id: 'monk', name: 'Test', systems: ['pf2e'], level: 6, className: 'Monk',
    abilities: { str: 18, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<WhirlingThrowRoll c={c} />))
    const distance = container.querySelector<HTMLSelectElement>('[aria-label="Whirling Throw distance"]')!
    expect(distance.value).toBe('30')
    await act(async () => { distance.value = '15'; distance.dispatchEvent(new Event('change', { bubbles: true })) })
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Roll Whirling Throw: Damage"]')!.click())
    expect(container.querySelector('[aria-label="Whirling Throw: Damage result"]')?.textContent).toContain('8 bludgeoning')
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Hide Whirling Throw: Damage result"]')!.click())
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Whirling Throw solid obstacle"]')!.click())
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Roll Whirling Throw: Damage"]')!.click())
    expect(container.querySelector('[aria-label="Whirling Throw: Damage result"]')?.textContent).toContain('16 bludgeoning')
    await act(async () => { distance.value = '5'; distance.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(container.querySelector<HTMLInputElement>('[aria-label="Whirling Throw solid obstacle"]')!.disabled).toBe(true)
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it("grants Silver's Refrain with its canonical name, status and counteract check", async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const feat = mapAonHit(hits.find(hit => hit._id === 'feat-926')!, 'pf2e')!
  const spell = mapAonHit(hits.find(hit => hit._id === 'spell-555')!, 'pf2e')!
  const bard: ContentEntry = { ...feat, id: 'bard', name: 'Bard', kind: 'class', level: 1, traits: [],
    data: { tradition: 'Occult', spellcasting_ability: 'cha' } }
  const entries = [feat, spell, bard]
  const initial: Character = { id: 'refrain', name: 'Test', systems: ['pf2e'], level: 12, className: 'Bard',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 18 },
    feats: [{ name: feat.name, type: 'Class Feat', level: 12, sourceId: feat.id }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  expect(focusSpells(initial, entries).spells).toContainEqual({ name: spell.name, source: feat.name })
  expect(focusSpells({ ...initial, level: 11 }, entries).spells).not.toContainEqual({ name: spell.name, source: feat.name })
  let current = initial
  function Sheet() {
    const [c, setC] = useState(initial)
    current = c
    const save = (patch: Partial<Character>) => setC(previous => ({ ...previous, ...patch }))
    return <><SpellsSection c={c} entries={entries} save={save} /><StatusesContent c={c} entries={entries} save={save} /></>
  }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    expect(container.textContent).not.toContain('Spell data unavailable')
    const status = container.querySelector<HTMLInputElement>('[aria-label="Silver\\\'s Refrain status"]')!
    expect(status).not.toBeNull()
    const roll = () => container.querySelectorAll<HTMLButtonElement>('[aria-label="Roll Silver\\\'s Refrain: Counteract"]')[0]
    expect(roll().disabled).toBe(true)
    await act(async () => status.click())
    expect(current.activeSpells).toContain(spell.name)
    expect(roll().disabled).toBe(false)
    expect(container.textContent).toContain('Counteract rank 6')
    const random = vi.spyOn(Math, 'random').mockReturnValue(0)
    await act(async () => roll().click())
    expect(container.querySelector('output[aria-label="Silver\\\'s Refrain: Counteract result"]')?.textContent)
      .toContain(String(spellDifficultyClass(current, entries)! - 9))
    random.mockRestore()
    await act(async () => status.click())
    expect(current.activeSpells).not.toContain(spell.name)
  } finally {
    await act(async () => root.unmount())
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('toggles composition spells and Summon Animal from statuses and applies their effects', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const initial: Character = { id: 'composition', name: 'Test', systems: ['pf2e'], level: 8,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spells: ['Triple Time', 'Rallying Anthem', 'Summon Animal'].map(name => ({ name, rank: 2, cantrip: name !== 'Summon Animal' })) }
  const heritage: ContentEntry = { id: 'swimmer', name: 'Swimmer', kind: 'heritage', systems: ['pf2e'], source: 'official',
    level: 1, traits: [], description: '', data: { speed_swim: 15 }, effects: [], updatedAt: 0 }
  initial.heritage = heritage.name
  const entries = [heritage]
  let current = initial
  function Sheet() {
    const [c, setC] = useState(initial)
    current = c
    return <StatusesContent c={c} entries={entries} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    const baseline = { speed: speed(current, entries), ac: armorClass(current, entries),
      fortitude: savingThrowBreakdown(current, entries, 'Fortitude').total,
      swim: movementSpeeds(current, entries).find(item => item.name === 'Swim')?.feet }
    for (const name of ['Triple Time', 'Rallying Anthem', 'Summon Animal']) {
      const input = container.querySelector<HTMLInputElement>(`[aria-label="${name} status"]`)
      expect(input).not.toBeNull()
      await act(async () => input!.click())
      expect(current.activeSpells).toContain(name)
    }
    expect(speed(current, entries)).toBe(baseline.speed + 10)
    expect(movementSpeeds(current, entries).find(item => item.name === 'Swim')?.feet).toBe(baseline.swim! + 10)
    const withTailwind = { ...current, spells: [...initial.spells!, { name: 'Tailwind', rank: 1, cantrip: false }],
      activeSpells: [...current.activeSpells!, 'Tailwind'] }
    expect(speed(withTailwind, entries)).toBe(baseline.speed + 10)
    expect(armorClass(current, entries)).toBe(baseline.ac + 1)
    expect(savingThrowBreakdown(current, entries, 'Fortitude').total).toBe(baseline.fortitude + 1)
    expect(resistances(current, entries)).toContainEqual({ damage: 'Physical', value: 2, source: 'Rallying Anthem' })
    for (const name of ['Triple Time', 'Rallying Anthem', 'Summon Animal']) {
      await act(async () => container.querySelector<HTMLInputElement>(`[aria-label="${name} status"]`)!.click())
      expect(current.activeSpells).not.toContain(name)
    }
    expect(speed(current, entries)).toBe(baseline.speed)
    expect(armorClass(current, entries)).toBe(baseline.ac)
  } finally {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  }
})

it('offers Summon Animal status for a selected class spell', () => {
  const c: Character = { id: 'summoner', name: 'Test', systems: ['pf2e'], level: 3, className: 'Druid',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spellcasting: { ability: 'wis', tradition: 'Primal', rank: 1, slots: {}, prepared: { '1:0': 'Summon Animal' } } }
  const container = document.createElement('div')
  const root = createRoot(container)
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  try {
    act(() => root.render(<StatusesContent c={c} entries={[]} save={() => {}} />))
    expect(container.querySelector('[aria-label="Summon Animal status"]')).not.toBeNull()
  } finally {
    act(() => root.unmount())
    vi.unstubAllGlobals()
  }
})

it('uses the heightened Shadowed Scale rank for plant choices and restores slain-creature rank when disabled', async () => {
  const previous = getSettings().innateAutoHeighten
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const plants = [
    { id: 'weak', name: 'Sapling', level: -1, traits: ['Plant'] },
    { id: 'strong', name: 'Ancient Fungus', level: 15, traits: ['Fungus'] },
  ]
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => plants })))
  const mask: ContentEntry = { id: 'mask', name: 'Shadowed Scale, the Jungle Secret', kind: 'item', systems: ['pf2e'],
    source: 'official', level: 22, traits: [], description: 'Activate Single Action; Frequency once per hour; Effect You cast summon plant or fungus.',
    data: {}, effects: [], updatedAt: 0 }
  const spell: ContentEntry = { ...mask, id: 'summon', name: 'Summon Plant or Fungus', kind: 'spell', level: 1, description: '' }
  const c: Character = { id: 'mask-summon', name: 'Test', systems: ['pf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: "Grand Medic's Mask", type: 'Archetype Feat', level: 20 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    updateSettings({ innateAutoHeighten: true })
    await act(async () => root.render(<SpellsSection c={c} entries={[mask, spell]} save={() => {}} />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Summon Plant or Fungus options"]')!.click())
    const level = container.querySelector<HTMLInputElement>('input[type="number"]')!
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(level, '2')
      level.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const options = () => [...container.querySelectorAll<HTMLSelectElement>('select[aria-label="Summoned plant or fungus"] option')]
      .map(option => option.value)
    expect(options()).toContain('strong')
    updateSettings({ innateAutoHeighten: false })
    await act(async () => root.render(<SpellsSection c={c} entries={[mask, spell]} save={() => {}} />))
    expect(options()).toContain('weak')
    expect(options()).not.toContain('strong')
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(level, '20')
      level.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(options()).toContain('strong')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    updateSettings({ innateAutoHeighten: previous })
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.unstubAllGlobals()
  }
})

it('rides an eligible summoned creature using its movement instead of the rider bonuses', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const initial: Character = { id: 'rider', name: 'Test', systems: ['sf2e'], level: 13, ancestry: 'Lashunta',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Creature Ally', type: 'Ancestry Feat', level: 13 }, { name: 'Fleet', type: 'General Feat', level: 3 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    lashuntaCreatureAlly: 'Shotalashu', mountedCompanionId: 'old-mount' }
  let current = initial
  function Sheet() {
    const [c, setC] = useState(initial)
    current = c
    const save = (patch: Partial<Character>) => setC(previous => ({ ...previous, ...patch }))
    return <><SensesAndSpeedSummary c={c} entries={[]} /><MinionsSection c={c} entries={[]} save={save} />
      <SpellsSection c={c} entries={[{ id: 'summon', name: 'Summon Animal', kind: 'spell', systems: ['sf2e'],
        source: 'official', level: 1, traits: [], description: '', data: {}, effects: [], updatedAt: 0 }]} save={save} /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    expect(container.querySelector('summary')?.textContent).toContain('Speed 30')
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Mounted on Shotalashu"]')!.click())
    expect(current.mountedCompanionId).toBeUndefined()
    expect(container.querySelector('summary')?.textContent).toContain('Speed 40')
    await act(async () => {
      const select = container.querySelector<HTMLSelectElement>('[aria-label="Creature Ally summoned creature"]')!
      select.value = 'Squox'
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(current.mountedSummon).toBeUndefined()
    expect(container.querySelector('[aria-label="Mounted on Squox"]')).toBeNull()
    expect(container.querySelector('summary')?.textContent).toContain('Speed 30')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('uses the Technomancer spell database to learn and prepare Starfinder arcane spells', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: function (this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  } })
  const initial: Character = { id: 'tech', name: 'Test', systems: ['sf2e'], level: 1, className: 'Technomancer',
    abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const spell = (name: string, tradition: string): ContentEntry => ({ id: name, name, systems: ['sf2e'], kind: 'spell',
    source: 'official', level: 1, traits: [], description: `${name} rules`, data: { tradition }, effects: [], updatedAt: 0 })
  const entries = [{ ...spell('Arcane Test', 'Arcane'), traits: ['Attack', 'Fire'], description: 'Causes persistent bleeding.' },
    { ...spell('Arcane Attack', 'Arcane'), traits: ['Attack'] },
    { ...spell('Arcane Shield', 'Arcane'), traits: ['Force'] }, spell('Divine Test', 'Divine')]
  let current = initial
  function Sheet() {
    const [c, setC] = useState(initial)
    current = c
    return <SpellsSection c={c} entries={entries} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Open Spell Database rank 1"]')!.click())
    expect(container.querySelector('dialog[open]')?.textContent).toContain('Spell Database')
    expect(container.querySelector('[aria-label="Learn Divine Test"]')).toBeNull()
    const search = container.querySelector<HTMLInputElement>('[aria-label="Search technomancer spells"]')!
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    await act(async () => { setValue.call(search, 'bleeding'); search.dispatchEvent(new Event('input', { bubbles: true })) })
    expect(container.querySelector('[aria-label="Learn Arcane Test"]')).not.toBeNull()
    expect(container.querySelector('[aria-label="Learn Arcane Shield"]')).toBeNull()
    await act(async () => { setValue.call(search, ''); search.dispatchEvent(new Event('input', { bubbles: true })) })
    const filter = container.querySelector<HTMLButtonElement>('[aria-label="Spell traits"]')!
    await act(async () => filter.click())
    const traitsPicker = container.querySelector('[aria-label="Spell traits picker"]')!
    const traitCheckbox = (name: string) => [...traitsPicker.querySelectorAll('label')]
      .find(label => label.textContent?.trim() === name)!.querySelector<HTMLInputElement>('input')!
    await act(async () => traitCheckbox('Attack').click())
    await act(async () => traitCheckbox('Fire').click())
    await act(async () => [...traitsPicker.querySelectorAll('button')].find(button => button.textContent === 'Done')!.click())
    expect(container.querySelector('[aria-label="Learn Arcane Test"]')).not.toBeNull()
    expect(container.querySelector('[aria-label="Learn Arcane Attack"]')).toBeNull()
    expect(container.querySelector('[aria-label="Learn Arcane Shield"]')).toBeNull()
    await act(async () => filter.click())
    const selectedTraitsPicker = container.querySelector('[aria-label="Spell traits picker"]')!
    const fireFilterCheckbox = [...selectedTraitsPicker.querySelectorAll('label')]
      .find(label => label.textContent?.trim() === 'Fire')!.querySelector<HTMLInputElement>('input')!
    await act(async () => fireFilterCheckbox.click())
    await act(async () => [...selectedTraitsPicker.querySelectorAll('button')].find(button => button.textContent === 'Done')!.click())
    expect(container.querySelector('[aria-label="Learn Arcane Attack"]')).not.toBeNull()
    await act(async () => filter.click())
    const clearTraitsPicker = container.querySelector('[aria-label="Spell traits picker"]')!
    const attackFilterCheckbox = [...clearTraitsPicker.querySelectorAll('label')]
      .find(label => label.textContent?.trim() === 'Attack')!.querySelector<HTMLInputElement>('input')!
    await act(async () => attackFilterCheckbox.click())
    await act(async () => [...clearTraitsPicker.querySelectorAll('button')].find(button => button.textContent === 'Done')!.click())
    expect(container.querySelector('[aria-label="Learn Arcane Shield"]')).not.toBeNull()
    expect(container.querySelector('.dirge-options dialog')).toBeNull()
    const detail = [...container.querySelectorAll<HTMLButtonElement>('.dirge-options button')]
      .find(button => button.textContent === 'Arcane Test')!
    await act(async () => detail.click())
    const description = container.querySelector<HTMLDialogElement>('.dirge-options dialog[open]')!
    expect(description.textContent).toContain('Causes persistent bleeding.')
    expect(current.spells).toBeUndefined()
    await act(async () => description.close())
    expect(container.querySelector('.dirge-options dialog')).toBeNull()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Learn Arcane Test"]')!.click())
    expect(current.spells).toContainEqual(expect.objectContaining({ name: 'Arcane Test', entryId: 'Arcane Test' }))
    const slot = container.querySelector<HTMLSelectElement>('select[aria-label="Spell Rank 1 slot 1"]')!
    expect([...slot.options].map(option => option.value)).toContain('Arcane Test')
    expect(container.querySelectorAll('.dirge-rank').length).toBeGreaterThan(0)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'close')
    vi.unstubAllGlobals()
  }
})

it.each([false, true])('learns and prepares Spellshot Ignition after changing spellbook ranks (basic casting: %s)', async basic => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: function (this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  } })
  const ignition = mapAonHit({ _id: 'spell-1565', _source: { name: 'Ignition', category: 'spell', level: 1,
    tradition: ['Arcane', 'Primal'], trait: ['Attack', 'Cantrip', 'Concentrate', 'Fire', 'Manipulate'],
    rarity: 'common', markdown: 'Fire damage.' } }, 'pf2e')!
  const initial: Character = { id: 'spellshot', name: 'Test', systems: ['pf2e'], level: 4, className: 'Gunslinger',
    abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
    feats: [{ name: 'Spellshot Dedication', type: 'Archetype Feat', level: 2 },
      ...(basic ? [{ name: 'Basic Wizard Spellcasting', type: 'Archetype Feat', level: 4 }] : [])],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  let current = initial
  function Sheet() {
    const [c, setC] = useState(initial)
    current = c
    return <SpellsSection c={c} entries={[ignition]} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    await act(async () => container.querySelector<HTMLButtonElement>(basic
      ? '[aria-label="Open Wizard rank 1"]' : '[aria-label="Open Wizard cantrips"]')!.click())
    await act(async () => container.querySelector<HTMLButtonElement>('dialog[open] [aria-label="Cantrips"]')!.click())
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Learn Ignition"]')!.click())
    expect(current.spells).toContainEqual(expect.objectContaining({ name: 'Ignition', rank: 0, cantrip: true, bookSlot: 'wizard:0:0' }))
    const slot = container.querySelector<HTMLSelectElement>('select[aria-label="Cantrip slot 1"]')!
    expect([...slot.options].map(option => option.value)).toContain(ignition.id)
    await act(async () => {
      slot.value = ignition.id
      slot.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(current.spellcasting?.prepared?.['0:0']).toBe(ignition.id)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'close')
    vi.unstubAllGlobals()
  }
})

it('tracks Summon Animal and Creature Ally in statuses', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const initial: Character = { id: 'summon', name: 'Test', systems: ['sf2e'], level: 13, ancestry: 'Vesk',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Creature Ally', type: 'Ancestry Feat', level: 13, choice: 'Summon Animal' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const spell: ContentEntry = { id: 'summon', name: 'Summon Animal', systems: ['sf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Summon'], description: 'Summon animal rules.',
    data: { actions: 'Three Actions', tradition: 'Primal' }, effects: [], updatedAt: 0 }
  let current = initial
  function Sheet() {
    const [c, setC] = useState(initial)
    current = c
    return <><StatusesSummary c={c} entries={[spell]} save={() => {}} />
      <StatusesContent c={c} entries={[spell]} save={patch => setC(previous => ({ ...previous, ...patch }))} /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Summon Animal status"]')!.click())
    expect(current.creatureAllyActive).toBe(true)
    expect(container.querySelector('summary')?.textContent).toBe('Statuses1')
    expect(container.querySelector('[aria-label="Summon Animal options"]')).toBeTruthy()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('activates and dismisses a Pahtra cat through Summon Animal status', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  const initial: Character = { id: 'pahtra-summon', name: 'Test', systems: ['sf2e'], level: 13, ancestry: 'Pahtra',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Creature Ally', type: 'Ancestry Feat', level: 13, choice: 'Summon Animal' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const spell: ContentEntry = { id: 'summon', name: 'Summon Animal', systems: ['sf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Summon'], description: '', data: { tradition: 'Primal' }, effects: [], updatedAt: 0 }
  let current = initial
  function Sheet() {
    const [c, setC] = useState(initial)
    current = c
    const save = (patch: Partial<Character>) => setC(previous => ({ ...previous, ...patch }))
    return <><StatusesSummary c={c} entries={[spell]} save={save} />
      <StatusesContent c={c} entries={[spell]} save={save} /><MinionsSection c={c} entries={[spell]} save={save} />
      <SpellsSection c={c} entries={[spell]} save={save} /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    const toggle = container.querySelector<HTMLInputElement>('[aria-label="Summon Animal status"]')!
    await act(async () => toggle.click())
    expect(current.creatureAllyActive).toBe(true)
    expect(container.textContent).toContain('Summoned Cat')
    const spellToggle = container.querySelector<HTMLInputElement>('[aria-label="Summoned Cat active"]')!
    expect(spellToggle.checked).toBe(true)
    confirm.mockReturnValueOnce(false)
    await act(async () => spellToggle.click())
    expect(current.creatureAllyActive).toBe(true)
    expect(spellToggle.checked).toBe(true)
    await act(async () => spellToggle.click())
    expect(confirm).toHaveBeenCalled()
    expect(current.creatureAllyActive).toBe(false)
    expect(container.textContent).not.toContain('Summoned Cat')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('keeps Lashunta summon selection and status toggles in sync', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm')
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const initial: Character = { id: 'lashunta-status', name: 'Test', systems: ['sf2e'], level: 13, ancestry: 'Lashunta',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Creature Ally', type: 'Ancestry Feat', level: 13 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const spell: ContentEntry = { id: 'summon', name: 'Summon Animal', systems: ['sf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Summon'], description: 'Summon animal rules.',
    data: { actions: 'Three Actions', tradition: 'Primal' }, effects: [], updatedAt: 0 }
  let current = initial
  function Sheet() {
    const [c, setC] = useState(initial)
    current = c
    return <StatusesContent c={c} entries={[spell]} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    const outer = container.querySelector<HTMLInputElement>('[aria-label="Summon Animal status"]')!
    const inner = container.querySelector<HTMLInputElement>('[aria-label="Summon Animal active"]')!
    const select = container.querySelector<HTMLSelectElement>('[aria-label="Creature Ally summoned creature"]')!
    expect(select.closest('dialog')).toBeTruthy()
    expect(inner.disabled).toBe(true)
    await act(async () => outer.click())
    expect(container.querySelector('dialog[open]')).toBeTruthy()
    expect(outer.checked).toBe(false)
    await act(async () => {
      select.value = 'Squox'
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(current.lashuntaCreatureAlly).toBe('Squox')
    expect(outer.checked).toBe(true)
    expect(inner.checked).toBe(true)
    confirm.mockReturnValueOnce(false)
    await act(async () => outer.click())
    expect(current.lashuntaCreatureAlly).toBe('Squox')
    expect(outer.checked).toBe(true)
    confirm.mockReturnValue(true)
    await act(async () => inner.click())
    expect(current.lashuntaCreatureAlly).toBeUndefined()
    expect(outer.checked).toBe(false)
    expect(inner.checked).toBe(false)
    await act(async () => outer.click())
    expect(current.lashuntaCreatureAlly).toBe('Squox')
    expect(inner.checked).toBe(true)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.unstubAllGlobals()
  }
})

it('tracks Holo-Roger and shows its conditional Demoralize bonus only while active', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const initial: Character = { id: 'pirate', name: 'Test', systems: ['sf2e'], level: 2,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Space Pirate Dedication', type: 'Archetype Feat', level: 2 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  function Sheet() {
    const [c, setC] = useState(initial)
    const save = (patch: Partial<Character>) => setC(previous => ({ ...previous, ...patch }))
    return <><StatusesSummary c={c} entries={[]} save={save} /><StatusesContent c={c} entries={[]} save={save} />
      <SkillsSection c={c} entries={[]} save={save} /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    expect(container.querySelector('[aria-label="Holo-Roger options"] [aria-label="Free Action"]')).toBeTruthy()
    expect(container.textContent).not.toContain('while the holo-flag is projected on a starship')
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Holo-Roger status"]')!.click())
    expect(container.querySelector('summary')?.textContent).toBe('Statuses1')
    expect(container.querySelector<HTMLInputElement>('[aria-label="Holo-Roger active"]')?.checked).toBe(true)
    expect(container.textContent).toContain('While projected on a starship, gain a +1 circumstance bonus to Intimidation checks to Demoralize.')
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Holo-Roger active"]')!.click())
    expect(container.querySelector<HTMLInputElement>('[aria-label="Holo-Roger status"]')?.checked).toBe(false)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('selects Animal Feature effects from statuses with the active Persistent Animal Feature feat', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const previous = getSettings().championFormNoFlight
  updateSettings({ championFormNoFlight: false })
  const initial: Character = { id: 'animal', name: 'Test', systems: ['pf2e'], level: 8, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Advanced Warden', type: 'Class Feat', level: 4, choice: 'Animal Feature' },
      { name: 'Persistent Animal Feature', type: 'Class Feat', level: 8 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const spell: ContentEntry = { id: 'animal', name: 'Animal Feature', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 2, traits: ['Focus'], description: 'Animal feature rules.',
    data: { actions: 'Single Action', warden_spell_tier: 'Advanced' }, effects: [], updatedAt: 0 }
  let current = initial
  function Sheet() {
    const [c, setC] = useState(initial)
    current = c
    return <StatusesContent c={c} entries={[spell]} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Choose Animal Feature effects"]')!.click())
    for (const name of ['Claws', 'Jaws', 'Fish Tail', 'Owl Eyes', 'Wings']) {
      await act(async () => container.querySelector<HTMLInputElement>(`[aria-label="Animal Feature: ${name}"]`)!.click())
    }
    expect(activeAnimalFeatures(current, [spell])).toEqual(['Claws', 'Fish Tail', 'Jaws', 'Owl Eyes', 'Wings'])
    expect(activeAnimalFeatures({ ...current, level: 7 }, [spell])).toEqual(['Wings'])
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Animal Feature: Jaws"]')!.click())
    expect(activeAnimalFeatures(current, [spell])).not.toContain('Jaws')
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Animal Feature: Claws"]')!.click())
    expect(activeAnimalFeatures(current, [spell])).not.toContain('Claws')
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Animal Feature: Claws"]')!.click())
    expect(activeAnimalFeatures(current, [spell])).toContain('Claws')
    expect(container.querySelector<HTMLInputElement>('[aria-label="Animal Feature: Fish Tail"]')!.disabled).toBe(true)
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Animal Feature: Wings"]')!.click())
    expect(activeAnimalFeatures(current, [spell])).not.toContain('Wings')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    updateSettings({ championFormNoFlight: previous })
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.unstubAllGlobals()
  }
})

it('turns the last persistent animal attack off and permits activating another', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const initial: Character = { id: 'animal', name: 'Test', systems: ['pf2e'], level: 8, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Persistent Animal Feature', type: 'Class Feat', level: 8 }],
    spells: [{ name: 'Animal Feature', rank: 2, cantrip: false }], activeSpells: ['Animal Feature'],
    animalFeature: 'Claws', equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  let current = initial
  function Sheet() {
    const [c, setC] = useState(initial)
    current = c
    return <AnimalFeatureOptions c={c} entries={[]} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Animal Feature: Claws"]')!.click())
    expect(current.activeSpells).not.toContain('Animal Feature')
    expect(activeAnimalFeatures(current, [])).toEqual([])
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Animal Feature: Jaws"]')!.click())
    expect(activeAnimalFeatures(current, [])).toEqual(['Jaws'])
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Animal Feature: Jaws"]')!.click())
    expect(current.activeSpells).not.toContain('Animal Feature')
  } finally { await act(async () => root.unmount()); vi.unstubAllGlobals() }
})

it('opens status options for Hunt Prey and Parry, with Favored Terrain controlled inline', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const initial: Character = { id: 'status-actions', name: 'Test', systems: ['pf2e'], level: 8, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Favored Terrain', type: 'Class Feat', level: 2, choice: 'Plains' }],
    weapons: [{ id: 'sword', name: 'Parry Sword', potency: 0, striking: 0, runes: [] }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const weapon: ContentEntry = { id: 'sword', name: 'Parry Sword', systems: ['pf2e'], kind: 'weapon',
    source: 'official', level: 1, traits: ['Parry'], description: '', data: { weapon_category: 'Martial', hands: 1 },
    effects: [], updatedAt: 0 }
  let current = initial
  function Sheet() {
    const [c, setC] = useState(initial)
    current = c
    return <StatusesContent c={c} entries={[weapon]} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    for (const name of ['Hunt Prey', 'Parry']) {
      const button = container.querySelector<HTMLButtonElement>(`[aria-label="${name} options"]`)!
      expect(button).toBeTruthy()
      await act(async () => button.click())
      const dialog = button.nextElementSibling!
      expect(dialog.hasAttribute('open')).toBe(true)
      expect(dialog.textContent).not.toContain('Description unavailable')
      await act(async () => dialog.querySelector<HTMLInputElement>(`[aria-label="${name} active in options"]`)!.click())
    }
    expect(current.huntPreyActive).toBe(true)
    expect(current.parrying).toBe(true)
    expect(container.querySelector('[aria-label="Favored Terrain options"]')).toBeNull()
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Favored Terrain status"]')!.click())
    expect(current.activeFeatEffects).toContain('Favored Terrain')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.unstubAllGlobals()
  }
})

it.each([false, true])('rolls and hides Oversized Throw damage without toggling its card (%s)', async displayOnly => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
  const c: Character = { id: 'barbarian', name: 'Test', systems: ['pf2e'], level: 10, className: 'Barbarian',
    raging: true, abilities: { str: 18, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Oversized Throw', type: 'Class Feat', level: 4 }], weapons: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const weapon = ownedWeapons(c, []).find(item => item.id === OVERSIZED_THROW.id)!
  const match = /^(\d+)d(\d+)([+-]\d+)?\s+bludgeoning$/.exec(weaponAttack(c, [], weapon).damage)!
  const expected = Number(match[1]) * (Math.floor(Number(match[2]) * 0.5) + 1) + Number(match[3] ?? 0)
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<WeaponList c={c} entries={[]} save={() => {}} displayOnly={displayOnly} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Oversized Throw: Damage"]')!
    const card = button.closest('details')
    await act(async () => button.click())
    expect(container.querySelector('[aria-label="Oversized Throw: Damage result"]')?.textContent).toContain(`${expected} bludgeoning`)
    if (card) expect(card.open).toBe(true)
    await act(async () => button.click())
    expect(container.querySelector('[aria-label="Oversized Throw: Damage result"]')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('synchronizes Untamed Shift and Harden Flesh through statuses', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const initial: Character = { id: 'druid', name: 'Test', systems: ['pf2e'], level: 10, className: 'Druid',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Untamed Form', type: 'Class Feat', level: 1 }, { name: 'Harden Flesh', type: 'Class Feat', level: 10 }],
    spells: [{ name: 'Untamed Shift', rank: 1, cantrip: false }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries: ContentEntry[] = [
    { id: 'shift', name: 'Untamed Shift', systems: ['pf2e'], kind: 'spell', source: 'official', level: 1,
      traits: [], description: 'Change your shape.', data: { actions: 'Single Action to Two Actions' }, effects: [], updatedAt: 0 },
    { id: 'harden', name: 'Harden Flesh', systems: ['pf2e'], kind: 'feat', source: 'official', level: 10,
      traits: ['Druid'], description: 'Harden your flesh.', data: { actions: 'Single Action' }, effects: [], updatedAt: 0 },
  ]
  let current = initial
  function Sheet() {
    const [c, setC] = useState(initial)
    current = c
    const save = (patch: Partial<Character>) => setC(previous => ({ ...previous, ...patch }))
    return <><StatusesContent c={c} entries={entries} save={save} /><SkillsSection c={c} entries={entries} save={save} part="defense" /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    const shift = container.querySelector<HTMLInputElement>('[aria-label="Untamed Shift status"]')!
    expect(shift.disabled).toBe(true)
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Choose Untamed Shift effects"]')!.click())
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Untamed Shift: Claws"]')!.click())
    expect(current.activeSpells).toContain('Untamed Shift')
    expect(current.untamedShiftEffects).toEqual(['Claws'])
    expect(shift.checked).toBe(true)
    await act(async () => shift.click())
    expect(current.activeSpells).not.toContain('Untamed Shift')
    expect(current.untamedShiftEffects).toEqual(['Claws'])
    await act(async () => shift.click())
    expect(current.activeSpells).toContain('Untamed Shift')
    const statusHarden = container.querySelector<HTMLInputElement>('[aria-label="Harden Flesh status"]')!
    expect(statusHarden.closest('dialog')).toBeNull()
    await act(async () => statusHarden.click())
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Harden Flesh options"]')!.click())
    const harden = container.querySelectorAll<HTMLInputElement>('[aria-label="Harden Flesh active"]')
    expect(harden).toHaveLength(2)
    await act(async () => harden[0].click())
    expect(statusHarden.checked).toBe(false)
    await act(async () => harden[1].click())
    expect(statusHarden.checked).toBe(true)
    expect(resistances(current, [])).toContainEqual({ damage: 'Physical (except adamantine)', value: 3, source: 'Harden Flesh' })
    await act(async () => statusHarden.click())
    expect(resistances(current, [])).toEqual([])
  } finally {
    await act(async () => root.unmount())
    container.remove()
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.unstubAllGlobals()
  }
})

it('opens Purify Air details from statuses', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const c: Character = { id: 'druid', name: 'Test', systems: ['pf2e'], level: 4, className: 'Druid',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Leshy Familiar', type: 'Class Feat', level: 1 },
      { name: 'Leshy Familiar Secrets', type: 'Class Feat', level: 4, choice: 'Purify Air' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<StatusesContent c={c} entries={[]} save={() => {}} />))
    const button = [...container.querySelectorAll('button')].find(item => item.textContent === 'Purify Air')!
    await act(async () => button.click())
    expect(container.querySelector('dialog[open]')?.textContent).toContain('Recycles air for one Medium creature')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.unstubAllGlobals()
  }
})

it('targets a Witch familiar with Protect Companion instead of its animal companion', async () => {
  const previous = getSettings().protectCompanionAll
  onTestFinished(() => updateSettings({ protectCompanionAll: previous }))
  updateSettings({ protectCompanionAll: false })
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const bear: ContentEntry = { id: 'bear', name: 'Bear', systems: ['pf2e'], kind: 'companion', source: 'official',
    level: 1, traits: [], description: '', data: { size: 'Small', hp: 8, dexterity: 2 },
    effects: [], updatedAt: 0 }
  const initial: Character = { id: 'c', name: 'Test', systems: ['pf2e'], level: 5, className: 'Witch',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    spells: [{ name: 'Protect Companion', rank: 0, cantrip: true }],
    companions: [{ id: 'bear', type: 'Bear', name: '' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  let current = initial
  function Sheet() {
    const [c, setC] = useState(initial)
    current = c
    const save = (patch: Partial<Character>) => setC(previous => ({ ...previous, ...patch }))
    return <><StatusesContent c={c} entries={[bear]} save={save} /><MinionsSection c={c} entries={[bear]} save={save} /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    const familiarAc = () => Number(container.querySelector('[data-minion-name="Witch\'s Familiar"] .gear-stats span:nth-child(2) b')?.textContent)
    const baseAc = familiarAc()
    const baseBearAc = companionStats(current, [bear], 'Bear', undefined, 'bear')!.ac
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Protect Companion active"]')!.click())
    expect(companionStats(current, [bear], 'Bear', undefined, 'bear')!.ac).toBe(baseBearAc + 1)
    expect(familiarAc()).toBe(baseAc)
    const target = container.querySelector<HTMLSelectElement>('[aria-label="Protect Companion target"]')!
    await act(async () => { target.value = 'familiar:primary'; target.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(current.protectCompanionFamiliar).toBe('primary')
    expect(companionStats(current, [bear], 'Bear', undefined, 'bear')!.ac).toBe(baseBearAc + 1)
    expect(familiarAc()).toBe(baseAc + 1)
    const familiarDefenses = container.querySelector('[data-minion-name="Witch\'s Familiar"] .companion-actions')!
    expect(familiarDefenses.textContent).not.toContain('Protect Companion')
    expect(familiarDefenses.querySelector('input')).toBeNull()
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Protect Companion active"]')!.click())
    expect(familiarAc()).toBe(baseAc)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('synchronizes all-minion Protect Companion toggles', async () => {
  const previous = getSettings().protectCompanionAll
  onTestFinished(() => updateSettings({ protectCompanionAll: previous }))
  updateSettings({ protectCompanionAll: true })
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const bear: ContentEntry = { id: 'bear', name: 'Bear', systems: ['pf2e'], kind: 'companion', source: 'official',
    level: 1, traits: [], description: '', data: { size: 'Small', hp: 8, dexterity: 2 }, effects: [], updatedAt: 0 }
  const initial: Character = { id: 'c', name: 'Test', systems: ['pf2e'], level: 5, className: 'Witch',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    spells: [{ name: 'Protect Companion', rank: 0, cantrip: true }],
    companions: [{ id: 'bear', type: 'Bear', name: '' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  function Sheet() {
    const [c, setC] = useState(initial)
    const save = (patch: Partial<Character>) => setC(previous => ({ ...previous, ...patch }))
    return <><StatusesContent c={c} entries={[bear]} save={save} /><MinionsSection c={c} entries={[bear]} save={save} /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    const toggles = () => [...container.querySelectorAll<HTMLInputElement>('input[aria-label^="Protect Companion"]')]
    expect(container.querySelector('[aria-label="Protect Companion target"]')).toBeNull()
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Protect Companion active"]')!.click())
    expect(toggles().length).toBeGreaterThan(0)
    expect(toggles().every(toggle => toggle.checked)).toBe(true)
    await act(async () => container.querySelector<HTMLInputElement>('[aria-label="Protect Companion active"]')!.click())
    expect(toggles().every(toggle => !toggle.checked)).toBe(true)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('rolls and hides requested spell damage', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const spells = [
    { name: 'Animal Allies', rank: 3, actions: 'Two Actions', label: 'Damage', expected: '9 Piercing' },
    { name: 'Armor of Thorn and Claw', rank: 3, actions: 'Two Actions', label: 'Persistent bleed', expected: '2 Persistent Bleed' },
    { name: 'Avenging Wildwood', rank: 4, actions: 'Three Actions', label: 'Branches Strike', expected: '3 Bludgeoning, piercing, or slashing' },
  ]
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    for (const spell of spells) {
      const entry: ContentEntry = { id: spell.name, name: spell.name, systems: ['pf2e'], kind: 'spell',
        source: 'official', level: 1, traits: [], description: '', data: { actions: spell.actions }, effects: [], updatedAt: 0 }
      await act(async () => root.render(<SpellActions name={spell.name} rank={spell.rank} entry={entry} />))
      const button = container.querySelector<HTMLButtonElement>(`[aria-label="Roll ${spell.name}: ${spell.label}"]`)!
      expect(button).toBeTruthy()
      await act(async () => button.click())
      expect(button.textContent).toContain(spell.expected)
      await act(async () => button.click())
      expect(container.querySelector(`[aria-label="${spell.name}: ${spell.label} result"]`)).toBeNull()
    }
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('rolls and hides familiar and companion ability results', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const cat: ContentEntry = { id: 'cat', name: 'Cat', systems: ['pf2e'], kind: 'companion', source: 'official',
    level: 1, traits: [], description: '', data: { size: 'Medium', companion_attacks: 'Claw|1d6 slashing|agile' },
    effects: [], updatedAt: 0 }
  const base: Character = { id: 'c', name: 'Test', systems: ['pf2e'], level: 10,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const druid: Character = { ...base, className: 'Druid',
    feats: [{ name: 'Leshy Familiar', type: 'Class Feat', level: 1 },
      { name: 'Leshy Familiar Secrets', type: 'Class Feat', level: 4, choice: 'Verdant Burst' },
      { name: 'Vicious Rend', type: 'Archetype Feat', level: 10 }],
    companions: [{ id: 'cat', type: 'Cat', name: '' }] }
  const witch: Character = { ...base, className: 'Witch',
    feats: [{ name: 'Spirit Familiar (Witch)', type: 'Class Feat', level: 8 }] }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<MinionsSection c={druid} entries={[cat]} save={() => {}} />))
    for (const [label, resultLabel, expected] of [
      ['Roll Verdant Burst: Healing and Additional plant healing', 'Verdant Burst: Healing result', 'Healing: 4 HP; Additional plant healing: 8 HP'],
      ['Roll Vicious Rend: Persistent bleed', 'Vicious Rend: Persistent bleed result', '1 bleed'],
    ]) {
      const button = container.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!
      expect(button).toBeTruthy()
      await act(async () => button.click())
      expect(container.querySelector(`[aria-label="${resultLabel}"]`)?.textContent).toContain(expected)
      await act(async () => button.click())
      expect(container.querySelector(`[aria-label="${resultLabel}"]`)).toBeNull()
    }
    await act(async () => root.render(<MinionsSection c={witch} entries={[]} save={() => {}} />))
    const shed = container.querySelector<HTMLButtonElement>('[aria-label="Roll Shed Spirit: Damage"]')!
    expect(shed).toBeTruthy()
    await act(async () => shed.click())
    expect(shed.textContent?.trim()).toBe('8 Spirit')
    await act(async () => shed.click())
    expect(shed.textContent).toContain('8d6 Spirit')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('rolls Sun Blade with selected sunlight and target damage, and Lay on Hands healing', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<><SpellActions name="Sun Blade" rank={4} /><SpellActions name="Lay on Hands" rank={4} /></>))
    for (const label of ['Bright sunlight', 'Evil', 'Undead']) {
      const input = [...container.querySelectorAll('label')].find(item => item.textContent?.includes(label))?.querySelector('input')
      expect(input).toBeTruthy()
      await act(async () => input!.click())
    }
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Roll Sun Blade: Damage"]')!.click())
    expect(container.querySelector('[aria-label="Hide Sun Blade: Damage result"]')?.textContent).toContain('3 Fire + 3 Good + 3 Positive')
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Roll Lay on Hands: Healing"]')!.click())
    expect(container.querySelector('[aria-label="Hide Lay on Hands: Healing result"]')?.textContent).toContain('24 HP')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('opens Enduring Might options and synchronizes its trigger resistance with statuses', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const spell: ContentEntry = { id: 'enduring', name: 'Enduring Might', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 4, traits: ['Focus'], description: '', data: { actions: 'Reaction' }, effects: [], updatedAt: 1 }
  const initial: Character = { id: 'c', name: 'Test', systems: ['pf2e'], level: 11,
    abilities: { str: 14, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], spells: [{ name: spell.name, rank: 4, cantrip: false }], equipment: [], lores: [], languages: [],
    entryIds: [], extraSlots: [], updatedAt: 0 }
  let current = initial
  function Sheet() {
    const [c, setC] = useState(initial)
    current = c
    const save = (patch: Partial<Character>) => setC(previous => ({ ...previous, ...patch }))
    return <><SpellsSection c={c} entries={[spell]} save={save} /><StatusesContent c={c} entries={[spell]} save={save} /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Enduring Might options"]')!.click())
    const dialog = container.querySelector<HTMLDialogElement>('dialog[open]')!
    const toggle = dialog.querySelector<HTMLInputElement>('[aria-label="Enduring Might active"]')!
    await act(async () => toggle.click())
    expect(resistances(current, [spell])).toContainEqual({ damage: 'All damage from triggering attack or effect',
      value: 14, source: spell.name })
    const toggles = container.querySelectorAll<HTMLInputElement>('[aria-label="Enduring Might active"]')
    expect([...toggles].every(input => input.checked)).toBe(true)
    await act(async () => toggles[toggles.length - 1].click())
    expect(resistances(current, [spell]).some(item => item.source === spell.name)).toBe(false)
    expect([...container.querySelectorAll<HTMLInputElement>('[aria-label="Enduring Might active"]')].every(input => !input.checked)).toBe(true)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.unstubAllGlobals()
  }
})

it('opens Spirit of the Beast options and synchronizes the companion aspect', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const spell: ContentEntry = { id: 'spirit', name: 'Spirit of the Beast', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 2, traits: ['Focus'], description: '', data: { actions: 'Single Action' }, effects: [], updatedAt: 1 }
  const initial: Character = { id: 'c', name: 'Test', systems: ['pf2e'], level: 9,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], spells: [{ name: spell.name, rank: 2, cantrip: false }], companions: [{ id: 'bear', name: 'Bear', type: 'Bear' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  function Sheet() {
    const [c, setC] = useState(initial)
    const save = (patch: Partial<Character>) => setC(previous => ({ ...previous, ...patch }))
    return <><SpellsSection c={c} entries={[spell]} save={save} /><SpiritOfTheBeastOptions c={c} save={save} companionId="bear" /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Spirit of the Beast options"]')!.click())
    const dialog = container.querySelector<HTMLDialogElement>('dialog[open]')!
    const select = dialog.querySelector<HTMLSelectElement>('[aria-label="Spirit of the Beast aspect on Bear"]')!
    await act(async () => { select.value = 'Might'; select.dispatchEvent(new Event('change', { bubbles: true })) })
    expect([...container.querySelectorAll<HTMLSelectElement>('[aria-label="Spirit of the Beast aspect on Bear"]')]
      .map(item => item.value)).toEqual(['Might', 'Might'])
  } finally {
    await act(async () => root.unmount())
    container.remove()
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.unstubAllGlobals()
  }
})
