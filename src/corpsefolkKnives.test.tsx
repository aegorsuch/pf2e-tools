// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import snapshot from '../public/data/aon-sf2e.json?raw'
import { mapAonHits } from './aon'
import { effectiveWeapon, hasParryWeapon, installedWeaponUpgrades, isAutomaticUnarmed, isLockedWeapon, ownedWeapons, weaponAttack, weaponEntry } from './builder'
import { CORPSEFOLK_DAGGER_NAME, CORPSEFOLK_KNIFE_NAME } from './corpsefolk'
import { WeaponList } from './GearSection'
import type { Character, ContentEntry, OwnedWeapon } from './types'

const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
const pf2eDagger: ContentEntry = { id: 'pf2e:weapon:dagger', name: 'Dagger', kind: 'weapon', systems: ['pf2e'],
  source: 'official', level: 0, traits: ['Agile', 'Finesse', 'Thrown 10 feet', 'Versatile S'], description: '',
  effects: [], updatedAt: 0, data: { weapon_category: 'Simple', weapon_group: 'Knife', weapon_type: 'Melee',
    hands: 1, damage: '1d4 piercing', thrown_range: 10, bulk: 0.1 } }
const classes: ContentEntry[] = [
  { ...pf2eDagger, id: 'pf2e:class:fighter', name: 'Fighter', kind: 'class', traits: [], data: {} },
  { ...pf2eDagger, id: 'sf2e:class:soldier', name: 'Soldier', kind: 'class', systems: ['sf2e'], traits: [], data: {} },
]
const entries = [...mapAonHits(hits.filter(hit => ['Commercial Knife', 'Partial Corpsefolk', 'Creative Combat']
  .includes(String(hit._source?.name))), 'sf2e'), pf2eDagger, ...classes]
const knife: OwnedWeapon = { id: 'corpsefolk-knife:one', name: CORPSEFOLK_KNIFE_NAME,
  potency: 0, striking: 0, runes: [], creativeCombat: true }
const base: Character = {
  id: 'corpsefolk', name: 'Test', systems: ['sf2e'], level: 5, ancestry: 'Corpsefolk',
  abilities: { str: 10, dex: 10, con: 14, int: 10, wis: 10, cha: 10 },
  feats: [{ name: 'Partial Corpsefolk', type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:0' },
    { name: 'Creative Combat', type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:1', choice: 'Parry, Trip' }],
  weapons: [knife], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}

it('locks generated claws by ID without locking ordinary Claw weapons', () => {
  expect(isAutomaticUnarmed('Claw')).toBe(false)
  expect(isLockedWeapon(base, 'Claw', [], 'ordinary-claw')).toBe(false)
  expect(isLockedWeapon(base, 'Claw', [], 'sf2e:corpsefolk:claw')).toBe(true)
  expect(isLockedWeapon(base, 'Claw', [], 'sf2e:vesk:claw')).toBe(true)
  expect(isLockedWeapon(base, 'Claw', [], 'pf2e:nephilim:claw')).toBe(true)
})

it('treats only created knives as optionally eligible for Creative Combat', () => {
  const attack = weaponAttack(base, entries, knife)
  expect(attack).toMatchObject({ damage: '1d4 P', entry: { data: { weapon_group: 'Knife', hands: '1' } },
    traits: expect.arrayContaining(['Agile', 'Finesse', 'Parry', 'Trip']) })
  expect(hasParryWeapon(base, entries)).toBe(true)
  expect(weaponAttack(base, entries, { ...knife, creativeCombat: false }).traits).not.toContain('Trip')
  const ordinary: OwnedWeapon = { ...knife, id: 'ordinary', name: 'Commercial Knife' }
  expect(weaponAttack(base, entries, ordinary).traits).not.toContain('Trip')
  expect(ownedWeapons({ ...base, feats: [] }, entries).some(weapon => weapon.id === knife.id)).toBe(false)
  expect(weaponAttack({ ...base, feats: base.feats.slice(0, 1) }, entries, knife).traits).not.toContain('Trip')
  expect(weaponEntry([], knife.name, knife.id)).toMatchObject({ data: { damage: '1d4 piercing', hands: 1, thrown_range: 10 } })
})

it('inherits natural-attack handwrap enhancements only while wielded', () => {
  const module: ContentEntry = { id: 'module', name: 'Shoving Module', kind: 'item', systems: ['sf2e'],
    source: 'official', level: 1, traits: [], description: '', effects: [], updatedAt: 0,
    data: { item_subcategory: 'Weapon Upgrades' } }
  const catalog = [...entries, module]
  const c: Character = { ...base, level: 10, handwraps: { kind: 'hardlight', grade: 'Superior',
    potency: 0, striking: 0, runes: [], upgrades: [module.id] } }
  expect(effectiveWeapon(c, catalog, { ...knife, material: 'Cold Iron' })).toMatchObject({
    potency: 2, striking: 1, material: undefined,
  })
  const runeWrapped = { ...base, handwraps: { potency: 1, striking: 1, runes: ['Flaming'] } }
  expect(effectiveWeapon(runeWrapped, catalog, knife).runes).toContain('Flaming')
  expect(effectiveWeapon(runeWrapped, catalog, { ...knife, stowed: true }).runes).not.toContain('Flaming')
  expect(installedWeaponUpgrades(c, catalog, knife).map(upgrade => upgrade.id)).toContain(module.id)
  expect(weaponAttack(c, catalog, knife).damage).toContain('2d4')
  const stowed = { ...knife, stowed: true }
  expect(effectiveWeapon(c, catalog, stowed)).toMatchObject({ potency: 0, striking: 0 })
  expect(installedWeaponUpgrades(c, catalog, stowed).map(upgrade => upgrade.id)).not.toContain(module.id)
  const grades = mapAonHits(hits.filter(hit => ['Commercial Knife', 'Advanced Knife', 'Superior Knife']
    .includes(String(hit._source?.name)) && hit._source?.category === 'weapon'), 'sf2e')
  expect(effectiveWeapon(c, [...grades, module], knife).name).toBe(CORPSEFOLK_KNIFE_NAME)
})

it('uses the class system to create a dagger or knife, with dagger runes inherited from handwraps', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  let latest = { ...base, systems: ['pf2e', 'sf2e'] as Character['systems'], className: 'Fighter',
    weapons: [] as OwnedWeapon[] }
  function Harness({ initial }: { initial: Character }) {
    const [character, setCharacter] = useState<Character>(initial)
    latest = character as typeof latest
    return <WeaponList c={character} entries={entries} save={patch => setCharacter(current => ({ ...current, ...patch }))} />
  }
  try {
    await act(async () => root.render(<Harness key="pf2e" initial={latest} />))
    const createDagger = [...container.querySelectorAll('button')].find(button => button.textContent === 'Create corpsefolk dagger')!
    await act(async () => createDagger.click())
    const dagger = latest.weapons.find(weapon => weapon.id.startsWith('corpsefolk-dagger:'))!
    expect(dagger.name).toBe(CORPSEFOLK_DAGGER_NAME)
    expect(container.querySelector('[aria-label="Weapon material"]')).toBeNull()
    const enhanced = effectiveWeapon({ ...latest, handwraps: { potency: 1, striking: 1, runes: ['Flaming'] } }, entries,
      { ...dagger, stowed: false })
    expect(enhanced).toMatchObject({ potency: 1, striking: 1, runes: ['Flaming'], material: undefined })

    await act(async () => root.render(<Harness key="sf2e" initial={{ ...latest, className: 'Soldier' }} />))
    const createKnife = [...container.querySelectorAll('button')].find(button => button.textContent === 'Create corpsefolk knife')!
    expect(createKnife).toBeTruthy()
    await act(async () => createKnife.click())
    expect(latest.weapons.some(weapon => weapon.id.startsWith('corpsefolk-knife:'))).toBe(true)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('creates and removes knives up to Constitution modifier and persists the optional trait choice', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  let latest = { ...base, weapons: [] as OwnedWeapon[] }
  function Harness() {
    const [character, setCharacter] = useState<Character>(latest)
    latest = character as typeof latest
    return <WeaponList c={character} entries={entries} save={patch => setCharacter(current => ({ ...current, ...patch }))} />
  }
  try {
    await act(async () => root.render(<Harness />))
    const create = () => [...container.querySelectorAll('button')].find(button => button.textContent === 'Create corpsefolk knife')!
    await act(async () => create().click())
    expect(latest.weapons.filter(weapon => weapon.id.startsWith('corpsefolk-knife:'))).toHaveLength(1)
    const checkbox = container.querySelector<HTMLInputElement>('[aria-label="Creative Combat: Corpsefolk Knife"]')!
    await act(async () => checkbox.click())
    expect(latest.weapons.find(weapon => weapon.id.startsWith('corpsefolk-knife:'))?.creativeCombat).toBe(true)
    await act(async () => create().click())
    expect(create().disabled).toBe(true)
    expect(latest.weapons.filter(weapon => weapon.id.startsWith('corpsefolk-knife:'))).toHaveLength(2)
    const remove = container.querySelector<HTMLButtonElement>('[aria-label="Remove Corpsefolk Knife"]')!
    await act(async () => remove.click())
    expect(latest.weapons.filter(weapon => weapon.id.startsWith('corpsefolk-knife:'))).toHaveLength(1)
    expect(create().disabled).toBe(false)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('does not allow knife creation with a nonpositive Constitution modifier', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    const c = { ...base, abilities: { ...base.abilities, con: 8 }, weapons: [] }
    await act(async () => root.render(<WeaponList c={c} entries={entries} save={() => {}} />))
    const button = [...container.querySelectorAll('button')].find(item => item.textContent === 'Create corpsefolk knife')!
    expect(button.disabled).toBe(true)
    expect(container.textContent).toContain('0/0')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
