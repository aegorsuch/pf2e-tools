// @vitest-environment jsdom
import { expect, it, onTestFinished, vi } from 'vitest'
import { act, useState, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { mapAonHits } from './aon'
import { additionalArmorHeroism, additionalArmorName, additionalArmorSkillNotes, armorContentsRemovalChange, isAdditionalArmor } from './additionalArmor'
import { armorClass, armorEntry, armorSaveBonus, conditionValue, gearPickerEntries, movementSpeeds, oakenResilience, ownedArmors, propertyRunes, resistances, savingThrowBreakdown } from './builder'
import { makeNamedArmorEntries, namedArmorAbilities } from './namedArmor'
import { SpecificArmorAbilities } from './SpecificArmorAbilities'
import { getSettings, updateSettings } from './settings'
import { itemSpells } from './itemSpells'
import { specificMagicItemName } from './equipmentGroups'
import type { Character, ContentEntry, OwnedArmor } from './types'
import snapshot from '../public/data/aon-pf2e.json?raw'

const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
const entries = mapAonHits(hits.filter(hit => isAdditionalArmor(String(hit._source?.name))
  || hit._source?.category === 'armor'
  || ['Invisibility', 'Assisting', 'Ready', 'Fortification', 'Haste', 'Heroism', 'Sanctuary', 'Water Walk', 'Translocate',
    'Safe Passage', 'Death Knell', 'Illusory Disguise', 'Oaken Resilience', 'Speak with Plants'].includes(String(hit._source?.name))), 'pf2e')
const character: Character = {
  id: 'additional-armor', systems: ['pf2e'], name: 'Armor', level: 20,
  abilities: { str: 18, dex: 16, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const own = (name: string, patch: Partial<OwnedArmor> = {}): OwnedArmor =>
  ({ id: 'armor', name, potency: 0, resilient: 0, runes: [], worn: true, ...patch })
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
  for (const name of ["Autumn's Embrace", "Greater Hero's Plate", 'Dragonplate Full Plate (Arcane)',
    'Tales in Timber (Greater)', 'Vernai Shell']) {
    const armor = armorEntry(character, entries, name)!
    expect(specificMagicItemName(armor)).toBe(armor.name)
  }
})

it('uses selected grade fundamentals and price without borrowing higher-tier benefits', () => {
  for (const [source, potency, resilient, price] of [
    ["Hero's Plate", 1, 1, 100000], ["Greater Hero's Plate", 2, 2, 2250000],
    ['Plate of Yled', 1, 0, 25000], ['Plate of Yled (Greater Graveknight Plate)', 1, 1, 41500],
    ['Plate of Yled (Major Graveknight Plate)', 2, 1, 116000], ['Plate of Yled (True Graveknight Plate)', 2, 2, 360000],
    ['Victory Plate', 1, 1, 67500], ['Victory Plate (Greater)', 2, 2, 550000],
    ['Tales in Timber', 1, 1, 100000], ['Tales in Timber (Greater)', 2, 1, 280000],
    ['Tales in Timber (Major)', 2, 2, 2200000], ['Tulgey Wood Breastplate', 1, 0, 25000],
    ['Tulgey Wood Breastplate (Greater)', 2, 1, 200000],
  ] as const) {
    const armor = armorEntry(character, entries, source)!
    expect(armor, source).toMatchObject({ data: { named_armor_potency: potency, named_armor_resilient: resilient, price } })
    expect(ownedArmors({ ...character, armors: [own(source)] }, entries)[0], source).toMatchObject({ potency, resilient })
    expect(namedArmorAbilities(armor).some(ability => ability.name !== 'Summary'), source).toBe(true)
  }
  const base = armorEntry(character, entries, 'Tales in Timber')!
  expect(base.description).not.toContain('6th rank')
  expect(base.description).not.toContain('item bonus to Nature checks is +3')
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
  const hero = { ...character, armors: [own("Hero's Plate")] }
  expect(resistances(hero, entries)).toContainEqual({ damage: 'Mental', value: 5, source: "Hero's Full Plate" })
  expect(resistances({ ...hero, armors: [own("Hero's Plate", { worn: false })] }, entries)).not.toContainEqual(expect.objectContaining({ damage: 'Mental' }))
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
  render(<Harness initial={{ ...character, armors: [own('Victory Plate (Greater)')] }} />)
  fireEvent.change(screen.getByLabelText('Record victory damage type'), { target: { value: 'precision' } })
  fireEvent.change(screen.getByLabelText('Defeated creature level'), { target: { value: '14' } })
  expect(screen.getByRole('button', { name: 'Record victory' }).hasAttribute('disabled')).toBe(true)
  fireEvent.change(screen.getByLabelText('Defeated creature level'), { target: { value: '15' } })
  fireEvent.click(screen.getByRole('button', { name: 'Record victory' }))
  fireEvent.click(screen.getByRole('button', { name: 'Recall victory' }))
  expect(state().armors![0].namedArmorVictories).toEqual([])
  expect(resistances(state(), entries)).toContainEqual(expect.objectContaining({ damage: 'Precision', value: 20 }))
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
  render(<Harness initial={{ ...character, armors: [own("Hero's Plate")] }} />)
  fireEvent.click(screen.getByRole('button', { name: "Activate Personal Legend: Hero's Full Plate" }))
  expect(additionalArmorHeroism(state())).toMatchObject({ value: 1 })
  expect(savingThrowBreakdown(state(), entries, 'Will').total)
    .toBe(savingThrowBreakdown(character, entries, 'Will').total + 2)
  fireEvent.click(screen.getByRole('button', { name: "End Personal Legend: Hero's Full Plate" }))
  expect(screen.getByRole('button', { name: "Activate Personal Legend: Hero's Full Plate" }).hasAttribute('disabled')).toBe(true)
  const grant = itemSpells(state(), entries).find(spell => spell.name === 'Heroism')!
  expect(state().itemSpellUses?.[grant.usageKey]).toEqual([0])
  fireEvent.click(screen.getByRole('button', { name: "Restore Personal Legend use: Hero's Full Plate" }))
  expect(state().itemSpellUses?.[grant.usageKey]).toEqual([])
  expect(screen.getByRole('button', { name: "Activate Personal Legend: Hero's Full Plate" }).hasAttribute('disabled')).toBe(false)
  for (const [source, spell, rank] of [
    ["Hero's Plate", 'Heroism', 3], ["Greater Hero's Plate", 'Heroism', 6],
    ['Canopy Bulwark', 'Haste', 3], ["Faerie Queen's Bower", 'Safe Passage', 4],
  ] as const) {
    expect(itemSpells({ ...character, armors: [own(source)] }, entries), source)
      .toContainEqual(expect.objectContaining({ name: spell, rank }))
  }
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
  expect(conditionValue({ ...holy, armors: [own('Unholy Plate', { worn: false })] }, 'drained')).toBe(0)
  const diving = { ...character, armors: [own('Deep Sea Plate', { namedArmorActive: ['Deep Dive'] })] }
  const movements = movementSpeeds(diving, entries)
  expect(movements.find(speed => speed.name === 'Swim')?.feet)
    .toBe(Math.floor(movements.find(speed => speed.name === 'Land')!.feet / 2))
})
