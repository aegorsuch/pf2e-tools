// @vitest-environment jsdom
import { expect, it, onTestFinished, vi } from 'vitest'
import { act, useState, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { mapAonHits } from './aon'
import { additionalArmorHeroism, additionalArmorName, additionalArmorSkillNotes, armorContentsRemovalChange, isAdditionalArmor } from './additionalArmor'
import { activeBattleForm, armorClass, armorClassBreakdown, armorEntry, armorSaveBonus, conditionValue, gearPickerEntries, movementSpeeds, oakenResilience, ownedArmors, ownedWeapons, propertyRunes, resistances, savingThrowBreakdown, senses, spellActiveChange } from './builder'
import { isNamedArmor, makeNamedArmorEntries, namedArmorAbilities } from './namedArmor'
import { SpecificArmorAbilities } from './SpecificArmorAbilities'
import { SkillsSection } from './SkillsSection'
import { ArmorList } from './GearSection'
import { getSettings, updateSettings } from './settings'
import { itemSpells } from './itemSpells'
import { specificMagicItemName } from './equipmentGroups'
import type { Character, ContentEntry, OwnedArmor } from './types'
import snapshot from '../public/data/aon-pf2e.json?raw'

const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
const entries = mapAonHits(hits.filter(hit => isAdditionalArmor(String(hit._source?.name)) || isNamedArmor(String(hit._source?.name))
  || hit._source?.category === 'armor'
  || ['Invisibility', 'Assisting', 'Ready', 'Fortification', 'Haste', 'Heroism', 'Sanctuary', 'Water Walk', 'Translocate',
    'Safe Passage', 'Death Knell', 'Illusory Disguise', 'Oaken Resilience', 'Speak with Plants', 'Message', 'Coral Eruption',
    'Fear', 'Speak with Animals', 'Breath of Life', 'Shield', 'Heal', 'Raiment', 'Winged', 'Shadow', 'Shadow (Greater)', 'Shadow (Major)', 'Invisibility (Greater)',
    'Deathless', 'Antimagic'].includes(String(hit._source?.name))), 'pf2e')
const character: Character = {
  id: 'additional-armor', systems: ['pf2e'], name: 'Armor', level: 20,
  abilities: { str: 18, dex: 16, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const own = (name: string, patch: Partial<OwnedArmor> = {}): OwnedArmor =>
  ({ id: 'armor', name, potency: 0, resilient: 0, runes: [], worn: true, ...patch })
const otherArmor = { ...own('Other Armor'), id: 'other' }
let root: Root | undefined
let container: HTMLDivElement
function render(node: ReactNode) {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root!.render(node))
}
function cleanup() {
  act(() => root?.unmount())
  root = undefined
  container?.remove()
  vi.unstubAllGlobals()
}
const buttons = (name: string) => [...container.querySelectorAll<HTMLButtonElement>('button')]
  .filter(button => button.getAttribute('aria-label') === name
    || !button.hasAttribute('aria-label') && button.textContent?.trim().endsWith(name))
const screen = {
  getByRole: (_role: 'button', { name }: { name: string }) => {
    const matches = buttons(name)
    expect(matches, name).toHaveLength(1)
    return matches[0]
  },
  getAllByRole: (_role: 'button', { name }: { name: string }) => buttons(name),
  getByLabelText: (name: string) => {
    const element = [...container.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select')]
      .find(element => element.getAttribute('aria-label') === name)
    expect(element, name).toBeDefined()
    return element!
  },
  getByTestId: (id: string) => container.querySelector(`[data-testid="${id}"]`)!,
}
const fireEvent = {
  click: (button: HTMLButtonElement) => act(() => button.click()),
  change: (element: HTMLInputElement | HTMLSelectElement, event: { target: { value: string } }) => act(() => {
    const prototype = element instanceof HTMLInputElement ? HTMLInputElement.prototype : HTMLSelectElement.prototype
    Object.getOwnPropertyDescriptor(prototype, 'value')!.set!.call(element, event.target.value)
    element.dispatchEvent(new Event('input', { bubbles: true }))
    element.dispatchEvent(new Event('change', { bubbles: true }))
  }),
}
function Harness({ initial, catalog = entries }: { initial: Character; catalog?: ContentEntry[] }) {
  const [c, save] = useState(initial)
  const armor = c.armors![0]
  return <>
    <SpecificArmorAbilities c={c} entries={catalog} armor={armor} entry={armorEntry(c, catalog, armor.name)!}
      save={patch => save({ ...c, ...patch })} update={patch =>
        save({ ...c, armors: [{ ...armor, ...patch }] })} />
    <output data-testid="armor-state">{JSON.stringify(c)}</output>
  </>
}
const state = (): Character => JSON.parse(screen.getByTestId('armor-state').textContent!)

it('provides requested buckle, sankeit, leather, chain shirt and padded armors', () => {
  for (const [source, base, potency, resilient] of [
    ['Ouroboros Buckles', 'Buckle Armor', 3, 2], ['Rusting Carapace', 'Leather Lamellar', 1, 0],
    ["Linnorm's Sankeit", 'Sankeit', 3, 2], ['Shared-Pain Sankeit', 'Sankeit', 2, 1],
    ['Autoload Leathers', 'Studded Leather Armor', 1, 1], ["Devil's Bargain", 'Studded Leather Armor', 1, 0],
    ['Fungal Armor', 'Studded Leather Armor', 2, 2], ['Grisly Brigandine', 'Studded Leather Armor', 1, 1],
    ['Hodag Leather', 'Studded Leather Armor', 1, 0], ['Jerkin of Liberation', 'Studded Leather Armor', 2, 2],
    ['Locust Leather', 'Studded Leather Armor', 1, 0], ["Percher's Jacket", 'Studded Leather Armor', 1, 0],
    ["Spangled Rider's Suit", 'Studded Leather Armor', 1, 1], ['Umbral Armor', 'Studded Leather Armor', 1, 1],
    ['Wasp Guard', 'Studded Leather Armor', 1, 0], ['Winged Terror', 'Studded Leather Armor', 2, 2],
    ['Blade Byrnie', 'Chain Shirt', 1, 0], ['Chained Mist', 'Chain Shirt', 1, 1],
    ['Harmonic Hauberk', 'Chain Shirt', 2, 1], ['Invisible Chain Shirt', 'Chain Shirt', 2, 1],
    ['Moonlit Chain', 'Chain Shirt', 1, 0], ['Suspiratory Chain', 'Chain Shirt', 1, 0],
    ['Wisp Chain', 'Chain Shirt', 1, 1], ['Balloon Padding', 'Padded Armor', 1, 0],
    ['Noxious Jerkin', 'Padded Armor', 2, 1], ["Scene Stealer's Tunic", 'Padded Armor', 2, 1],
    ['Wilderness Weave', 'Padded Armor', 0, 0],
    ['Life-Saver Mail', 'Splint Mail', 2, 1], ['Mail of Luck', 'Splint Mail', 2, 1],
    ["Mariner's Splint", 'Splint Mail', 1, 0], ['Psychic Brigandine', 'Splint Mail', 2, 0],
    ['Armor of the Holy Warrior', 'Half Plate', 2, 2], ['Command Cuirass', 'Half Plate', 1, 0],
    ['Dragon Turtle Plate', 'Half Plate', 1, 1], ["Lion's Armor", 'Half Plate', 2, 1],
    ['Black Hole Armor', 'Fortress Plate', 2, 2], ['Bone Dreadnought Plate', 'Fortress Plate', 0, 0],
  ] as const) {
    const c = { ...character, level: 1, armors: [own(source)] }
    const entry = armorEntry(c, entries, source)
    expect(entry, source).toMatchObject({ name: additionalArmorName(source), kind: 'armor',
      data: { named_armor_base: base, named_armor_potency: potency, named_armor_resilient: resilient } })
    expect(gearPickerEntries(entries, 'armor').some(item => item.name === entry?.name), source).toBe(true)
  }
})

it('upgrades studded leather and chain shirts to orichalcum at level 18, without changing saved material', () => {
  const previous = getSettings()
  onTestFinished(() => updateSettings({ studdedLeatherOrichalcum: previous.studdedLeatherOrichalcum,
    chainShirtOrichalcum: previous.chainShirtOrichalcum }))
  updateSettings({ studdedLeatherOrichalcum: true, chainShirtOrichalcum: true })
  for (const name of ['Studded Leather Armor', 'Hodag Leather', 'Chain Shirt', 'Chained Mist', "Lion's Pelt (Chain Shirt)"]) {
    const armor = own(name)
    expect(ownedArmors({ ...character, level: 17, armors: [armor] }, entries)[0].material, name).not.toBe('Orichalcum')
    expect(ownedArmors({ ...character, level: 18, armors: [armor] }, entries)[0].material, name).toBe('Orichalcum')
    expect(armor.material).toBeUndefined()
  }
  updateSettings({ studdedLeatherOrichalcum: false, chainShirtOrichalcum: false })
  for (const name of ['Studded Leather Armor', 'Hodag Leather', 'Chain Shirt', 'Chained Mist', "Lion's Pelt (Chain Shirt)"])
    expect(ownedArmors({ ...character, level: 20, armors: [own(name)] }, entries)[0].material, name).not.toBe('Orichalcum')
})

it('scales Wisp Chain and Blade Byrnie grades and keeps saved higher grades', () => {
  for (const [name, level, potency, resilient, text] of [
    ['Wisp Chain', 9, 1, 1, '6d6'], ['Wisp Chain', 12, 2, 1, '9d6'],
    ['Wisp Chain', 15, 2, 2, '12d6'], ['Wisp Chain', 19, 3, 2, '16d6'],
    ['Blade Byrnie', 7, 1, 0, '+1'], ['Blade Byrnie', 13, 2, 1, '+2'],
    ['Blade Byrnie', 19, 3, 2, '+3'],
  ] as const) {
    const c = { ...character, level, armors: [own(name)] }
    const entry = armorEntry(c, entries, name)!
    expect(entry.description, `${name} ${level}`).toContain(text)
    expect(ownedArmors(c, entries)[0], `${name} ${level}`).toMatchObject({ potency, resilient })
  }
  expect(armorEntry({ ...character, level: 1 }, entries, 'Wisp Chain (True)')?.level).toBe(19)
  expect(armorEntry({ ...character, level: 1 }, entries, 'Blade Byrnie (Major)')?.level).toBe(19)
  expect(armorEntry({ ...character, level: 19 }, entries, 'Blade Byrnie')?.description).toContain('+3 greater striking dagger')
  const greaterWisp = armorEntry({ ...character, level: 12 }, entries, 'Wisp Chain')!
  expect(greaterWisp.description).toContain('DC 27')
  expect(greaterWisp.description).toContain('DC 29')
})

it('scales Life-Saver Mail and Lion armor and applies their higher grade runes', () => {
  const previous = getSettings().innateAutoHeighten
  onTestFinished(() => updateSettings({ innateAutoHeighten: previous }))
  updateSettings({ innateAutoHeighten: false })
  for (const [name, level, potency, resilient, text] of [
    ['Life-Saver Mail', 14, 2, 1, '5th-rank shield'],
    ['Life-Saver Mail', 20, 3, 2, '9th-rank shield'],
    ["Lion's Armor", 12, 2, 1, '+2 item bonus to Intimidation'],
    ["Lion's Armor", 19, 3, 2, '+3 item bonus to Intimidation'],
  ] as const) {
    const c = { ...character, level, armors: [own(name)] }
    expect(armorEntry(c, entries, name)?.description).toContain(text)
    expect(ownedArmors(c, entries)[0]).toMatchObject({ potency, resilient })
  }
  const c = { ...character, armors: [own('Armor of the Holy Warrior')] }
  expect(armorSaveBonus(c, entries)).toBe(3)
  expect(armorSaveBonus({ ...c, armors: [own('Armor of the Holy Warrior', { resilient: 3 })] }, entries)).toBe(4)
  expect(resistances({ ...character, armors: [own('Psychic Brigandine')] }, entries))
    .toContainEqual(expect.objectContaining({ damage: 'Mental', value: 5 }))
  expect(resistances({ ...character, armors: [own('Black Hole Armor')] }, entries))
    .toContainEqual(expect.objectContaining({ damage: 'Physical damage from ranged attacks', value: 10 }))
  expect(ownedArmors({ ...character, armors: [own('Psychic Brigandine')] }, entries)[0].runes)
    .toContain('Invisibility (Greater)')
  expect(itemSpells({ ...character, armors: [own('Life-Saver Mail')] }, entries))
    .toEqual(expect.arrayContaining([expect.objectContaining({ name: 'Shield', rank: 9 }),
      expect.objectContaining({ name: 'Breath of Life', rank: 5 })]))
  expect(itemSpells(c, entries)).toEqual(expect.arrayContaining([expect.objectContaining({ name: 'Heal', rank: 6 })]))
  const normal = { ...character, armors: [own('Life-Saver Mail')] }
  const shielded = { ...character, armors: [own('Life-Saver Mail', { namedArmorActive: ['Shielding Light'] })] }
  expect(armorClass(shielded, entries) - armorClass(normal, entries)).toBe(1)
})

it('consumes installed lodestone bombs for dreadnought resistances and tracks projectiles', () => {
  onTestFinished(cleanup)
  let c = { ...character, equipment: [{ name: 'Lodestone Bomb (Greater)', qty: 1 }], armors: [own('Bone Dreadnought Plate')] }
  let name = armorEntry(c, entries, 'Bone Dreadnought Plate')!.name
  render(<Harness initial={c} />)
  fireEvent.change(screen.getByLabelText(`Fuel: ${name}`), { target: { value: '0' } })
  fireEvent.click(screen.getByRole('button', { name: 'Install fuel (3 Interact)' }))
  expect(state().equipment).toEqual([])
  fireEvent.click(screen.getByRole('button', { name: `Activate Activation 1: ${name}` }))
  expect(state().armors?.[0]).toMatchObject({ namedArmorFuelBonus: 3, namedArmorDuration: 20 })
  expect(resistances(state(), entries)).toEqual(expect.arrayContaining([
    expect.objectContaining({ damage: 'Fire', value: 3 }), expect.objectContaining({ damage: 'Piercing', value: 3 }),
  ]))
  fireEvent.change(screen.getByLabelText('Bone Dreadnought minutes remaining'), { target: { value: '0' } })
  expect(resistances(state(), entries)).not.toContainEqual(expect.objectContaining({ damage: 'Fire', value: 3 }))
  cleanup()
  c = { ...character, equipment: [], armors: [own('Black Hole Armor')] }
  name = armorEntry(c, entries, 'Black Hole Armor')!.name
  render(<Harness initial={c} />)
  expect(screen.getByRole('button', { name: `Activate Activation 2: ${name}` }).disabled).toBe(true)
  fireEvent.change(screen.getByLabelText('Black Hole absorbed projectiles'), { target: { value: '6' } })
  fireEvent.click(screen.getByRole('button', { name: `Activate Activation 2: ${name}` }))
  expect(state().armors?.[0].namedArmorProjectiles).toBe(0)
})

it('keeps Mail of Luck depleted until its gemstone is restored', () => {
  onTestFinished(cleanup)
  const c = { ...character, armors: [own('Mail of Luck')] }
  const name = armorEntry(c, entries, 'Mail of Luck')!.name
  render(<Harness initial={c} />)
  fireEvent.click(screen.getByRole('button', { name: `Activate Activation 1: ${name}` }))
  expect(state().armors?.[0].namedArmorUsed).toEqual(expect.arrayContaining(['Activation 1', 'Gemstone depleted']))
  fireEvent.click(screen.getByRole('button', { name: `Restore Activation 1 use: ${name}` }))
  expect(screen.getByRole('button', { name: `Activate Activation 1: ${name}` }).disabled).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: 'Restore gemstone' }))
  expect(screen.getByRole('button', { name: `Activate Activation 1: ${name}` }).disabled).toBe(false)
})

it('toggles Life-Saver Shielding Light and its AC bonus', () => {
  onTestFinished(cleanup)
  const c = { ...character, armors: [own('Life-Saver Mail')] }
  const name = armorEntry(c, entries, 'Life-Saver Mail')!.name
  render(<Harness initial={c} />)
  fireEvent.click(screen.getByRole('button', { name: `Activate Shielding Light: ${name}` }))
  expect(armorClass(state(), entries)).toBe(armorClass(c, entries) + 1)
  fireEvent.click(screen.getByRole('button', { name: `End Shielding Light: ${name}` }))
  expect(armorClass(state(), entries)).toBe(armorClass(c, entries))
})

it('applies Command and Lion armor skill bonuses without stacking item bonuses', () => {
  onTestFinished(cleanup)
  const total = (c: Character, name: string) => {
    render(<SkillsSection c={c} entries={entries} save={() => {}} part="skills" />)
    const row = [...container.querySelectorAll('.skill-row')].find(element =>
      element.querySelector('.skill-name')?.textContent?.trim().startsWith(name))
    const result = Number(row?.querySelector('.skill-name > b')?.textContent?.match(/^[+-]?\d+/)?.[0])
    cleanup()
    return result
  }
  const base = { ...character, armors: [own('Command Cuirass')] }
  const active = { ...character, armors: [own('Command Cuirass', { namedArmorActive: ['Motivate'] })] }
  expect(total(active, 'Diplomacy') - total(base, 'Diplomacy')).toBe(1)
  expect(total(active, 'Intimidation') - total(base, 'Intimidation')).toBe(1)
  expect(total({ ...character, level: 19, armors: [own("Lion's Armor")] }, 'Intimidation')
    - total({ ...character, level: 19, armors: [own("Lion's Armor", { worn: false }), otherArmor] }, 'Intimidation')).toBe(3)
})

it('tracks Ouroboros snake swarm separately from regeneration and applies its battle form', () => {
  onTestFinished(cleanup)
  const c = { ...character, activeSpells: ['Pest Form'], armors: [own('Ouroboros Buckles')] }
  const name = armorEntry(c, entries, 'Ouroboros Buckles')!.name
  render(<Harness initial={c} />)
  expect(screen.getByRole('button', { name: `Enter Snake Swarm: ${name}` }).disabled).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: `Activate Activation 1: ${name}` }))
  fireEvent.click(screen.getByRole('button', { name: `Enter Snake Swarm: ${name}` }))
  const swarm = state()
  expect(swarm.activeSpells).not.toContain('Pest Form')
  expect(activeBattleForm(swarm, entries)).toMatchObject({ name: 'Snake Swarm', size: 'Large', ac: 36 })
  expect(armorClass(swarm, entries)).toBe(36)
  expect(movementSpeeds(swarm, entries).map(speed => [speed.name, speed.feet]))
    .toEqual([['Land', 20], ['Swim', 20], ['Climb', 20]])
  expect(resistances(swarm, entries)).toContainEqual({ damage: 'Physical', value: 5, source: 'Ouroboros Buckles' })
  expect(senses(swarm, entries)).toEqual(expect.arrayContaining([
    expect.objectContaining({ value: 'Low-light vision' }),
    expect.objectContaining({ value: 'Scent (imprecise) 30 feet' }),
  ]))
  expect(ownedWeapons(swarm, entries)).toEqual([])
  expect(container.textContent).toContain('4d4')
  expect(container.textContent).toContain('2d6')
  const newForm = { ...swarm, ...spellActiveChange(swarm, 'Animal Form', true) }
  expect(newForm.armors?.[0].namedArmorActive).not.toContain('Snake Swarm')
  fireEvent.click(screen.getByRole('button', { name: `End Activation 1: ${name}` }))
  expect(activeBattleForm(state(), entries)?.name).toBe('Snake Swarm')
  fireEvent.click(screen.getByRole('button', { name: `End Snake Swarm: ${name}` }))
  expect(activeBattleForm(state(), entries)).toBeUndefined()
})

it('preserves built-in runes and conditional armor effects', () => {
  for (const [name, rune] of [
    ['Ouroboros Buckles', 'Energy-Resistant (Greater): Acid'], ["Linnorm's Sankeit", 'Antimagic'],
    ['Shared-Pain Sankeit', 'Fortification'], ['Hodag Leather', 'Deathless'], ['Umbral Armor', 'Shadow'],
    ['Winged Terror', 'Winged'], ['Chained Mist', 'Shadow (Greater)'], ['Invisible Chain Shirt', 'Invisibility'],
    ["Scene Stealer's Tunic", 'Raiment'],
  ] as const) {
    const c = { ...character, armors: [own(name)] }
    expect(ownedArmors(c, entries)[0].runes, name).toContain(rune)
  }
  const c = { ...character, armors: [own('Chained Mist', { namedArmorActive: ['Misty Mesh'] })] }
  expect(resistances(c, entries)).toContainEqual(expect.objectContaining({ damage: 'Spirit', value: 10 }))
  expect(resistances({ ...c, armors: [own('Chained Mist', { worn: false, namedArmorActive: ['Misty Mesh'] }), otherArmor] }, entries))
    .not.toContainEqual(expect.objectContaining({ damage: 'Spirit', value: 10 }))
  const liberation = { ...character, armors: [own('Jerkin of Liberation')] }
  const land = (value: Character) => movementSpeeds(value, entries).find(item => item.name === 'Land')!.feet
  expect(land(liberation) - land({ ...liberation, armors: [own('Jerkin of Liberation', { worn: false }), otherArmor] })).toBe(15)
  const invisible = armorEntry(c, entries, 'Invisible Chain Shirt')!
  expect(invisible.traits).toContain('Comfort')
  expect(invisible.traits.map(trait => trait.toLowerCase())).not.toContain('noisy')
  const moonlit = { ...character, armors: [own('Moonlit Chain')] }
  expect(senses(moonlit, entries)).toContainEqual(expect.objectContaining({ value: 'Low-light vision (moonlight only)' }))
  expect(senses({ ...moonlit, armors: [own('Moonlit Chain', { worn: false }), otherArmor] }, entries))
    .not.toContainEqual(expect.objectContaining({ value: 'Low-light vision (moonlight only)' }))
  const wisp = { ...character, armors: [own('Wisp Chain')] }
  const released = { ...character, armors: [own('Wisp Chain', { namedArmorActive: ['Slicing Links'] })] }
  expect(armorClass(wisp, entries) - armorClass(released, entries))
    .toBe(Number(armorEntry(wisp, entries, 'Wisp Chain')!.data.ac) + ownedArmors(wisp, entries)[0].potency)
})

it('shares Grisly and Wilderness spell usage with their armor activations', () => {
  onTestFinished(cleanup)
  for (const [name, ability, spell] of [
    ['Grisly Brigandine', 'Unveil Fear', 'Fear'], ['Wilderness Weave', 'Commune', 'Speak with Animals'],
  ] as const) {
    const c = { ...character, armors: [own(name)] }
    const grant = itemSpells(c, entries).find(item => item.name === spell)!
    const entry = armorEntry(c, entries, name)!
    expect(grant, name).toBeDefined()
    render(<Harness initial={c} />)
    fireEvent.click(screen.getByRole('button', { name: `Activate ${ability}: ${entry.name}` }))
    expect(state().itemSpellUses?.[grant.usageKey], name).toEqual([0])
    cleanup()
  }
})

it('preserves stored material when armor is worn or activated during automatic upgrades', () => {
  onTestFinished(cleanup)
  function ArmorHarness() {
    const [c, save] = useState<Character>({ ...character, armors: [own('Chained Mist'), { ...otherArmor, worn: false }] })
    return <><ArmorList c={c} entries={entries} save={patch => save({ ...c, ...patch })} part="armor" />
      <output data-testid="armor-state">{JSON.stringify(c)}</output></>
  }
  render(<ArmorHarness />)
  expect(container.textContent).toContain('Orichalcum')
  fireEvent.click(screen.getByRole('button', { name: 'Activate Misty Mesh: Chained Mist Chain Shirt' }))
  expect(state().armors?.[0].material).toBeUndefined()
  fireEvent.click(screen.getByRole('button', { name: 'Wear' }))
  expect(state().armors?.[0].material).toBeUndefined()
})

it('offers damage rollers for triggered armor abilities', () => {
  onTestFinished(cleanup)
  for (const [name, ability, formula] of [
    ['Rusting Carapace', 'Activation 1', '8d6'], ["Linnorm's Sankeit", 'Activation 1', '17d6'],
    ['Ouroboros Buckles', 'Activation 2', '5d6'], ['Fungal Armor', 'Activation 1', '6d8'],
    ['Hodag Leather', 'Hodag Toss', '1d6'], ['Locust Leather', 'Poison Fumes', '5d6'],
    ['Wasp Guard', 'Activation 1', '1d8'], ['Wisp Chain', 'Slicing Links', '16d6'],
  ] as const) {
    const c = { ...character, armors: [own(name)] }
    const entry = armorEntry(c, entries, name)!
    expect(namedArmorAbilities(entry).map(item => item.name), name).toContain(ability)
    render(<Harness initial={c} />)
    expect(container.textContent, name).toContain(formula)
    cleanup()
  }
})

it('provides requested ceramic, coral, scale, lattice and chain armors', () => {
  for (const [source, base, potency, resilient] of [
    ['Aeon Armor', 'Ceramic Plate', 0, 0], ['Reef Heart', 'Coral Armor', 2, 1],
    ['Impenetrable Scale', 'Scale Mail', 2, 2], ['Mamlambo Scale', 'Scale Mail', 1, 1],
    ['Energizing Lattice', 'Lattice Armor', 2, 1], ['Holy Chain', 'Chain Mail', 2, 1],
    ["Leopard's Armor", 'Chain Mail', 1, 1], ['Message Mail', 'Chain Mail', 1, 0],
    ['Mitigation Mail', 'Chain Mail', 1, 1], ['Parachute Mail', 'Chain Mail', 0, 0],
    ['Reactive Mail', 'Chain Mail', 0, 0], ['Thunder Mail', 'Chain Mail', 2, 2],
  ] as const) {
    const c = { ...character, level: source === 'Reef Heart' ? 12 : 1, armors: [own(source)] }
    const entry = armorEntry(c, entries, source)
    expect(entry, source).toMatchObject({ name: additionalArmorName(source), kind: 'armor',
      data: { named_armor_base: base, named_armor_potency: potency, named_armor_resilient: resilient } })
    expect(gearPickerEntries(entries, 'armor').some(item => item.name === entry?.name), source).toBe(true)
    expect(ownedArmors(c, entries)[0], source).toMatchObject({ potency, resilient })
  }
})

it('scales reef, mitigation and reactive mail effects and runes', () => {
  for (const [name, level, resilient, text] of [
    ['Reef Heart', 12, 1, 'half your land Speed'], ['Reef Heart', 15, 2, 'full land Speed'],
    ['Mitigation Mail', 9, 1, '5d10+10'], ['Mitigation Mail', 13, 1, '8d10+15'],
    ['Mitigation Mail', 17, 2, '11d10+20'], ['Reactive Mail', 5, 0, '2d8'],
    ['Reactive Mail', 11, 1, '5d8'], ['Reactive Mail', 17, 2, '7d8'],
  ] as const) {
    const c = { ...character, level, armors: [own(name)] }
    const entry = armorEntry(c, entries, name)!
    expect(entry.description, `${name} ${level}`).toContain(text)
    expect(ownedArmors(c, entries)[0].resilient, `${name} ${level}`).toBe(resilient)
    expect(gearPickerEntries(entries, 'armor').filter(item => item.name === additionalArmorName(name))).toHaveLength(1)
  }
  for (const [saved, minimum] of [
    ['Reef Heart (Greater)', 15], ['Greater Mitigation Mail', 13], ['Major Mitigation Mail', 17],
    ['Greater Reactive Mail', 11], ['Major Reactive Mail', 17],
  ] as const) {
    expect(armorEntry({ ...character, level: 1 }, entries, saved)?.level, saved).toBe(minimum)
  }
})

it('applies new worn armor effects and item spells at each grade', () => {
  const previous = getSettings().innateAutoHeighten
  updateSettings({ innateAutoHeighten: false })
  onTestFinished(() => updateSettings({ innateAutoHeighten: previous }))
  for (const [level, factor, rank] of [[12, 0.5, 4], [15, 1, 7]] as const) {
    const c = { ...character, level, armors: [own('Reef Heart')] }
    const movement = movementSpeeds(c, entries)
    expect(movement.find(speed => speed.name === 'Swim')?.feet)
      .toBe(Math.floor(movement.find(speed => speed.name === 'Land')!.feet * factor))
    expect(itemSpells(c, entries)).toContainEqual(expect.objectContaining({ name: 'Coral Eruption', rank }))
  }
  const holy = { ...character, sanctification: 'Unholy' as const,
    armors: [own('Holy Chain', { namedArmorActive: ['Celestial Flight'] })] }
  expect(armorEntry(holy, entries, 'Holy Chain')?.data).toMatchObject({ speed_penalty: 0, check_penalty: 0, bulk: 1 })
  expect(conditionValue(holy, 'drained')).toBe(2)
  expect(movementSpeeds(holy, entries)).toContainEqual(expect.objectContaining({ name: 'Fly', feet: 30 }))
  const unworn = { ...holy, armors: [own('Holy Chain', { worn: false, namedArmorActive: ['Celestial Flight'] }), otherArmor] }
  expect(conditionValue(unworn, 'drained')).toBe(0)
  expect(movementSpeeds(unworn, entries)).not.toContainEqual(expect.objectContaining({ name: 'Fly' }))
  expect(armorClassBreakdown(holy, entries).notes?.join(' ')).toContain('+1 circumstance AC against fiends')
  expect(savingThrowBreakdown(holy, entries, 'Will').notes?.join(' ')).toContain('+1 circumstance against fiends')
  const c = { ...character, armors: [own('Impenetrable Scale', { namedArmorVioletScales: 4 })] }
  expect(armorEntry(c, entries, 'Impenetrable Scale')?.data).toMatchObject({
    bulk: 3, named_armor_material: 'Adamantine (Standard-Grade)', named_armor_runes: expect.stringContaining('Fortification'),
  })
  expect(resistances(c, entries)).toContainEqual(expect.objectContaining({ damage: 'Physical', value: 4 }))
  expect(resistances({ ...c, armors: [own('Impenetrable Scale', { namedArmorVioletScales: 4, worn: false }), otherArmor] }, entries))
    .not.toContainEqual(expect.objectContaining({ damage: 'Physical', value: 4 }))
  expect(itemSpells({ ...character, armors: [own('Message Mail')] }, entries))
    .toContainEqual(expect.objectContaining({ name: 'Message', rank: 3, frequency: 'once per hour' }))
  const thunder = { ...character, armors: [own('Thunder Mail')] }
  expect(resistances(thunder, entries)).toContainEqual(expect.objectContaining({ damage: 'Electricity', value: 10 }))
})

it('tracks violet scales and consumes Energizing Lattice glow when activated', () => {
  onTestFinished(cleanup)
  render(<Harness initial={{ ...character, armors: [own('Impenetrable Scale')] }} />)
  fireEvent.change(screen.getByLabelText('Violet scales'), { target: { value: '4' } })
  expect(state().armors?.[0].namedArmorVioletScales).toBe(4)
  expect(resistances(state(), entries)).toContainEqual(expect.objectContaining({ damage: 'Physical', value: 4 }))
  cleanup()
  render(<Harness initial={{ ...character, armors: [own('Energizing Lattice')] }} />)
  const activation = () => screen.getByRole('button', { name: 'Activate Activation 1: Energizing Lattice Armor' })
  expect(activation().disabled).toBe(true)
  act(() => (screen.getByLabelText('Energizing Lattice glowing') as HTMLInputElement).click())
  expect(activation().disabled).toBe(false)
  fireEvent.click(activation())
  expect(state().armors?.[0].namedArmorActive).not.toContain('Energized')
  expect(activation().disabled).toBe(true)
})

it('applies Leopard armor skill modifiers only while worn and active', () => {
  onTestFinished(cleanup)
  const c = { ...character, armors: [own("Leopard's Armor")] }
  const totals = (value: Character) => {
    render(<SkillsSection c={value} entries={entries} save={() => {}} part="skills" />)
    const result = Object.fromEntries(['Stealth', 'Diplomacy', 'Society'].map(name => {
      const row = [...container.querySelectorAll('.skill-row')].find(element =>
        element.querySelector('.skill-name')?.textContent?.trim().startsWith(name))
      return [name, Number(row?.querySelector('.skill-name > b')?.textContent?.match(/^[+-]?\d+/)?.[0])]
    }))
    cleanup()
    return result
  }
  const inactive = totals(c)
  const active = totals({ ...c, armors: [own("Leopard's Armor", { namedArmorActive: ['Activation 1'] })] })
  expect(active).toEqual({ Stealth: inactive.Stealth + 2, Diplomacy: inactive.Diplomacy - 2, Society: inactive.Society - 2 })
  expect(totals({ ...c, armors: [own("Leopard's Armor", { worn: false, namedArmorActive: ['Activation 1'] }), otherArmor] }))
    .toEqual(totals({ ...c, armors: [own("Leopard's Armor", { worn: false }), otherArmor] }))
})

it('shares spell use tracking with Message Mail and Reef Heart activations', () => {
  onTestFinished(cleanup)
  for (const [name, ability, spell] of [
    ['Message Mail', 'Mail Delivery', 'Message'], ['Reef Heart', 'Activation 1', 'Coral Eruption'],
  ] as const) {
    const c = { ...character, armors: [own(name)] }
    const grant = itemSpells(c, entries).find(item => item.name === spell)!
    const entry = armorEntry(c, entries, name)!
    const activation = namedArmorAbilities(entry).find(item => item.paragraphs.some(p => /\bcast\b/i.test(p)))!
    expect(activation.name, name).toBe(ability)
    render(<Harness initial={c} />)
    fireEvent.click(screen.getByRole('button', { name: `Activate ${ability}: ${entry.name}` }))
    expect(state().itemSpellUses?.[grant.usageKey], name).toEqual([0])
    cleanup()
  }
})

it('offers the new armor activations and matching roll formulas', () => {
  for (const [name, ability, level, formula] of [
    ['Mamlambo Scale', 'Luminous Lure', 10, ''], ['Holy Chain', 'Celestial Flight', 13, ''],
    ['Parachute Mail', 'Deploy Parachute', 5, ''], ['Mitigation Mail', 'Salve', 13, '8d10+15'],
    ['Reactive Mail', 'Quick Spike', 11, '5d8'], ['Thunder Mail', 'Call Down Lightning', 15, '6d6'],
  ] as const) {
    const c = { ...character, level, armors: [own(name)] }
    const entry = armorEntry(c, entries, name)!
    expect(namedArmorAbilities(entry).map(item => item.name), name).toContain(ability)
    onTestFinished(cleanup)
    render(<Harness initial={c} />)
    expect(container.textContent, name).toContain(ability)
    if (formula) expect(container.textContent, name).toContain(formula)
    cleanup()
  }
})

it('makes requested full plates wearable with original aliases, correct AC, and no duplicate grades', () => {
  const picker = gearPickerEntries(entries, 'armor')
  const sources = ['Alkenstar Phalanx', 'Bismuth Armor', 'Blast Suit', 'Containment Contraption', 'Deep Sea Plate',
    'Dragon Turtle Armor', 'Dragonplate', 'Forgotten Shell', 'Gleaming Cuirass', 'Glorious Plate', "Hero's Plate",
    'Juggernaut Plate', 'Mantis Plate', 'Plate of Yled', 'Powered Full Plate', 'Tideplate', 'Unholy Plate', 'Victory Plate']
  for (const source of sources) {
    const name = additionalArmorName(source)
    if (source === 'Dragonplate') expect(picker.filter(entry => entry.name.startsWith(`${name} (`)), source).toHaveLength(4)
    else expect(picker.filter(entry => entry.name === name), source).toHaveLength(1)
    const armor = armorEntry(character, entries, source)!
    expect(armor, source).toMatchObject({ name, kind: 'armor', data: { ac: 6, dex_cap: 0, named_armor_base: 'Full Plate' } })
    const owner = { ...character, armors: [own(source)] }
    expect(armorClass(owner, entries), source).toBe(16 + ownedArmors(owner, entries)[0].potency)
  }
})

it('preserves canonical armor names in picker labels without repeating base armor', () => {
  for (const name of ["Autumn's Embrace", "Greater Hero's Plate", 'Dragonhide Full Plate (Arcane)',
    'Tales in Timber (Greater)', 'Vernai Shell']) {
    const armor = armorEntry(character, entries, name)!
    expect(specificMagicItemName(armor)).toBe(armor.name)
  }
})

it('renames Dragonplate variants while preserving saved armor', () => {
  for (const tradition of ['Arcane', 'Divine', 'Occult', 'Primal']) {
    const oldName = `Dragonplate Full Plate (${tradition})`
    const newName = `Dragonhide Full Plate (${tradition})`
    const resolved = armorEntry(character, entries, oldName)!
    expect(resolved.name).toBe(newName)
    expect(resolved.data.named_armor_dragon_tradition).toBe(tradition)
    expect(gearPickerEntries(entries, 'armor').some(item => item.name === newName)).toBe(true)
    expect(armorClass({ ...character, armors: [own(oldName)] }, entries)).toBe(
      armorClass({ ...character, armors: [own(newName)] }, entries))
  }
})

it('scales Dragonhide Full Plate fundamentals and its three property rune families', () => {
  const armor = own('Dragonhide Full Plate (Primal)')
  for (const [level, potency, resilient, runes] of [
    [5, 1, 0, ['Moonweave']],
    [12, 2, 1, ['Moonweave', 'Sunweave (Greater)', 'Fortification']],
    [20, 3, 3, ['Moonweave (Major)', 'Sunweave (Major)', 'Fortification (Greater)']],
  ] as const) {
    const c = { ...character, level, armors: [armor] }
    expect(ownedArmors(c, entries)[0]).toMatchObject({ material: 'Dragonhide', potency, resilient, runes })
  }
  onTestFinished(cleanup)
  render(<ArmorList c={{ ...character, armors: [armor] }} entries={entries} save={() => {}} part="armor" />)
  expect(container.querySelector('[aria-label="Potency"]')).toBeNull()
  expect(container.querySelector('[aria-label="Resilient"]')).toBeNull()
})

it('shows only Dragon Breath formula or rolled damage, without its detail text', () => {
  onTestFinished(cleanup)
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.5)
  onTestFinished(() => random.mockRestore())
  render(<Harness initial={{ ...character, armors: [own('Dragonhide Full Plate (Primal)')] }} />)
  const roll = screen.getByRole('button', { name: 'Roll Dragon Breath: Damage' })
  expect(roll.textContent).toBe('14d6 Poison')
  expect(roll.querySelector('.action-cost')).toBeNull()
  expect(container.textContent).toContain('Dragon Breath (DC 36 basic Fortitude, 15-foot Cone)')
  expect(container.textContent).not.toContain('Craft Requirements')
  expect(container.textContent).not.toContain('You unleash a 15-foot cone')
  fireEvent.click(roll)
  expect(roll.textContent).toBe(' 56 Poison')
  expect(container.querySelector('output[aria-label="Dragon Breath: Damage result"]')).toBeNull()
  fireEvent.click(roll)
  expect(roll.textContent).toBe('14d6 Poison')
})

it.each([
  ['Arcane', 'Reflex', 'Force'], ['Divine', 'Reflex', 'Spirit'],
  ['Occult', 'Will', 'Mental'], ['Primal', 'Fortitude', 'Poison'],
])('shows the %s Dragon Breath save and damage type', (tradition, save, type) => {
  onTestFinished(cleanup)
  render(<Harness initial={{ ...character, armors: [own(`Dragonhide Full Plate (${tradition})`)] }} />)
  expect(container.textContent).toContain(`Dragon Breath (DC 36 basic ${save}, 15-foot Cone)`)
  expect(screen.getByRole('button', { name: 'Roll Dragon Breath: Damage' }).textContent).toBe(`14d6 ${type}`)
})

it('combines Hero, Victory, and Yled plate grades into character-level scaling entries', () => {
  const low = { ...character, level: 7 }
  const mid = { ...character, level: 11 }
  const greater = { ...character, level: 15 }
  const high = { ...character, level: 18 }
  const trueYled = { ...character, level: 20 }
  expect(armorEntry(low, entries, "Hero's Plate")).toMatchObject({
    name: "Hero's Full Plate", data: { automatic_fundamentals: true, resistances: 'mental=5' },
  })
  expect(armorEntry(high, entries, "Greater Hero's Plate")).toMatchObject({
    name: "Hero's Full Plate", data: { automatic_fundamentals: true, resistances: 'mental=10' },
  })
  expect(ownedArmors({ ...high, armors: [own("Hero's Plate")] }, entries)[0]).toMatchObject({ potency: 3, resilient: 2 })
  expect(armorEntry(high, entries, "Hero's Plate")?.description).toContain('6th-rank heroism')
  expect(armorEntry(high, entries, "Hero's Plate")?.description).toContain('resistance 10 to mental')
  expect(armorEntry(high, entries, "Hero's Plate")?.description).toContain('+2 status bonus to saves against fear')
  expect(ownedArmors({ ...high, armors: [own("Hero's Plate")] }, entries)[0].material).not.toBe('Orichalcum')
  expect(additionalArmorHeroism({ ...high, armors: [own("Hero's Plate", { namedArmorActive: ['Personal Legend'] })] }))
    .toMatchObject({ value: 2 })
  expect(armorEntry(greater, entries, 'Victory Plate')?.description).toContain('once per minute')
  expect(armorEntry(greater, entries, 'Victory Plate')?.description).toContain('resistance 10 to a damage type')
  expect(armorEntry(greater, entries, 'Victory Plate')?.description).toContain('the resistance is 20')
  expect(armorEntry(greater, entries, 'Victory Plate (Greater)')?.name).toBe('Victory Full Plate')
  expect(resistances({ ...greater, armors: [own('Victory Plate', { namedArmorActive: ['Activation 2'], namedArmorResistance: 'precision' })] }, entries))
    .toContainEqual(expect.objectContaining({ damage: 'Precision', value: 20 }))
  expect(armorEntry(low, entries, 'Victory Plate')?.description).toContain('once per hour')
  expect(armorEntry(low, entries, 'Plate of Yled (Graveknight Plate)')?.description).toContain('DC 20')
  expect(armorEntry(low, entries, 'Plate of Yled')?.data.price).toBe(25000)
  expect(armorEntry({ ...low, level: 8 }, entries, 'Plate of Yled')?.description).toContain('DC 24')
  expect(armorEntry(mid, entries, 'Plate of Yled')?.description).toContain('DC 28')
  expect(armorEntry(trueYled, entries, 'Plate of Yled (True Graveknight Plate)')?.description).toContain('DC 31')
  for (const [level, dc] of [[7, 20], [8, 24], [11, 28], [14, 31]] as const) {
    expect(itemSpells({ ...character, level, armors: [own('Full Plate of Yled')] }, entries))
      .toContainEqual(expect.objectContaining({ name: 'Death Knell', dc }))
  }
  for (const [source, canonical] of [
    ["Hero's Plate", "Hero's Full Plate"], ["Greater Hero's Plate", "Hero's Full Plate"],
    ['Victory Plate', 'Victory Full Plate'], ['Victory Plate (Greater)', 'Victory Full Plate'],
    ['Plate of Yled (Graveknight Plate)', 'Full Plate of Yled'],
    ['Plate of Yled (Greater Graveknight Plate)', 'Full Plate of Yled'],
    ['Plate of Yled (Major Graveknight Plate)', 'Full Plate of Yled'],
    ['Plate of Yled (True Graveknight Plate)', 'Full Plate of Yled'],
  ] as const) {
    expect(armorEntry(low, entries, source)?.name, source).toBe(canonical)
  }
})

it('combines Tales in Timber and Tulgey Wood grades into level-scaling armor', () => {
  const picker = gearPickerEntries(entries, 'armor')
  for (const name of ['Tales in Timber Wooden Breastplate', 'Tulgey Wood Breastplate']) {
    expect(picker.filter(entry => entry.name === name)).toHaveLength(1)
    expect(picker.filter(entry => entry.name.startsWith(`${name} (`))).toHaveLength(0)
  }
  for (const [source, level, potency, resilient, price, rank] of [
    ['Tales in Timber', 12, 1, 1, 100000, 2], ['Tales in Timber', 13, 2, 1, 280000, 4],
    ['Tales in Timber', 18, 2, 2, 2200000, 6], ['Tulgey Wood Breastplate', 11, 1, 0, 25000, 0],
    ['Tulgey Wood Breastplate', 12, 2, 1, 200000, 0],
  ] as const) {
    const c = { ...character, level, armors: [own(source, { namedArmorActive: ['Statue Disguise'] })] }
    const armor = armorEntry(c, entries, source)!
    expect(armor, source).toMatchObject({ data: { named_armor_potency: potency, named_armor_resilient: resilient, price } })
    expect(ownedArmors(c, entries)[0], source).toMatchObject({ potency, resilient })
    expect(namedArmorAbilities(armor).some(ability => ability.name !== 'Summary'), source).toBe(true)
    if (rank) expect(oakenResilience(c, entries)?.rank).toBe(rank)
  }
  const base = armorEntry({ ...character, level: 12 }, entries, 'Tales in Timber')!
  expect(base.description).not.toContain('6th rank')
  expect(base.description).not.toContain('item bonus to Nature checks is +3')
  expect(additionalArmorSkillNotes(base, own(base.name), 'Nature').join(' ')).toContain('+2 item')
  const major = armorEntry({ ...character, level: 18 }, entries, 'Tales in Timber')!
  expect(additionalArmorSkillNotes(major, own(major.name), 'Nature').join(' ')).toContain('+3 item')
  const tulgey = armorEntry({ ...character, level: 12 }, entries, 'Tulgey Wood Breastplate')!
  expect(additionalArmorSkillNotes(tulgey, own(tulgey.name), 'Intimidation').join(' ')).toContain('+3 item')
  for (const [oldName, canonical, potency, resilient] of [
    ['Tales in Timber (Greater)', 'Tales in Timber Wooden Breastplate', 2, 1],
    ['Tales in Timber Wooden Breastplate (Major)', 'Tales in Timber Wooden Breastplate', 2, 2],
    ['Tulgey Wood Breastplate (Greater)', 'Tulgey Wood Breastplate', 2, 1],
  ] as const) {
    const c = { ...character, level: 1, armors: [own(oldName)] }
    expect(armorEntry(c, entries, oldName)?.name).toBe(canonical)
    expect(ownedArmors(c, entries)[0]).toMatchObject({ potency, resilient })
  }
})

it('inherits Autumn abilities and runes without granting intelligent armor senses to wearer', () => {
  for (const source of ["Autumn's Embrace", "Faerie Queen's Bower", 'Canopy Bulwark', 'Living Leaf Weave']) {
    const armor = armorEntry(character, entries, source)!
    expect(armor).toMatchObject({ name: additionalArmorName(source), data: { named_armor_base: 'Leaf Weave' } })
  }
  const faerie = armorEntry(character, entries, "Faerie Queen's Bower")!
  expect(faerie.data).toMatchObject({ named_armor_potency: 2, named_armor_resilient: 1, named_armor_runes: 'Invisibility' })
  const abilities = namedArmorAbilities(faerie)
  expect(abilities.filter(ability => ability.actions === 'Two Actions')).toHaveLength(2)
  expect(abilities.find(ability => ability.name === 'Senses')?.paragraphs.join(' ')).toContain('Perception +23')
  expect(abilities.map(ability => ability.paragraphs.join(' ')).join(' ')).toContain('20-foot emanation')
  expect(abilities.map(ability => ability.paragraphs.join(' ')).join(' ')).toContain('safe passage')
  expect(armorSaveBonus({ ...character, armors: [own("Faerie Queen's Bower")] }, entries)).toBe(1)
})

it('supports nonmagical alchemical armors and Vernai mantis shell without free magical scaling', () => {
  const generated = makeNamedArmorEntries(entries, propertyRunes(entries, 'Armor'))
  for (const source of ['Living Leaf Weave', 'Powered Full Plate']) {
    const armor = generated.find(entry => entry.name === additionalArmorName(source))!
    expect(armor.data).toMatchObject({ named_armor_potency: 0, named_armor_resilient: 0 })
    expect(armor.data.automatic_fundamentals).not.toBe(true)
  }
  expect(armorEntry(character, entries, 'Vernai Shell')).toMatchObject({ name: 'Vernai Mantis Shell',
    data: { named_armor_base: 'Mantis Shell', named_armor_potency: 2, named_armor_resilient: 2, bulk: 1 } })
})

it('applies worn resistances and activation effects without unconditional skill or save bonuses', () => {
  const hero = { ...character, level: 1, armors: [own("Hero's Plate")] }
  expect(resistances(hero, entries)).toContainEqual({ damage: 'Mental', value: 5, source: "Hero's Full Plate" })
  expect(resistances({ ...hero, armors: [own("Hero's Plate", { worn: false }), otherArmor] }, entries)).not.toContainEqual(expect.objectContaining({ damage: 'Mental' }))
  expect(savingThrowBreakdown(hero, entries, 'Will').notes?.join(' ')).toContain('+1 status against fear')
  const source = armorEntry(character, entries, 'Tales in Timber (Major)')!
  expect(additionalArmorSkillNotes(source, own(source.name), 'Nature').join(' ')).toContain('+3 item to Recall Knowledge')
  const active = { ...character, armors: [own('Tales in Timber (Major)', { namedArmorActive: ['Statue Disguise'] })] }
  expect(resistances(active, entries)).toEqual(expect.arrayContaining([
    expect.objectContaining({ damage: 'Bludgeoning', value: 6 }), expect.objectContaining({ damage: 'Piercing', value: 6 }),
  ]))
  const powered = { ...character, armors: [own('Powered Full Plate', { namedArmorActive: ['Activation 1'], namedArmorFuelBonus: 3 })] }
  expect(Number(armorEntry(powered, entries, 'Powered Full Plate')!.data.strength))
    .toBe(Number(armorEntry(character, entries, 'Powered Full Plate')!.data.strength) - 2)
  expect(oakenResilience(active, entries)).toMatchObject({ rank: 6, resistance: 6, fireWeakness: 9 })
})

it.each([['Bottled Lightning (Lesser)', 0, 1], ['Bottled Lightning (Greater)', 2, 1], ['Bottled Lightning (Major)', 3, 2]] as const)(
  'loads and consumes %s, applying its actual bonus and Strength reduction', (name, bonus, reduction) => {
    onTestFinished(cleanup)
    render(<Harness initial={{ ...character, armors: [own('Powered Full Plate')], equipment: [{ name, qty: 1 }] }} />)
    const activate = () => screen.getByRole('button', { name: 'Activate Activation 1: Powered Full Plate' })
    expect(activate().hasAttribute('disabled')).toBe(true)
    fireEvent.change(screen.getByLabelText('Fuel: Powered Full Plate'), { target: { value: '0' } })
    fireEvent.click(screen.getByRole('button', { name: 'Install fuel (3 Interact)' }))
    expect(state().equipment).toEqual([])
    expect(state().armors![0].namedArmorFuel).toMatchObject({ name, bonus })
    fireEvent.click(activate())
    const c = state()
    expect(c.armors![0]).toMatchObject({ namedArmorFuelBonus: bonus, namedArmorActive: ['Activation 1'] })
    expect(c.armors![0].namedArmorFuel).toBeUndefined()
    expect(Number(armorEntry(c, entries, 'Powered Full Plate')!.data.strength))
      .toBe(Number(armorEntry(character, entries, 'Powered Full Plate')!.data.strength) - reduction)
    fireEvent.click(screen.getByRole('button', { name: 'End Activation 1: Powered Full Plate' }))
    expect(activate().hasAttribute('disabled')).toBe(true)
  })

it('stores two Vernai items without duplication, enforces retrieval cooldown, and recovers contents on removal', () => {
  vi.useFakeTimers()
  onTestFinished(() => { cleanup(); vi.useRealTimers() })
  const rope: ContentEntry = { id: 'rope', name: 'Rope', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 0, traits: [], description: '', data: { bulk: 1 }, effects: [], updatedAt: 0 }
  render(<Harness catalog={[...entries, rope]} initial={{ ...character, armors: [own('Vernai Shell')], equipment: [{ name: 'Rope', qty: 3 }] }} />)
  for (let i = 0; i < 2; i++) {
    fireEvent.change(screen.getByLabelText('Vernai glove item'), { target: { value: 'equipment:0' } })
    fireEvent.click(screen.getByRole('button', { name: 'Store item' }))
  }
  expect(state().equipment).toEqual([{ name: 'Rope', qty: 1 }])
  expect(state().armors![0].namedArmorStored).toHaveLength(2)
  fireEvent.change(screen.getByLabelText('Vernai glove item'), { target: { value: 'equipment:0' } })
  expect(screen.getByRole('button', { name: 'Store item' }).hasAttribute('disabled')).toBe(true)
  const c = state()
  expect(armorContentsRemovalChange(c, c.armors![0])).toMatchObject({ equipment: [{ name: 'Rope', qty: 3 }] })
  fireEvent.click(screen.getAllByRole('button', { name: 'Retrieve Rope' })[0])
  expect(state().equipment).toEqual([{ name: 'Rope', qty: 2 }])
  expect(state().armors![0].namedArmorStored).toHaveLength(1)
  expect(screen.getByRole('button', { name: 'Retrieve Rope' }).hasAttribute('disabled')).toBe(true)
  act(() => vi.advanceTimersByTime(60_001))
  expect(screen.getByRole('button', { name: 'Retrieve Rope' }).hasAttribute('disabled')).toBe(false)
})

it('records and consumes qualifying victories with grade-correct precision resistance', () => {
  onTestFinished(cleanup)
  render(<Harness initial={{ ...character, level: 15, armors: [own('Victory Plate (Greater)')] }} />)
  fireEvent.change(screen.getByLabelText('Record victory damage type'), { target: { value: 'precision' } })
  fireEvent.change(screen.getByLabelText('Defeated creature level'), { target: { value: '14' } })
  expect(screen.getByRole('button', { name: 'Record victory' }).hasAttribute('disabled')).toBe(true)
  fireEvent.change(screen.getByLabelText('Defeated creature level'), { target: { value: '15' } })
  fireEvent.click(screen.getByRole('button', { name: 'Record victory' }))
  fireEvent.click(screen.getByRole('button', { name: 'Recall victory' }))
  expect(state().armors![0].namedArmorVictories).toEqual([])
  expect(resistances(state(), entries)).toContainEqual(expect.objectContaining({ damage: 'Precision', value: 20 }))
  expect(screen.getByRole('button', { name: 'Reset 1-minute cooldown' })).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'End victory resistance' }))
  expect(resistances(state(), entries)).not.toContainEqual(expect.objectContaining({ damage: 'Precision' }))
})

it('does not retrieve a stored weapon into more hands than are available', () => {
  onTestFinished(cleanup)
  const weapons: ContentEntry[] = [
    { id: 'dagger', name: 'Dagger', kind: 'weapon', systems: ['pf2e'], source: 'official',
      level: 0, traits: [], description: '', data: { hands: 1, bulk: 'L' }, effects: [], updatedAt: 0 },
    { id: 'greatsword', name: 'Greatsword', kind: 'weapon', systems: ['pf2e'], source: 'official',
      level: 0, traits: [], description: '', data: { hands: 2, bulk: 1 }, effects: [], updatedAt: 0 },
  ]
  render(<Harness catalog={[...entries, ...weapons]} initial={{ ...character,
    weapons: [{ id: 'dagger', name: 'Dagger', potency: 0, striking: 0, runes: [], handsHeld: 1 }],
    armors: [own('Vernai Shell', { namedArmorStored: [{ kind: 'weapon',
      item: { id: 'greatsword', name: 'Greatsword', potency: 0, striking: 0, runes: [], handsHeld: 2 } }] })],
  }} />)
  const retrieve = screen.getByRole('button', { name: 'Retrieve Greatsword' })
  expect(retrieve.hasAttribute('disabled')).toBe(true)
  fireEvent.click(retrieve)
  expect(state().weapons).toHaveLength(1)
  expect(state().armors![0].namedArmorStored).toHaveLength(1)
  expect(armorContentsRemovalChange(state(), state().armors![0]).weapons)
    .toContainEqual(expect.objectContaining({ name: 'Greatsword', handsHeld: 2, stowed: true }))
})

it('tracks daily activation use and provides fixed-rank item spells for inherited and graded armor', () => {
  onTestFinished(cleanup)
  const previous = getSettings().innateAutoHeighten
  onTestFinished(() => updateSettings({ innateAutoHeighten: previous }))
  updateSettings({ innateAutoHeighten: false })
  const low = { ...character, level: 1 }
  const high = { ...character, level: 18 }
  render(<Harness initial={{ ...low, armors: [own("Hero's Plate")] }} />)
  fireEvent.click(screen.getByRole('button', { name: "Activate Personal Legend: Hero's Full Plate" }))
  expect(additionalArmorHeroism(state())).toMatchObject({ value: 1 })
  expect(savingThrowBreakdown(state(), entries, 'Will').total)
    .toBe(savingThrowBreakdown(low, entries, 'Will').total + 1)
  fireEvent.click(screen.getByRole('button', { name: "End Personal Legend: Hero's Full Plate" }))
  expect(screen.getByRole('button', { name: "Activate Personal Legend: Hero's Full Plate" }).hasAttribute('disabled')).toBe(true)
  const grant = itemSpells(state(), entries).find(spell => spell.name === 'Heroism')!
  expect(state().itemSpellUses?.[grant.usageKey]).toEqual([0])
  fireEvent.click(screen.getByRole('button', { name: "Restore Personal Legend use: Hero's Full Plate" }))
  expect(state().itemSpellUses?.[grant.usageKey]).toEqual([])
  expect(screen.getByRole('button', { name: "Activate Personal Legend: Hero's Full Plate" }).hasAttribute('disabled')).toBe(false)
  for (const [source, spell, rank] of [
    ["Hero's Plate", 'Heroism', 3], ["Greater Hero's Plate", 'Heroism', 3],
    ['Canopy Bulwark', 'Haste', 3], ["Faerie Queen's Bower", 'Safe Passage', 4],
  ] as const) {
    expect(itemSpells({ ...low, armors: [own(source)] }, entries), source)
      .toContainEqual(expect.objectContaining({ name: spell, rank }))
  }
  expect(itemSpells({ ...high, armors: [own("Hero's Plate")] }, entries))
    .toContainEqual(expect.objectContaining({ name: 'Heroism', rank: 6 }))
})

it('respects spell-panel usage when activating armor abilities', () => {
  onTestFinished(cleanup)
  const c = { ...character, armors: [own("Hero's Plate")] }
  const grant = itemSpells(c, entries).find(spell => spell.name === 'Heroism')!
  render(<Harness initial={{ ...c, itemSpellUses: { [grant.usageKey]: [0] } }} />)
  expect(screen.getByRole('button', { name: "Activate Personal Legend: Hero's Full Plate" }).hasAttribute('disabled')).toBe(true)
  expect(additionalArmorHeroism(state())).toBeUndefined()
})

it('limits holy wearer drained curse to worn Unholy armor and grants Deep Dive only while active', () => {
  const holy: Character = { ...character, sanctification: 'Holy', armors: [own('Unholy Plate')] }
  expect(conditionValue(holy, 'drained')).toBe(2)
  expect(conditionValue({ ...holy, armors: [own('Unholy Plate', { worn: false }), otherArmor] }, 'drained')).toBe(0)
  const diving = { ...character, armors: [own('Deep Sea Plate', { namedArmorActive: ['Deep Dive'] })] }
  const movements = movementSpeeds(diving, entries)
  expect(movements.find(speed => speed.name === 'Swim')?.feet)
    .toBe(Math.floor(movements.find(speed => speed.name === 'Land')!.feet / 2))
})

it('does not apply saved armor effects when attached granted armor is worn', () => {
  const c: Character = { ...character, ancestry: 'Automaton',
    feats: [{ name: 'Reinforced Chassis', type: 'Ancestry Feat', level: 1 }],
    armors: [own("Hero's Plate", { worn: false, namedArmorActive: ['Personal Legend'] })] }
  expect(ownedArmors(c, entries).find(armor => armor.worn)?.name).toBe('Reinforced Chassis')
  expect(savingThrowBreakdown(c, entries, 'Will').parts.map(part => part.label))
    .not.toContain("Hero's Full Plate: Personal Legend (status)")
  expect(conditionValue({ ...c, sanctification: 'Holy', armors: [own('Unholy Plate', { worn: false })] }, 'drained')).toBe(0)
})
