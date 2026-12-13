// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { CharacterBuilder, ClassPick, HeritagePick, ShoantiEmblemSlot } from './CharacterBuilder'
import { FeatSlots } from './FeatSlots'
import { ArmorList, ArmorUpgrades, Augmentations, BombCards, ShieldSummary, WeaponList } from './GearSection'
import { armorClass, plannedSlots, spellActiveChange } from './builder'
import { StatusesContent, StatusesSummary } from './StatusesSection'
import * as statuses from './StatusesSection'
import { SkillsSection } from './SkillsSection'
import type { Character, ContentEntry, EnergizedSpikesEnergy } from './types'
import { mapAonHits } from './aon'
import { withUpgradedGradedGear } from './gradedItems'
import { makeNamedWeaponEntries } from './namedWeapons'
import { getSettings, updateSettings } from './settings'
import { db } from './db'
import pf2eSnapshot from '../public/data/aon-pf2e.json?raw'

it('stops retrying failed automatic updates until the user retries', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const gadget: ContentEntry = { id: 'stray-gadget', name: 'Stray Gadget', kind: 'item', level: 1, traits: ['Gadget'],
    systems: ['pf2e'], source: 'official', description: '', data: {}, effects: [], updatedAt: 0 }
  const c: Character = { id: 'failed-migration', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: gadget.name, qty: 1 }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const transaction = vi.spyOn(db, 'transaction').mockRejectedValue(new Error('Storage unavailable'))
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const catalog = [gadget]
  const render = () => root.render(<CharacterBuilder character={c} catalog={catalog} onClose={() => {}} />)
  try {
    await act(async () => render())
    expect(transaction).toHaveBeenCalledTimes(1)
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('Could not update character: Storage unavailable')
    await act(async () => render())
    expect(transaction).toHaveBeenCalledTimes(1)
    const retry = [...container.querySelectorAll('button')].find(button => button.textContent === 'Retry')!
    await act(async () => retry.click())
    expect(transaction).toHaveBeenCalledTimes(2)
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('Storage unavailable')
  } finally {
    await act(async () => root.unmount())
    transaction.mockRestore()
    container.remove()
    vi.unstubAllGlobals()
  }
})

it.each([
  ['Wizard', 'pf2e'],
  ['Technomancer', 'sf2e'],
] as const)('reuses %s catalog indexes when reopening a sheet', (className, system) => {
  let nameReads = 0
  const entry: ContentEntry = { id: 'catalog-index-sentinel', kind: 'item', systems: [system], source: 'official',
    get name() { nameReads++; return 'Catalog Index Sentinel' }, level: 0, traits: [], description: '', data: {}, effects: [], updatedAt: 0 }
  const catalog = [entry]
  const c: Character = { id: 'catalog-index', name: 'Test', systems: [system], level: 15, className,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (entries: ContentEntry[]) => renderToStaticMarkup(
    <CharacterBuilder character={{ ...c }} catalog={entries} onClose={() => {}} />)
  render(catalog)
  const firstReads = nameReads
  nameReads = 0
  render(catalog)
  const cachedReads = nameReads
  expect(cachedReads).toBeLessThan(firstReads)
  nameReads = 0
  render([...catalog])
  expect(nameReads).toBeGreaterThan(cachedReads)
})

it('adds esoterica directly in counted Talismans and Scrolls sections without Formulae or Crafted Items wrappers', async () => {
  const talisman: ContentEntry = { id: 'jade-cat', name: 'Jade Cat', kind: 'item', level: 2, traits: ['Talisman'],
    systems: ['pf2e'], source: 'official', description: '', data: { sourceBook: 'GM Core' }, effects: [], updatedAt: 0 }
  const spell: ContentEntry = { ...talisman, id: 'fear', name: 'Fear', kind: 'spell', level: 1, traits: [] }
  const tattoo: ContentEntry = { ...talisman, id: 'tattoo', name: 'Test Tattoo', traits: ['Tattoo'],
    data: { item_category: 'Tattoos' } }
  const gadget: ContentEntry = { ...talisman, id: 'gadget', name: 'Test Gadget', traits: ['Gadget'] }
  const c: Character = { id: 'prepared-sections', name: 'Test', systems: ['pf2e'], className: 'Thaumaturge', level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 18 },
    feats: [
      { name: 'Talisman Esoterica', type: 'Class Feat', level: 2 },
      { name: 'Elaborate Talisman Esoterica', type: 'Class Feat', level: 8 },
      { name: 'Elaborate Talisman Esoterica', type: 'Class Feat', level: 14 },
      { name: 'Scroll Esoterica', type: 'Class Feat', level: 6 },
      { name: 'Elaborate Scroll Esoterica', type: 'Class Feat', level: 12 },
      { name: 'Grand Scroll Esoterica', type: 'Class Feat', level: 18 },
    ], equipment: [{ name: tattoo.name, qty: 1 }, { name: gadget.name, qty: 1 }], dailyCrafting: { 'test gadget': 1 },
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    dailyItemPreparations: {
      'talisman-esoterica': [{ entryId: talisman.id, name: talisman.name, quantity: 1, remaining: 1 }],
      'scroll-esoterica': [{ entryId: spell.id, name: spell.name, rank: 1, quantity: 1, remaining: 1 }],
    } }
  const sheetElement = (character: Character) => <CharacterBuilder character={character}
    catalog={[talisman, spell, tattoo, gadget]} onClose={() => {}} />
  const render = (character: Character) => renderToStaticMarkup(sheetElement(character))
  const html = render(c)
  expect(html).toContain('<strong>Talismans</strong><span>1/6 Prepared</span>')
  expect(html).toContain('<strong>Scrolls</strong><span>1/7 Prepared</span>')
  expect(html).not.toContain('<strong>Crafted Items</strong>')
  expect(html).not.toContain('<strong>Formulae</strong>')
  expect(html.indexOf('<strong>Talismans</strong>')).toBeLessThan(html.indexOf('<strong>Tattoos</strong>'))
  expect(html.indexOf('<strong>Gadgets</strong>')).toBeLessThan(html.indexOf('<strong>General Feats</strong>'))
  const empty = render({ ...c, dailyItemPreparations: {} })
  expect(empty).toContain('<strong>Talismans</strong><span>0/6 Prepared</span>')
  expect(empty).toContain('<strong>Scrolls</strong><span>0/7 Prepared</span>')
  const sheet = document.createElement('div')
  sheet.innerHTML = empty
  expect(sheet.querySelector('button[aria-label="Add talisman"]')).toBeNull()
  expect(sheet.querySelector('button[aria-label="Add scroll"]')).toBeNull()
  expect(empty).not.toContain('<strong>Formulae</strong>')
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(sheetElement(c)))
    const scrolls = [...container.querySelectorAll('details')].find(details =>
      details.querySelector(':scope > summary > strong')?.textContent === 'Scrolls')!
    expect(scrolls.querySelector('summary button[aria-label="Add scroll"]')).toBeNull()
    await act(async () => { scrolls.open = true; scrolls.dispatchEvent(new Event('toggle')) })
    const add = scrolls.querySelector<HTMLButtonElement>('button[aria-label="Add scroll"]')!
    expect(add.textContent).toBe('+')
    expect([...scrolls.querySelectorAll('button')].filter(button => button.textContent === '+')).toHaveLength(1)
    expect(scrolls.querySelector('button[aria-label="Add Scrolls"]')).toBeNull()
    const remove = scrolls.querySelector('button[aria-label^="Remove prepared scroll"]')!
    expect(remove.compareDocumentPosition(add) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(scrolls.querySelector('button[aria-label^="Cast crafted"]')).toBeNull()
    const talismans = [...container.querySelectorAll('details')].find(details =>
      details.querySelector(':scope > summary > strong')?.textContent === 'Talismans')!
    expect(talismans.querySelector('summary button[aria-label="Add talisman"]')).toBeNull()
    await act(async () => { talismans.open = true; talismans.dispatchEvent(new Event('toggle')) })
    const addTalisman = talismans.querySelector<HTMLButtonElement>('button[aria-label="Add talisman"]')!
    expect(addTalisman.textContent).toBe('+')
    expect(talismans.querySelector('.daily-talisman-row')!
      .compareDocumentPosition(addTalisman) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await act(async () => root.render(sheetElement({ ...c, dailyItemPreparations: {} })))
    expect(scrolls.querySelector('button[aria-label="Add scroll"]')?.textContent).toBe('+')
    expect(talismans.querySelector('button[aria-label="Add talisman"]')?.textContent).toBe('+')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('shows shield name, effective HP and controls in the collapsed outer section', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = { id: 'shield-summary', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    shield: { id: 'scale', name: 'Scale of Igroon', hp: 160, hardness: 20, damage: 6, raised: false } }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<CharacterBuilder character={c} catalog={[]} onClose={() => {}} />))
    const section = [...container.querySelectorAll('details')].find(details =>
      details.querySelector(':scope > summary > strong')?.textContent === 'Shield')!
    const summary = section.querySelector(':scope > summary')!
    expect(section.open).toBe(false)
    expect(summary.textContent).toContain('Scale of Igroon Shield 154/160')
    expect(summary.querySelector('[aria-label="Equipped Scale of Igroon (header)"]')).not.toBeNull()
    expect(summary.querySelector('[aria-label="Raise Scale of Igroon (header)"]')).not.toBeNull()
    expect(section.querySelector('.character-section-content')).toBeNull()
    await act(async () => { section.open = true; section.dispatchEvent(new Event('toggle')) })
    expect(section.querySelectorAll('input[aria-label^="Equipped "]')).toHaveLength(1)
    expect(section.querySelector('.gear-card > header')).toBeNull()
    expect(section.querySelector('select[aria-label="Attached weapon: Scale of Igroon"]')).not.toBeNull()
    expect(section.textContent).not.toContain('Attached weapon')
    await act(async () => root.render(<CharacterBuilder character={{ ...c, shield: { ...c.shield!, damage: 0 } }}
      catalog={[]} onClose={() => {}} />))
    expect(summary.textContent).toContain('Scale of Igroon Shield 160/160')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('equips and raises shields from the header without opening their section', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let saved: Character = { id: 'shield-controls', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    shield: { id: 'scale', name: 'Scale of Igroon', hp: 160, hardness: 20, damage: 0, raised: false, equipped: false } }
  function Harness() {
    const [c, setCharacter] = useState(saved)
    const save = (patch: Partial<Character>) => { saved = { ...c, ...patch }; setCharacter(saved) }
    return <details><ShieldSummary c={c} entries={[]} save={save} />
      <ArmorList c={c} entries={[]} save={save} part="shield" hideSummaryShieldHeader /></details>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    const section = container.querySelector('details')!
    const equip = section.querySelector<HTMLInputElement>('[aria-label="Equipped Scale of Igroon (header)"]')!
    const raise = section.querySelector<HTMLInputElement>('[aria-label="Raise Scale of Igroon (header)"]')!
    expect(raise.disabled).toBe(true)
    await act(async () => equip.click())
    expect(saved.shield?.equipped).toBe(true)
    expect(raise.disabled).toBe(false)
    expect(section.open).toBe(false)
    await act(async () => raise.click())
    expect(saved.shield?.raised).toBe(true)
    expect(raise.checked).toBe(true)
    expect(section.open).toBe(false)
    await act(async () => equip.click())
    expect(saved.shield?.equipped).toBe(false)
    expect(raise.disabled).toBe(true)
    expect(raise.checked).toBe(false)
    expect(section.open).toBe(false)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('loads offense weapon and rune descriptions only when opened and refreshes closed descriptions', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const originalShowModal = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal')
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const c: Character = { id: 'offense-dialogs', name: 'Test', systems: ['pf2e'], level: 8,
    abilities: { str: 14, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'sword', name: 'Longsword', potency: 1, striking: 1, runes: ['Flaming'] }] }
  const sword: ContentEntry = { id: 'sword', name: 'Longsword', kind: 'weapon', systems: ['pf2e'],
    source: 'official', level: 0, traits: [], description: 'Sword rules.', data: { weapon_category: 'Martial', damage: '1d8 slashing' },
    effects: [], updatedAt: 0 }
  const rune: ContentEntry = { ...sword, id: 'flaming', name: 'Flaming', kind: 'item', level: 8,
    description: 'Original flaming rune rules.', data: { item_subcategory: 'Weapon Property Runes' } }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = (entry: ContentEntry) => act(async () => root.render(
    <WeaponList c={c} entries={[sword, entry]} save={() => {}} displayOnly />))
  try {
    await render(rune)
    const weaponName = [...container.querySelectorAll<HTMLButtonElement>('.weapon-offense-header .equipment-name')]
      .find(button => button.textContent === 'Longsword')!
    const runeName = () => [...container.querySelectorAll<HTMLButtonElement>('.gear-runes .rune > button')]
      .find(button => button.textContent === 'Flaming')!
    expect(weaponName.parentElement?.querySelector('dialog')).toBeNull()
    expect(runeName().parentElement?.querySelector('dialog')).toBeNull()
    await act(async () => weaponName.click())
    const weaponDialog = weaponName.parentElement!.querySelector('dialog')!
    expect(weaponDialog.open).toBe(true)
    expect(weaponDialog.textContent).toContain('Sword rules.')
    await act(async () => weaponDialog.dispatchEvent(new Event('close')))
    expect(weaponName.parentElement?.querySelector('dialog')).toBeNull()
    await act(async () => runeName().click())
    const runeDialog = runeName().parentElement!.querySelector('dialog')!
    expect(runeDialog.open).toBe(true)
    expect(runeDialog.textContent).toContain('Original flaming rune rules.')
    expect(document.activeElement).toBe(runeDialog.querySelector('h4'))
    await act(async () => runeDialog.dispatchEvent(new Event('close')))
    await render({ ...rune, description: 'Updated flaming rune rules.' })
    expect(runeName().parentElement?.querySelector('dialog')).toBeNull()
    await act(async () => runeName().click())
    expect(runeName().parentElement?.querySelector('dialog')?.textContent).toContain('Updated flaming rune rules.')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    if (originalShowModal) Object.defineProperty(HTMLDialogElement.prototype, 'showModal', originalShowModal)
    else Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.unstubAllGlobals()
  }
})

it('shows the Shoanti emblem matching Quah Bond as a button without a selector', () => {
  const previous = getSettings().shoantiUnifyingEmblem
  updateSettings({ shoantiUnifyingEmblem: true })
  try {
    const c: Character = { id: 'shoanti', name: 'Test', systems: ['pf2e'], level: 1, ethnicity: 'Shoanti',
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      feats: [{ name: 'Quah Bond', type: 'Ancestry Feat', level: 1, choice: 'Sklar-Quah' }], equipment: [], lores: [],
      languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
    const markup = renderToStaticMarkup(<ShoantiEmblemSlot c={c} entries={[]} save={() => {}} />)
    expect(markup).toContain('Unifying Emblem (Sklar-Quah)')
    expect(markup).not.toContain('<select')
    expect(renderToStaticMarkup(<ShoantiEmblemSlot c={{ ...c, feats: [] }} entries={[]} save={() => {}} />)).toBe('')
  } finally { updateSettings({ shoantiUnifyingEmblem: previous }) }
})

it('rolls weapon and rune damage together without opening the equipment card', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const c: Character = { id: 'roller', name: 'Test', systems: ['pf2e'], level: 1, className: 'Fighter',
    abilities: { str: 14, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], equipment: [], lores: [],
    languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'sword', name: 'Longsword', potency: 0, striking: 0, runes: ['Flaming', 'Serrating', 'Wounding'] }] }
  const sword: ContentEntry = { id: 'sword', name: 'Longsword', kind: 'weapon', systems: ['pf2e'],
    source: 'official', level: 0, traits: [], description: '', data: { weapon_category: 'Martial', damage: '1d8 slashing' },
    effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<WeaponList c={c} entries={[sword]} save={() => {}} />))
    const roll = container.querySelector<HTMLButtonElement>('button[aria-label="Roll Longsword: Damage"]')!
    const formula = roll.textContent
    expect(formula).toBe('Melee Damage 1d8+1d4+2 Slashing + 1d6 Fire + 1d6 Persistent Bleed')
    const card = roll.closest('details')!
    card.open = false
    expect(card.open).toBe(false)
    const attack = container.querySelector<HTMLButtonElement>('button[aria-label="Roll Longsword attack"]')!
    expect(attack.textContent).toBe('Melee Attack +2/-3/-8')
    expect(attack.closest('small')?.querySelector('br')?.nextElementSibling?.contains(roll)).toBe(true)
    await act(async () => attack.click())
    expect(attack.textContent).toBe('Melee Attack 3/-2/-7 (d20 1)')
    expect(card.open).toBe(false)
    await act(async () => attack.click())
    expect(attack.textContent).toBe('Melee Attack +2/-3/-8')
    for (const [random, expected] of [[0.05, '4/-1/-6'], [0.9, '21/16/11']] as const) {
      vi.mocked(Math.random).mockReturnValue(random)
      await act(async () => attack.click())
      expect(attack.textContent).toBe(`Melee Attack ${expected}`)
      await act(async () => attack.click())
    }
    vi.mocked(Math.random).mockReturnValue(0.999)
    await act(async () => attack.click())
    expect(attack.textContent).toBe('Melee Attack 22/17/12 (d20 20)')
    await act(async () => attack.click())
    vi.mocked(Math.random).mockReturnValue(0)
    const damageClick = new MouseEvent('click', { bubbles: true, cancelable: true })
    await act(async () => { roll.dispatchEvent(damageClick) })
    expect(damageClick.defaultPrevented).toBe(true)
    expect(roll.textContent?.trim()).toBe('Melee Damage 4 Slashing + 1 Fire + 1 Persistent Bleed')
    expect(roll.getAttribute('aria-label')).toBe('Hide Longsword: Damage result')
    expect(card.open).toBe(false)
    expect(container.querySelector('button[aria-label="Roll Longsword: Flaming"]')).toBeNull()
    await act(async () => roll.click())
    expect(roll.textContent).toBe(formula)
    await act(async () => root.render(<WeaponList c={{ ...c, abilities: { ...c.abilities, str: 6 } }}
      entries={[sword]} save={() => {}} />))
    await act(async () => roll.click())
    expect(roll.textContent).toContain('1 Slashing')
    await act(async () => roll.click())
    const ranger: Character = { ...c, className: 'Ranger', feats: [
      { name: 'Initiate Warden', type: 'Class Feat', level: 1, choice: 'Gravity Weapon' },
    ], weapons: [{ ...c.weapons![0], runes: [] }], ...spellActiveChange(c, 'Gravity Weapon', true) }
    await act(async () => root.render(<WeaponList c={ranger} entries={[sword]} save={() => {}} />))
    await act(async () => roll.click())
    expect(roll.textContent?.trim()).toBe('Melee Damage 5 Slashing')
    await act(async () => roll.click())
    const torch: Character = { ...c, weapons: [{ ...c.weapons![0], striking: 3 }],
      feats: [{ name: 'Torch Goblin', type: 'Ancestry Feat', level: 1 }],
      activeFeatEffects: ['Torch Goblin'] }
    await act(async () => root.render(<WeaponList c={torch} entries={[sword]} save={() => {}} />))
    expect(roll.textContent).toContain('1d6+4 Fire')
    await act(async () => roll.click())
    expect(roll.textContent?.trim()).toBe('Melee Damage 7 Slashing + 5 Fire + 1 Persistent Bleed')
    expect(roll.closest('small')?.querySelector('[aria-label="Torch Goblin note"]')).toBeNull()
    await act(async () => roll.click())
    const maul: ContentEntry = { ...sword, id: 'maul', name: 'Maul', data: { weapon_category: 'Martial', damage: '1d8 bludgeoning' } }
    const maulUser: Character = { ...c, weapons: [{ ...c.weapons![0], name: 'Maul', runes: ['Shockwave'] }] }
    await act(async () => root.render(<WeaponList c={maulUser} entries={[maul]} save={() => {}} />))
    const maulRoll = container.querySelector<HTMLButtonElement>('button[aria-label="Roll Maul: Damage"]')!
    expect(maulRoll.textContent).toBe('Melee Damage 1d8+3 Bludgeoning (Target) + 1 Bludgeoning (Splash)')
    await act(async () => maulRoll.click())
    expect(maulRoll.textContent?.trim()).toBe('Melee Damage 4 Bludgeoning (Target) + 1 Bludgeoning (Splash)')
    await act(async () => maulRoll.click())
    const elemental: Character = { ...torch, weapons: [{ ...torch.weapons![0],
      runes: ['Ashen (Greater)', 'Flaming (Greater)', 'Frost', 'Wounding'] }] }
    await act(async () => root.render(<WeaponList c={elemental} entries={[sword]} save={() => {}} />))
    const elementalRoll = container.querySelector<HTMLButtonElement>('button[aria-label="Roll Longsword: Damage"]')!
    expect(elementalRoll.textContent).toBe('Melee Damage 4d8+2 Slashing + 1d6 Cold + 1d6+4 Fire + 1d8 Persistent Fire + 1d6 Persistent Bleed')
    await act(async () => elementalRoll.click())
    expect(elementalRoll.textContent?.trim()).toBe('Melee Damage 6 Slashing + 1 Cold + 5 Fire + 1 Persistent Fire + 1 Persistent Bleed')
    await act(async () => elementalRoll.click())
    expect(elementalRoll.textContent).toContain('1d6 Cold + 1d6+4 Fire + 1d8 Persistent Fire')
    const spirit: Character = { ...c, level: 20, weapons: [{ ...c.weapons![0], runes: ['Astral (Greater)', 'Holy'] }] }
    await act(async () => root.render(<WeaponList c={spirit} entries={[sword]} save={() => {}} />))
    expect(elementalRoll.textContent).toContain('1d4+1d6 Spirit')
    await act(async () => elementalRoll.click())
    expect(elementalRoll.textContent?.trim()).toBe('Melee Damage 6 Slashing + 2 Spirit')
    await act(async () => elementalRoll.click())
    const force: Character = { ...torch, weapons: [{ ...torch.weapons![0],
      runes: ['Ashen (Greater)', 'Flaming (Greater)', 'Impactful', 'Wounding'] }] }
    await act(async () => root.render(<WeaponList c={force} entries={[sword]} save={() => {}} />))
    expect(elementalRoll.textContent).toBe('Melee Damage 4d8+2 Slashing + 1d6+4 Fire + 1d6 Force + 1d8 Persistent Fire + 1d6 Persistent Bleed')
    await act(async () => elementalRoll.click())
    expect(elementalRoll.textContent?.trim()).toBe('Melee Damage 6 Slashing + 5 Fire + 1 Force + 1 Persistent Fire + 1 Persistent Bleed')
    await act(async () => elementalRoll.click())
    const reversed: Character = { ...force, weapons: [{ ...force.weapons![0], runes: [...force.weapons![0].runes].reverse() }] }
    await act(async () => root.render(<WeaponList c={reversed} entries={[sword]} save={() => {}} />))
    const reversedFormula = elementalRoll.textContent ?? ''
    expect(reversedFormula.indexOf('Force')).toBeLessThan(reversedFormula.indexOf('Persistent Fire'))
    await act(async () => elementalRoll.click())
    const reversedResult = elementalRoll.textContent ?? ''
    expect(reversedResult.indexOf('Force')).toBeLessThan(reversedResult.indexOf('Persistent Fire'))
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('shows a natural 19 only when the attack has a critical-on-19 effect', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0.9)
  const previous = getSettings().automaticSfWeaponUpgrades
  updateSettings({ automaticSfWeaponUpgrades: true })
  const c: Character = { id: 'critical', name: 'Test', systems: ['pf2e'], level: 20, className: 'Fighter',
    abilities: { str: 14, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], equipment: [], lores: [],
    languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'sword', name: 'Longsword', potency: 0, striking: 0, runes: [] }] }
  const sword: ContentEntry = { id: 'sword', name: 'Longsword', kind: 'weapon', systems: ['pf2e'],
    source: 'official', level: 0, traits: [], description: '', data: { weapon_category: 'Martial', damage: '1d8 slashing' },
    effects: [], updatedAt: 0 }
  const fighter: ContentEntry = { ...sword, id: 'fighter', name: 'Fighter', kind: 'class',
    data: { attack_proficiency: 'Legendary in martial weapons' } }
  const pistol: ContentEntry = { ...sword, id: 'pistol', name: 'Pistol',
    data: { ...sword.data, weapon_type: 'Ranged', weapon_group: 'Firearm', range: 30, damage: '1d6 piercing' } }
  const hammer: ContentEntry = { ...sword, id: 'hammer', name: 'Hammer', data: { ...sword.data, damage: '1d6 bludgeoning' } }
  const quasar: ContentEntry = { ...sword, id: 'quasar', name: 'Quasar', kind: 'item', systems: ['sf2e'], level: 13,
    data: { item_subcategory: 'Orbital Crystal' } }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    const check = async (character: Character, entries: ContentEntry[], label: string, shown: boolean) => {
      await act(async () => root.render(<WeaponList c={character} entries={entries} save={() => {}} displayOnly />))
      const attack = container.querySelector<HTMLButtonElement>(`button[aria-label="Roll ${label} attack"]`)!
      expect(attack).toBeTruthy()
      await act(async () => attack.click())
      expect(attack.textContent?.includes('(d20 19)')).toBe(shown)
      await act(async () => attack.click())
    }
    await check(c, [sword, fighter], 'Longsword', false)
    await check({ ...c, weapons: [{ ...c.weapons![0], runes: ['Keen'] }] }, [sword, fighter], 'Longsword', true)
    await check({ ...c, weapons: [{ ...c.weapons![0], name: hammer.name, runes: ['Keen'] }] }, [hammer, fighter], 'Hammer', false)
    await check({ ...c, feats: [{ name: 'Savage Critical', type: 'Class Feat', level: 18 }] }, [sword, fighter], 'Longsword', true)
    const piercing = { ...c, feats: [{ name: 'Piercing Critical', type: 'Class Feat', level: 18 }] }
    await check(piercing, [sword, fighter], 'Longsword', false)
    await check({ ...piercing, weapons: [{ ...c.weapons![0], name: pistol.name }] }, [pistol, fighter], 'Pistol', true)
    await check({ ...piercing, level: 17, weapons: [{ ...c.weapons![0], name: pistol.name }] }, [pistol, fighter], 'Pistol', false)
    await check({ ...c, className: 'Solarian', systems: ['sf2e'], level: 13, weapons: [] },
      [quasar], 'Solar Weapon', true)
    updateSettings({ automaticSfWeaponUpgrades: false })
    await check({ ...c, className: 'Solarian', systems: ['sf2e'], level: 13, weapons: [] },
      [quasar], 'Solar Weapon', false)
  } finally {
    updateSettings({ automaticSfWeaponUpgrades: previous })
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('includes scatter splash in the target damage and displays its range on both roll buttons', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const gun: ContentEntry = { id: 'scattergun', name: 'Scattergun', kind: 'weapon', systems: ['pf2e'],
    source: 'official', level: 1, traits: ['Scatter 10 feet'], description: '', effects: [], updatedAt: 0,
    data: { weapon_category: 'Martial', weapon_type: 'Ranged', weapon_group: 'Firearm', range: 30, damage: '1d6 piercing' } }
  const c: Character = { id: 'scatter', name: 'Test', systems: ['pf2e'], level: 10, className: 'Fighter',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], equipment: [], lores: [],
    languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: gun.id, name: gun.name, potency: 0, striking: 2, runes: [] }] }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<WeaponList c={c} entries={[gun]} save={() => {}} displayOnly />))
    const attack = container.querySelector<HTMLButtonElement>('button[aria-label="Roll Scattergun attack"]')!
    const damage = container.querySelector<HTMLButtonElement>('button[aria-label="Roll Scattergun: Damage"]')!
    expect(attack.textContent).toMatch(/^Ranged \(30\) Attack /)
    expect(damage.textContent).toBe('Ranged (30) Damage 3d6+3 Piercing (Target) + 3 Piercing (Splash)')
    await act(async () => damage.click())
    expect(damage.textContent).toBe('Ranged (30) Damage 6 Piercing (Target) + 3 Piercing (Splash)')
    await act(async () => root.render(<WeaponList c={c} entries={[{ ...gun, traits: [] }]} save={() => {}} displayOnly />))
    const ordinary = container.querySelector<HTMLButtonElement>('button[aria-label="Hide Scattergun: Damage result"]')!
    await act(async () => ordinary.click())
    expect(ordinary.textContent).toBe('Ranged (30) Damage 3d6 Piercing')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('includes splash in target damage and also shows splash separately', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const c: Character = { id: 'bomber', name: 'Test', systems: ['pf2e'], level: 1, className: 'Alchemist',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], lores: [],
    languages: [], entryIds: [], extraSlots: [], updatedAt: 0, weapons: [],
    equipment: ['Fire Bomb', 'Mixed Bomb', 'Flat Bomb'].map(name => ({ name, qty: 1, equipped: true })) }
  const bomb = (name: string, direct: string, splash: string): ContentEntry => ({
    id: name, name, kind: 'item', systems: ['pf2e'], source: 'official', level: 1, traits: ['Bomb'],
    description: `The bomb deals ${direct} damage, 1d4 persistent fire damage, and ${splash} splash damage.`, data: {}, effects: [], updatedAt: 0,
  })
  const entries = [bomb('Fire Bomb', '1d8 fire', '2 fire'), bomb('Mixed Bomb', '1d6 acid', '3 fire'),
    bomb('Flat Bomb', '1 acid', '2 acid')]
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<BombCards c={c} entries={entries} save={() => {}} />))
    const attack = container.querySelector<HTMLButtonElement>('button[aria-label="Roll Fire Bomb attack"]')!
    expect(attack.textContent).toBe('Ranged (20) Attack +0/-5/-10')
    expect(container.querySelector('button[aria-label="Fire Bomb attack +0: show breakdown"]')).toBeNull()
    const damage = container.querySelector<HTMLButtonElement>('button[aria-label="Roll Fire Bomb: Damage"]')!
    expect(attack.closest('small')?.querySelector('br')?.nextElementSibling?.contains(damage)).toBe(true)
    await act(async () => attack.click())
    expect(attack.textContent).toBe('Ranged (20) Attack 1/-4/-9 (d20 1)')
    await act(async () => attack.click())
    for (const [name, label, expectedFormula, expected] of [
      ['Fire Bomb', 'Damage', '1d8+2 Fire (Target) + 1d4 Persistent Fire (Target) + 2 Fire (Splash)',
        '3 Fire (Target) + 1 Persistent Fire (Target) + 2 Fire (Splash)'],
      ['Mixed Bomb', 'Damage', '1d6 Acid (Target) + 3 Fire (Target) + 1d4 Persistent Fire (Target) + 3 Fire (Splash)',
        '1 Acid (Target) + 3 Fire (Target) + 1 Persistent Fire (Target) + 3 Fire (Splash)'],
      ['Flat Bomb', 'Damage', '3 Acid (Target) + 1d4 Persistent Fire (Target) + 2 Acid (Splash)',
        '3 Acid (Target) + 1 Persistent Fire (Target) + 2 Acid (Splash)'],
    ]) {
      const roll = container.querySelector<HTMLButtonElement>(`button[aria-label="Roll ${name}: ${label}"]`)!
      const formula = roll.textContent
      expect(formula).toBe(`Ranged (20) Damage ${expectedFormula}`)
      const click = new MouseEvent('click', { bubbles: true, cancelable: true })
      await act(async () => { roll.dispatchEvent(click) })
      expect(click.defaultPrevented).toBe(true)
      expect(roll.textContent).toBe(`Ranged (20) Damage ${expected}`)
      expect(roll.textContent).toContain('1 Persistent Fire')
      expect(container.querySelector(`button[aria-label="Roll ${name}: Persistent damage"]`)).toBeNull()
      await act(async () => roll.click())
      expect(roll.textContent).toBe(formula)
    }
    const calculated: Character = { ...c, abilities: { ...c.abilities, int: 24 },
      feats: [{ name: 'Calculated Splash', type: 'Class Feat', level: 1 }] }
    await act(async () => root.render(<BombCards c={calculated} entries={entries} save={() => {}} />))
    const fireRoll = container.querySelector<HTMLButtonElement>('button[aria-label="Roll Fire Bomb: Damage"]')!
    expect(fireRoll.textContent).toContain('7 Fire (Splash)')
    expect(fireRoll.closest('small')?.textContent).not.toContain('7 fire splash')
    expect(fireRoll.closest('small')?.querySelector('[aria-label="Calculated Splash note"]')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('keeps Acid Flask splash inside the damage button', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = { id: 'acid-flask', systems: ['pf2e'], name: 'Alchemist', level: 11,
    abilities: { str: 10, dex: 16, con: 10, int: 24, wis: 10, cha: 10 },
    feats: [{ name: 'Calculated Splash', type: 'Class Feat', level: 1 }],
    equipment: [{ name: 'Acid Flask', qty: 1 }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => /^Acid Flask(?: \((?:Lesser|Moderate|Greater|Major)\))?$/
    .test(String(hit._source?.name))), 'pf2e')
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<BombCards c={withUpgradedGradedGear(c, entries)} entries={entries} save={() => {}} />))
    const roll = container.querySelector<HTMLButtonElement>('button[aria-label="Roll Acid Flask: Damage"]')!
    expect(roll.textContent).toContain('7 Acid (Splash)')
    expect(roll.closest('small')?.textContent).not.toContain('7 acid splash')
    expect(roll.closest('small')?.querySelector('[aria-label="Calculated Splash note"]')).toBeNull()
    await act(async () => roll.click())
    expect(roll.textContent).toMatch(/8 Acid \(Target\) \+ \d+ Persistent Acid \(Target\) \+ 7 Acid \(Splash\)/)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('selects and persists Stellar Nomad Lore heritage variants', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let c: Character = { id: 'nomad', name: 'Test', systems: ['sf2e'], level: 1, ancestry: 'Kasatha',
    heritage: 'Stellar Nomad Kasatha', abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const heritage: ContentEntry = { id: 'nomad', name: 'Stellar Nomad Kasatha', kind: 'heritage', systems: ['sf2e'],
    source: 'official', level: 1, traits: [], description: '', data: {}, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = async () => act(async () => root.render(<HeritagePick c={c} entries={[heritage]} save={patch => { c = { ...c, ...patch } }} />))
  try {
    await render()
    const select = container.querySelector<HTMLSelectElement>('select[aria-label="Heritage"]')!
    await act(async () => select.dispatchEvent(new FocusEvent('focusin', { bubbles: true })))
    for (const lore of ['Vesk Lore', 'Damoritosh Lore', 'Pact Worlds Lore'] as const) {
      const value = `Stellar Nomad Kasatha (${lore})`
      expect([...select.options].some(option => option.value === value)).toBe(true)
      await act(async () => { select.value = value; select.dispatchEvent(new Event('change', { bubbles: true })) })
      expect(c.heritage).toBe('Stellar Nomad Kasatha')
      expect(c.stellarNomadLore).toBe(lore)
      c = JSON.parse(JSON.stringify(c))
      await render()
      expect(select.value).toBe(value)
    }
    await act(async () => { select.value = 'Stellar Nomad Kasatha'; select.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(c.stellarNomadLore).toBeUndefined()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('filters the character class picker by system without losing the selected class', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const c: Character = { id: 'class-picker', systems: ['pf2e', 'sf2e'], name: 'Test', level: 1, className: 'Fighter',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entry = (name: string, systems: ContentEntry['systems']): ContentEntry => ({ id: name, name, systems,
    kind: 'class', source: 'official', level: 1, traits: [], description: '', data: {}, effects: [], updatedAt: 0 })
  const options = [entry('Fighter', ['pf2e']), entry('Mechanic', ['sf2e']), entry('Shared', ['pf2e', 'sf2e'])]
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<ClassPick c={c} entries={options} options={options} save={() => {}} />))
    await act(async () => container.querySelector<HTMLButtonElement>('button[aria-label="Class"]')!.click())
    const filter = document.querySelector<HTMLSelectElement>('select[aria-label="Systems"]')!
    await act(async () => { filter.value = 'sf2e'; filter.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(document.querySelector('button[aria-label="Class: Mechanic"]')).toBeTruthy()
    expect(document.querySelector('button[aria-label="Class: Shared"]')).toBeTruthy()
    expect(document.querySelector('button[aria-label="Class: Fighter"]')).toBeNull()
    expect(container.querySelector<HTMLSelectElement>('select[aria-label="Class"]')!.value).toBe('Fighter')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('selects and preserves Test-Subject heritage variants', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let c: Character = {
    id: 'ysoki-variants', systems: ['sf2e'], name: 'Test', level: 1, ancestry: 'Ysoki',
    heritage: 'Test-Subject Ysoki',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const heritage: ContentEntry = { id: 'ysoki-heritage', name: 'Test-Subject Ysoki', kind: 'heritage',
    source: 'official', systems: ['sf2e'], level: 0, traits: ['Ysoki'], description: '', data: {}, effects: [], updatedAt: 0 }
  const other: ContentEntry = { ...heritage, id: 'other', name: 'Cyborg', traits: [] }
  const entries = [heritage, other]
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = async () => {
    await act(async () => root.render(<HeritagePick c={c} entries={entries} save={patch => { c = { ...c, ...patch } }} />))
  }
  try {
    await render()
    const select = container.querySelector<HTMLSelectElement>('select[aria-label="Heritage"]')!
    expect(select.value).toBe('Test-Subject Ysoki')
    await act(async () => select.dispatchEvent(new FocusEvent('focusin', { bubbles: true })))
    for (const adaptation of ['Cybernetic Augmentation', 'Extra Limbs', 'Psychic Augmentation', 'Radioactive'] as const) {
      const value = `Test-Subject Ysoki (${adaptation})`
      expect([...select.options].some(option => option.value === value)).toBe(true)
      await act(async () => { select.value = value; select.dispatchEvent(new Event('change', { bubbles: true })) })
      expect(c.heritage).toBe('Test-Subject Ysoki')
      expect(c.testSubjectAdaptation).toBe(adaptation)
      c = JSON.parse(JSON.stringify(c))
      await render()
      expect(select.value).toBe(value)
    }
    await act(async () => { select.value = 'Cyborg'; select.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(c.heritage).toBe('Cyborg')
    expect(c.testSubjectAdaptation).toBeUndefined()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('keeps section summaries current without mounting closed section controls', () => {
  const c: Character = {
    id: 'deferred', systems: ['pf2e'], name: 'Deferred', level: 4, className: 'Druid',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    formulas: ['Rope'], companions: [{ id: 'wolf', type: 'Wolf', name: 'Fang' }],
    spells: [{ name: 'Heal', rank: 1, cantrip: false }],
    spellcasting: { ability: 'wis', tradition: 'Primal', rank: 1, slots: {}, prepared: { '1:0': 'Heal' } },
  }
  const render = (character: Character) => renderToStaticMarkup(
    <CharacterBuilder character={character} catalog={[]} onClose={() => {}} />,
  )
  const markup = render(c)
  expect(markup).toContain('<span>1 Known</span>')
  expect(markup).toContain('Young Wolf (Fang)')
  expect(markup).toContain('<strong>Spells</strong><span>1/11</span>')
  expect(markup).not.toContain('Search formulas')
  expect(markup).not.toContain('Companion type')
  expect(markup).not.toContain('Search spells')
  expect(render({ ...c, formulas: [], companions: [], spells: [] })).toContain('<span>0 Known</span>')
  expect(render({ ...c, formulas: [], companions: [], spells: [] })).toContain('0 minions')
  expect(render({ ...c, formulas: [], companions: [], spells: [], spellcasting: undefined })).toContain('<span>0/11</span>')
})

it('updates resistance values and opens their notes without toggling Defense', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = {
    id: 'resistance-summary', systems: ['pf2e'], name: 'Test', level: 10,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const poison: ContentEntry = { id: 'poison-resistance', name: 'Poison Resistance', kind: 'feat',
    source: 'official', systems: ['pf2e'], level: 2, traits: [], description: '',
    data: { resistances: 'poison=half' }, effects: [], updatedAt: 0 }
  const render = async (character: Character) => act(async () => root.render(
    <CharacterBuilder character={character} catalog={[poison]} onClose={() => {}} />,
  ))
  try {
    await render(c)
    const section = [...container.querySelectorAll('details')].find(details =>
      details.querySelector(':scope > summary > strong')?.textContent === 'Defense')!
    const summary = section.querySelector(':scope > summary')!
    expect(summary.textContent).toContain('Resistances: None')
    const withPoison = { ...c, feats: [{ name: 'Poison Resistance', type: 'Class Feat', level: 2 }] }
    await render(withPoison)
    expect(summary.textContent).toContain('Poison 5')
    const note = summary.querySelector<HTMLButtonElement>('[aria-label="Poison Resistance note"]')!
    expect(note).toBeTruthy()
    await act(async () => note.click())
    expect(section.open).toBe(false)
    await render({ ...withPoison, level: 20 })
    expect(summary.textContent).toContain('Poison 10')
    await render(c)
    expect(summary.textContent).toContain('Resistances: None')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('rolls Tenth Life healing using six d8s and half the character level', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  const feat: ContentEntry = { id: 'tenth-life', systems: ['sf2e'], kind: 'feat', source: 'official',
    name: 'Tenth Life', level: 17, traits: ['Pahtra'], description: '', data: { actions: 'Reaction' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'tenth-life', name: 'Test', systems: ['sf2e'], ancestry: 'Pahtra', level: 17,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: feat.name, type: 'Ancestry Feat', level: 17, slot: 'ancestry:17:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<FeatSlots c={c} entries={[feat]} categories={['ancestry']} save={() => {}} />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Roll Tenth Life: Healing"]')!.click())
    expect(container.querySelector('[aria-label="Tenth Life: Healing result"]')?.textContent).toContain('14 HP')
    expect(random).toHaveBeenCalledTimes(6)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    random.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('rolls Solarian feat damage with the selected attunement', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  const feat: ContentEntry = { id: 'plasma-ejection', systems: ['sf2e'], kind: 'feat', source: 'official',
    name: 'Plasma Ejection', level: 4, traits: ['Solarian'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'solar-roll', name: 'Test', systems: ['sf2e'], className: 'Solarian', level: 6,
    solarianAttunement: 'Photon', abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: feat.name, type: 'Class Feat', level: 4, slot: 'class:4:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<FeatSlots c={c} entries={[feat]} categories={['class']} save={() => {}} />))
    const row = container.querySelector<HTMLButtonElement>('[aria-label="Roll Plasma Ejection: Damage"]')!.closest('li')!
    expect([...row.querySelectorAll('.action-cost')].filter(icon => !icon.closest('dialog'))).toHaveLength(1)
    random.mockClear()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Roll Plasma Ejection: Damage"]')!.click())
    expect(container.querySelector('[aria-label="Plasma Ejection: Damage results"]')?.textContent).toContain('4 fire')
    expect(container.querySelector('[aria-label="Plasma Ejection: Damage results"]')?.textContent).toContain('1 electricity')
    expect(random).toHaveBeenCalledTimes(5)
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Hide Plasma Ejection results"]')!.click())
    expect(container.querySelector('[aria-label="Plasma Ejection: Damage results"]')).toBeNull()
    expect(random).toHaveBeenCalledTimes(5)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    random.mockRestore()
    vi.unstubAllGlobals()
  }
})

it.each([
  ['Supernova', 8, 'Photon', '15-foot damage: 8 fire', '30-foot damage: 8 fire'],
  ['Big Bang', 14, 'Photon', 'Damage: 10 fire', 'Critical failure persistent damage: 4 fire'],
] as const)('rolls and hides all %s effects with one action', async (name, level, attunement, first, second) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  const feat: ContentEntry = { id: name, systems: ['sf2e'], kind: 'feat', source: 'official', name, level,
    traits: ['Solarian'], description: '', data: { actions: name === 'Big Bang' ? 'Three Actions' : 'Two Actions' }, effects: [], updatedAt: 0 }
  const c: Character = { id: name, name, systems: ['sf2e'], className: 'Solarian', level,
    solarianAttunement: attunement, abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name, type: 'Class Feat', level, slot: `class:${level}:0` }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<FeatSlots c={c} entries={[feat]} categories={['class']} save={() => {}} />))
    const button = container.querySelector<HTMLButtonElement>(`[aria-label="Roll ${name}: Damage"]`)!
    expect([...button.closest('li')!.querySelectorAll('.action-cost')].filter(icon => !icon.closest('dialog'))).toHaveLength(1)
    await act(async () => button.click())
    const output = container.querySelector(`[aria-label="${name}: Damage results"]`)!
    expect(output.textContent).toContain(first)
    expect(output.textContent).toContain(second)
    const rolls = random.mock.calls.length
    await act(async () => button.click())
    expect(container.querySelector(`[aria-label="${name}: Damage results"]`)).toBeNull()
    expect(random).toHaveBeenCalledTimes(rolls)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    random.mockRestore()
    vi.unstubAllGlobals()
  }
})

it.each([
  ['Commercial', 2, false], ['Tactical', 5, true], ['Advanced', 8, false],
] as const)(
  'opens %s Energized Spikes and rolls selected damage', async (grade, dice, installed) => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
      this.setAttribute('open', '')
    } })
    const random = vi.spyOn(Math, 'random').mockReturnValue(0)
    const item: ContentEntry = { id: grade, name: `Energized Spikes (${grade})`, systems: ['sf2e'], kind: 'item',
      source: 'official', level: 1, traits: [], description: '', data: { item_subcategory: 'Armor Upgrades' }, effects: [], updatedAt: 0 }
    let energy: EnergizedSpikesEnergy | undefined
    const changeEnergy = vi.fn((next: EnergizedSpikesEnergy | undefined) => { energy = next })
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    try {
      const render = async () => act(async () => root.render(<ArmorUpgrades entries={[item]} upgrades={installed ? [item.id] : []} automaticUpgrades={installed ? [] : [item]}
        limit={1} worn energizedSpikesEnergy={energy} onEnergizedSpikesEnergyChange={changeEnergy} onChange={() => {}} onToggleJetpack={() => {}} />))
      await render()
      expect(container.querySelector('dialog[open]')).toBeNull()
      const button = [...container.querySelectorAll<HTMLButtonElement>('button')].find(candidate => candidate.textContent?.includes(item.name))!
      await act(async () => button.click())
      const dialog = container.querySelector<HTMLDialogElement>('dialog[open]')!
      const select = dialog.querySelector<HTMLSelectElement>('[aria-label="Energized Spikes damage type"]')!
      await act(async () => { select.value = 'fire'; select.dispatchEvent(new Event('change', { bubbles: true })) })
      expect(changeEnergy).toHaveBeenCalledWith('fire')
      expect(random).not.toHaveBeenCalled()
      await render()
      const roll = container.querySelector<HTMLButtonElement>('[aria-label="Roll Energized Spikes: Damage"]')!
      expect(roll.closest('dialog')).toBeNull()
      expect(roll.querySelector('[aria-label="Free Action"]')).toBeTruthy()
      await act(async () => roll.click())
      expect(changeEnergy).toHaveBeenLastCalledWith(undefined)
      expect(random).toHaveBeenCalledTimes(dice)
      await render()
      expect(container.querySelector('[aria-label="Energized Spikes: Damage result"]')?.textContent).toContain(`${dice} fire`)
      await act(async () => roll.click())
      expect(container.querySelector('[aria-label="Energized Spikes: Damage result"]')).toBeNull()
      await act(async () => roll.click())
      expect(container.querySelector('[aria-label="Energized Spikes: Damage result"]')?.textContent).toContain(`${dice} piercing`)
    } finally {
      await act(async () => root.unmount())
      container.remove()
      random.mockRestore()
      vi.unstubAllGlobals()
    }
  },
)

it.each([
  ['Commercial', 2, 17], ['Tactical', 4, 23], ['Advanced', 6, 28],
  ['Superior', 10, 34], ['Elite', 14, 41],
] as const)('rolls %s Kinetic Generator reaction damage', async (grade, dice, dc) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  const item: ContentEntry = { id: grade, name: `Kinetic Generator (${grade})`, systems: ['sf2e'], kind: 'item',
    source: 'official', level: 1, traits: [], description: '', data: { item_subcategory: 'Armor Upgrades' }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    const render = async (worn: boolean) => act(async () => root.render(<ArmorUpgrades entries={[item]} upgrades={[]}
      automaticUpgrades={[item]} limit={1} worn={worn} onChange={() => {}} onToggleJetpack={() => {}} />))
    await render(false)
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Short Circuit: Damage"]')!
    expect(button.disabled).toBe(true)
    expect(button.querySelector('[aria-label="Reaction"]')).toBeTruthy()
    await render(true)
    expect(button.disabled).toBe(false)
    await act(async () => button.click())
    const result = container.querySelector('[aria-label="Short Circuit: Damage result"]')!
    expect(result.textContent).toContain(`${dice} electricity`)
    expect(result.textContent).toContain(`DC ${dc} basic Reflex`)
    expect(result.textContent).toContain('at least 10 charges')
    expect(random).toHaveBeenCalledTimes(dice)
    await act(async () => button.click())
    expect(container.querySelector('[aria-label="Short Circuit: Damage result"]')).toBeNull()
    expect(random).toHaveBeenCalledTimes(dice)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    random.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('disables manually installed Kinetic Generator beyond armor capacity', () => {
  const item: ContentEntry = { id: 'kinetic', name: 'Kinetic Generator (Commercial)', systems: ['sf2e'], kind: 'item',
    source: 'official', level: 3, traits: [], description: '', data: { item_subcategory: 'Armor Upgrades' }, effects: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<ArmorUpgrades entries={[item]} upgrades={[item.id]} limit={0} worn
    onChange={() => {}} onToggleJetpack={() => {}} />)
  expect(markup).toMatch(/disabled=""[^>]*aria-label="Roll Short Circuit: Damage"/)
})

it('opens augmentation picker from plus below installed augmentations and installs a choice', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const entry: ContentEntry = { id: 'wings', name: 'Ultralight Wings', systems: ['sf2e'], kind: 'item',
    source: 'official', level: 1, traits: [], description: '', data: { item_category: 'Augmentations' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'augment', name: 'Test', systems: ['sf2e'], level: 5,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    augmentations: [{ id: 'existing', entryId: 'old', name: 'Existing implant', slot: 'standard' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Augmentations c={c} entries={[entry]} save={save} />))
    const add = container.querySelector<HTMLButtonElement>('button[aria-label="Add augmentation"]')!
    expect(add.textContent).toBe('+')
    expect(add.compareDocumentPosition(container.querySelector('li')!) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy()
    await act(async () => add.click())
    await act(async () => document.querySelector<HTMLButtonElement>('[aria-label="Select Ultralight Wings (level 1)"]')!.click())
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ augmentations: expect.arrayContaining([
      expect.objectContaining({ entryId: 'wings', name: 'Ultralight Wings' }),
    ]) }))
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('filters augmentation choices by trait alongside search', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const entry = (name: string, traits: string[]): ContentEntry => ({
    id: name, name, systems: ['sf2e'], kind: 'item', source: 'official', level: 1,
    traits, description: '', data: { item_category: 'Augmentations' }, effects: [], updatedAt: 0,
  })
  const entries = [
    entry('Tech Implant', ['Tech']), entry('Biotech Implant', ['Biotech']),
    entry('Necrograft Implant', ['Necrograft']), entry('Magitech Implant', ['Magitech', 'Apex']),
    entry('Hybrid Implant', ['tech', 'Biotech']), entry('Unclassified Implant', []),
  ]
  const c: Character = { id: 'augment-traits', name: 'Test', systems: ['sf2e'], level: 5,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Augmentations c={c} entries={entries} save={save} />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Add augmentation"]')!.click())
    const dialog = document.querySelector<HTMLElement>('[aria-label="Add augmentation picker"]')!
    const trait = dialog.querySelector<HTMLSelectElement>('[aria-label="Filter augmentations by trait"]')!
    const visible = (name: string) => !!dialog.querySelector(`[aria-label="Select ${name} (level 1)"]`)
    const selectTrait = async (value: string) => act(async () => {
      trait.value = value
      trait.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(visible('Unclassified Implant')).toBe(true)
    expect([...trait.options].filter(option => option.value === 'tech')).toHaveLength(1)
    for (const [value, name] of [['tech', 'Tech Implant'], ['biotech', 'Biotech Implant'],
      ['necrograft', 'Necrograft Implant'], ['magitech', 'Magitech Implant']] as const) {
      await selectTrait(value)
      expect(visible(name)).toBe(true)
      expect(visible('Unclassified Implant')).toBe(false)
    }
    await selectTrait('tech')
    expect(visible('Hybrid Implant')).toBe(true)
    const search = dialog.querySelector<HTMLInputElement>('[aria-label="Search augmentation"]')!
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(search, 'Hybrid')
      search.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(visible('Hybrid Implant')).toBe(true)
    expect(visible('Tech Implant')).toBe(false)
    await selectTrait('apex')
    expect(dialog.querySelector('[role="status"]')?.textContent).toBe('No matches.')
    await selectTrait('tech')
    await act(async () => dialog.querySelector<HTMLButtonElement>('[aria-label="Select Hybrid Implant (level 1)"]')!.click())
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ augmentations: expect.arrayContaining([
      expect.objectContaining({ entryId: 'Hybrid Implant' }),
    ]) }))
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('raises installed dermal plating, applies AC, and disables it when damaged or removed', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let c: Character = { id: 'plating', name: 'Test', systems: ['sf2e'], level: 5,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    augmentations: [{ id: 'plate', entryId: 'plate', name: 'Dermal Plating (Tactical)', slot: 'standard' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const render = async () => act(async () => root.render(<>
    <StatusesContent c={c} entries={[]} save={save} />
    <StatusesSummary c={c} entries={[]} save={save} />
    <SkillsSection c={c} entries={[]} save={save} part="defense" />
    <Augmentations c={c} entries={[]} save={save} />
  </>))
  try {
    const baseAc = armorClass(c, [])
    await render()
    const toggle = () => container.querySelector<HTMLInputElement>('[aria-label="Raise Dermal Plating status"]')!
    expect(toggle()).not.toBeNull()
    await act(async () => toggle().click())
    await render()
    expect(c.dermalPlating?.raised).toBe(true)
    expect(armorClass(c, [])).toBe(baseAc + 1)
    expect(container.querySelector<HTMLInputElement>('[aria-label="Raise Dermal Plating (defense)"]')?.checked).toBe(true)
    expect(container.textContent).toContain('Raise Dermal Plating')
    const shield = { id: 'shield', name: 'Steel Shield', hardness: 5, hp: 20, damage: 0, raised: true }
    expect(armorClass({ ...c, shield }, [])).toBe(armorClass({ ...c, shield, dermalPlating: undefined }, []))
    c = { ...c, dermalPlating: { ...c.dermalPlating, damaged: true } }
    await render()
    expect(toggle().disabled).toBe(true)
    expect(toggle().checked).toBe(false)
    expect(armorClass(c, [])).toBe(baseAc)
    c = { ...c, augmentations: [], dermalPlating: { raised: true } }
    await render()
    expect(container.querySelector('[aria-label="Raise Dermal Plating status"]')).toBeNull()
    expect(armorClass(c, [])).toBe(baseAc)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('rolls Constellation Vortex damage and shatter with selected weapon count', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  const feat: ContentEntry = { id: 'constellation-vortex', systems: ['sf2e'], kind: 'feat', source: 'official',
    name: 'Constellation Vortex', level: 6, traits: ['Solarian'], description: '', data: { actions: 'Single Action' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'vortex', name: 'Test', systems: ['sf2e'], className: 'Solarian', level: 9,
    solarianAttunement: 'Graviton', solarianWeapon: { damageType: 'Slashing' },
    abilities: { str: 18, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: feat.name, type: 'Class Feat', level: 6, slot: 'class:6:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    const render = async (character: Character) => act(async () => root.render(
      <FeatSlots c={character} entries={[feat]} categories={['class']} save={() => {}} />))
    await render(c)
    const roll = () => container.querySelector<HTMLButtonElement>('[aria-label="Roll Constellation Vortex: Damage"]')!
    expect(container.querySelector('[aria-label="Constellation Vortex weapons"]')).toBeNull()
    await act(async () => roll().click())
    const count = container.querySelector<HTMLSelectElement>('[aria-label="Constellation Vortex weapons"]')!
    expect(container.querySelector('[aria-label="Constellation Vortex: Damage results"]')?.textContent).toContain('5 slashing')
    await act(async () => { count.value = '3'; count.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(container.querySelector('[aria-label="Constellation Vortex: Damage results"]')?.textContent).toContain('17 slashing')
    expect(container.querySelector('[aria-label="Constellation Vortex: Damage results"]')?.textContent).toContain('12 slashing')
    await render({ ...c, solarianAttunement: 'Photon' })
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Hide Constellation Vortex results"]')!.click())
    await act(async () => roll().click())
    expect(container.querySelector('[aria-label="Constellation Vortex: Damage results"]')?.textContent).toContain('8 slashing + 6 fire')
    await render({ ...c, level: 5 })
    expect(container.querySelector('[aria-label="Constellation Vortex weapons"]')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    random.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('shows ancestry feat progress beside the ancestry name', () => {
  const c: Character = {
    id: 'ancestry-progress', systems: ['pf2e'], name: 'Gnome', level: 5, ancestry: 'Gnome', heritage: 'Sensate Gnome',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const slots = plannedSlots(c, []).filter(slot => slot.category === 'ancestry')
  const render = (character: Character) => renderToStaticMarkup(
    <CharacterBuilder character={character} catalog={[]} onClose={() => {}} />,
  )
  expect(render(c)).toContain(`Sensate Gnome (0/${slots.length})`)
  const filled = { ...c, feats: slots.map(slot => ({ name: 'Selected feat', type: 'Ancestry Feat', level: slot.level, slot: slot.key })) }
  expect(render(filled)).toContain(`Sensate Gnome (${slots.length}/${slots.length})`)
})

it('shows ancestry features and feats together when ancestry opens', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let c: Character = {
    id: 'ancestry-features', systems: ['pf2e'], name: 'Test', level: 1, ancestry: 'Automaton', heritage: 'Test Heritage',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const ancestry: ContentEntry = { id: 'automaton', name: 'Automaton', kind: 'ancestry', source: 'official', systems: ['pf2e'],
    level: 0, traits: ['Automaton', 'Construct'], description: 'Ancestry description',
    data: { hp: 8, size: 'Medium, Small', speed: 25, language: 'Common, Utopian', vision: 'Darkvision',
      attribute: 'Strength, Free' }, effects: [], updatedAt: 0 }
  const heritage: ContentEntry = { ...ancestry, id: 'heritage', name: 'Test Heritage', kind: 'heritage',
    description: 'Heritage description', data: {}, traits: [] }
  const feat: ContentEntry = { ...ancestry, id: 'feat', name: 'Natural Ambition', kind: 'feat',
    level: 1, description: '', data: {}, traits: ['Automaton'] }
  const entries = [ancestry, heritage, feat]
  const slot = plannedSlots(c, entries).find(item => item.category === 'ancestry' && item.level === 1)!
  c = { ...c, feats: [{ name: feat.name, type: 'Ancestry Feat', level: 1, slot: slot.key }] }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    const render = (catalog: ContentEntry[]) => act(async () => root.render(
      <CharacterBuilder character={c} catalog={catalog} onClose={() => {}} />))
    await render(entries)
    const section = [...container.querySelectorAll('details')].find(details =>
      details.querySelector(':scope > summary > strong')?.textContent === 'Ancestry')!
    await act(async () => { section.open = true; section.dispatchEvent(new Event('toggle')) })
    expect(section.textContent).toContain('Ancestry description')
    expect(section.textContent).toContain('Heritage description')
    expect([...section.querySelectorAll('summary')].some(summary => summary.textContent?.includes('Ancestry Feats'))).toBe(false)
    const rows = [...section.querySelectorAll('.feat-slot-list > li.feat-slot-row')].map(row => row.textContent ?? '')
    for (const text of ['Attribute Boosts: Strength, Free', 'Ancestral Hit Points: 8', 'Languages: Common, Utopian',
      'Natural Ambition', 'Size: Medium, Small', 'Speed: 25 feet', 'Traits: Automaton, Construct', 'Senses: Darkvision']) {
      expect(rows.some(row => row.includes(text))).toBe(true)
    }
    for (const name of ['Ancestral Hit Points: 8', 'Languages: Common, Utopian', 'Size: Medium, Small', 'Speed: 25 feet']) {
      const row = [...section.querySelectorAll('.feat-slot-row')].find(item => item.textContent?.includes(name))!
      expect(row.querySelector('button.feat-name')?.textContent).toBe(name)
      expect(row.querySelector('[aria-label^="Remove"]')).toBeNull()
    }
    const ordered = ['Ancestral Hit Points', 'Languages', 'Natural Ambition', 'Senses', 'Size', 'Speed', 'Traits']
      .map(text => rows.findIndex(row => row.includes(text)))
    expect(ordered).toEqual([...ordered].sort((a, b) => a - b))

    await render([{ ...ancestry, data: {}, traits: [] }, heritage, feat])
    expect(section.textContent).not.toContain('Hit Points')
    expect(section.textContent).not.toContain('Speed')
    expect(section.textContent).toContain('Natural Ambition')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('shows ancestry HP after an active additional heritage replaces it', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const originalShowModal = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal')
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  let c: Character = {
    id: 'goblin-hp', systems: ['pf2e'], name: 'Goblin', level: 5, ancestry: 'Goblin', heritage: 'Charhide Goblin',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Chosen of Lamashtu', type: 'Ancestry Feat', level: 5, choice: 'Unbreakable Goblin' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const ancestry: ContentEntry = { id: 'goblin', name: 'Goblin', kind: 'ancestry', source: 'official', systems: ['pf2e'],
    level: 0, traits: ['Goblin'], description: '', data: { hp: 6 }, effects: [], updatedAt: 0 }
  const heritage = (name: string): ContentEntry => ({ ...ancestry, id: name, name, kind: 'heritage', traits: [], data: { ancestry: 'Goblin' } })
  const catalog = [ancestry, heritage('Charhide Goblin'), heritage('Unbreakable Goblin')]
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = () => act(async () => root.render(<CharacterBuilder character={c} catalog={catalog} onClose={() => {}} />))
  try {
    await render()
    const section = [...container.querySelectorAll('details')].find(details =>
      details.querySelector(':scope > summary > strong')?.textContent === 'Ancestry')!
    await act(async () => { section.open = true; section.dispatchEvent(new Event('toggle')) })
    const hpRow = () => [...section.querySelectorAll('.feat-slot-row')].find(row => row.textContent?.includes('Ancestral Hit Points:'))!
    expect(hpRow().textContent).toContain('Ancestral Hit Points: 10')
    await act(async () => hpRow().querySelector<HTMLButtonElement>('button.feat-name')!.click())
    expect(hpRow().querySelector('dialog[open]')?.textContent).toContain('Goblin: 6. Unbreakable Goblin (Chosen of Lamashtu): 10')
    c = { ...c, level: 4 }
    await render()
    expect(hpRow().textContent).toContain('Ancestral Hit Points: 6')
    expect(hpRow().querySelector('dialog')?.textContent).not.toContain('Unbreakable Goblin')
    c = { ...c, heritage: 'Unbreakable Goblin', feats: [] }
    await render()
    expect(hpRow().textContent).toContain('Ancestral Hit Points: 10')
    expect(hpRow().querySelector('dialog')?.textContent).toContain('Goblin: 6. Unbreakable Goblin: 10')
    c = { ...c, level: 13, feats: [{ name: 'Unbreakable-er Goblin', type: 'Ancestry Feat', level: 13 }] }
    await render()
    expect(hpRow().textContent).toContain('Ancestral Hit Points: 20')
    expect(hpRow().querySelector('dialog')?.textContent).toContain('Unbreakable Goblin: 10. Unbreakable-er Goblin: 20')
    c = { ...c, level: 12 }
    await render()
    expect(hpRow().textContent).toContain('Ancestral Hit Points: 10')
    expect(hpRow().querySelector('dialog')?.textContent).not.toContain('Unbreakable-er Goblin')
    c = { ...c, level: 13, heritage: 'Charhide Goblin', feats: [
      { name: 'Chosen of Lamashtu', type: 'Ancestry Feat', level: 5, choice: 'Unbreakable Goblin' },
      { name: 'Unbreakable-er Goblin', type: 'Ancestry Feat', level: 13 },
    ] }
    await render()
    expect(hpRow().textContent).toContain('Ancestral Hit Points: 20')
    expect(hpRow().querySelector('dialog')?.textContent)
      .toContain('Goblin: 6. Unbreakable Goblin (Chosen of Lamashtu): 10. Unbreakable-er Goblin: 20')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    if (originalShowModal) Object.defineProperty(HTMLDialogElement.prototype, 'showModal', originalShowModal)
    else Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.unstubAllGlobals()
  }
})

it("locks Reaper's Lancet sheath when its sword cane is owned", async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const cane: ContentEntry = { id: 'sword-cane', name: 'Exquisite Sword Cane', kind: 'weapon', systems: ['pf2e'],
    source: 'official', level: 0, traits: [], description: '', data: { weapon_category: 'Martial', damage: '1d6 piercing', hands: 1 },
    effects: [], updatedAt: 0 }
  const sheath: ContentEntry = { ...cane, id: 'sword-cane-sheath', name: 'Exquisite Sword Cane Sheath' }
  const lancet: ContentEntry = { id: 'reapers-lancet', name: "Reaper's Lancet", kind: 'item', systems: ['pf2e'],
    source: 'official', level: 5, traits: ['Magical', 'Unique'], description: 'Base Weapon Exquisite Sword Cane',
    data: { item_subcategory: 'Specific Magic Weapons' }, effects: [], updatedAt: 0 }
  const entries = [cane, sheath, lancet, ...makeNamedWeaponEntries([cane, sheath, lancet], [])]
  let c: Character = { id: 'reapers-lancet', systems: ['pf2e'], name: 'Test', level: 5, className: 'Fighter',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], equipment: [], lores: [],
    languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [
      { id: 'lancet', name: "Reaper's Lancet", potency: 0, striking: 0, runes: [], stowed: true },
      { id: 'lancet-sheath', name: "Reaper's Lancet (Exquisite Sword Cane Sheath)", potency: 0, striking: 0, runes: [], stowed: true },
    ] }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = () => act(async () => root.render(<WeaponList c={c} entries={entries}
    save={patch => { c = { ...c, ...patch } }} showAddWeapon />))
  const button = (label: string) => [...container.querySelectorAll('button')].find(item => item.textContent === label)!
  try {
    await render()
    expect(container.querySelector('button[aria-label="Remove Reaper\'s Lancet (Exquisite Sword Cane Sheath)"]')).toBeNull()
    await act(async () => button('Add Weapon').click())
    const specific = [...container.querySelectorAll('[role="tab"]')].find(item => item.textContent === 'Specific')!
    await act(async () => (specific as HTMLButtonElement).click())
    const input = container.querySelector<HTMLInputElement>('input[aria-label="Search weapons"]')!
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    await act(async () => { setter.call(input, "Reaper's Lancet (Exquisite Sword Cane Sheath)"); input.dispatchEvent(new Event('input', { bubbles: true })) })
    expect(container.querySelector('.gear-results')?.textContent).toContain('No weapons match.')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('opens Parry rules from Defense summary without toggling the section', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const c: Character = { id: 'parry', systems: ['pf2e'], name: 'Test', level: 8, className: 'Ranger', parrying: true,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'weapon', name: 'Parry Sword', potency: 0, striking: 0, runes: [] }] }
  const weapon: ContentEntry = { id: 'weapon', name: 'Parry Sword', kind: 'weapon', source: 'official', systems: ['pf2e'],
    level: 1, traits: ['Parry'], description: '', data: { weapon_category: 'Martial', hands: 1 }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<CharacterBuilder character={c} catalog={[weapon]} onClose={() => {}} />))
    for (const sectionName of ['Defense']) {
      const section = [...container.querySelectorAll('details')].find(details =>
        details.querySelector(':scope > summary > strong')?.textContent === sectionName)!
      const summary = section.querySelector(':scope > summary')!
      const button = [...summary.querySelectorAll('button')].find(item => item.textContent === 'Parry')!
      expect(button).toBeTruthy()
      await act(async () => button.click())
      expect(section.open).toBe(false)
      const dialog = summary.querySelector('dialog[open]')!
      expect(dialog.textContent).toContain('While wielding a parry weapon')
      dialog.removeAttribute('open')
    }
    expect(container.querySelector<HTMLInputElement>('[aria-label="Parry active (summary)"]')?.checked).toBe(true)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.unstubAllGlobals()
  }
})

it('labels Solar Shield in Shield and hides inactive Parry in Defense', () => {
  const c: Character = { id: 'solar-defense', systems: ['sf2e'], name: 'Test', level: 2, className: 'Solarian',
    solarianAttunement: 'Photon', feats: [{ name: 'Solar Shield', type: 'Class Feat', level: 1 }],
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'weapon', name: 'Parry Sword', potency: 0, striking: 0, runes: [] }] }
  const weapon: ContentEntry = { id: 'weapon', name: 'Parry Sword', kind: 'weapon', source: 'official', systems: ['sf2e'],
    level: 1, traits: ['Parry'], description: '', data: { weapon_category: 'Martial', hands: 1 }, effects: [], updatedAt: 0 }
  const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} catalog={[weapon]} onClose={() => {}} />)
  expect(render(c)).toContain('aria-label="Raise Solar Shield (header)"')
  expect(render(c)).not.toContain('aria-label="Parry active (summary)"')
  expect(render({ ...c, parrying: true })).toContain('aria-label="Parry active (summary)"')
  expect(render({ ...c, solarianAttunement: 'Unattuned' })).toContain('aria-label="Parry active (summary)"')
})

it('places augmentations in their own alphabetized section instead of equipment', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = {
    id: 'augment-section', systems: ['sf2e'], name: 'Test', level: 5,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Augmented Shell', type: 'Ancestry Feat', level: 1 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    augmentations: [{ id: 'implant', name: 'Existing implant', entryId: 'old', slot: 'standard' }],
  }
  const option: ContentEntry = { id: 'wings', name: 'Ultralight Wings', systems: ['sf2e'], kind: 'item',
    source: 'official', level: 1, traits: [], description: '', data: { item_category: 'Augmentations' }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<CharacterBuilder character={c} catalog={[option]} onClose={() => {}} />))
    const sections = [...container.querySelectorAll<HTMLDetailsElement>(':scope > section > details')]
    const heading = (section: Element) => section.querySelector(':scope > summary strong')?.textContent
    const ancestry = sections.findIndex(section => heading(section) === 'Ancestry')
    const augmentations = sections.findIndex(section => heading(section) === 'Augmentations')
    const background = sections.findIndex(section => heading(section) === 'Background')
    const equipment = sections.find(section => heading(section) === 'Equipment')!
    expect(heading(sections[ancestry + 1])).toBe('Armor')
    expect(augmentations).toBe(ancestry + 2)
    expect(background).toBe(augmentations + 1)
    const summary = sections[augmentations].querySelector('summary')!
    expect(summary.querySelector('[aria-label="Augmentation capacity"]')?.textContent).toBe('1/6')
    const noteButton = summary.querySelector<HTMLButtonElement>('[aria-label="Augmentation slots note"]')!
    expect(noteButton).not.toBeNull()
    expect(summary.querySelector('[role="note"]')?.textContent).toBe('+2 Augmented Shell')
    await act(async () => noteButton.click())
    expect(sections[augmentations].open).toBe(false)
    await act(async () => {
      for (const section of [sections[augmentations], equipment]) {
        section.open = true
        section.dispatchEvent(new Event('toggle'))
      }
    })
    expect(sections[augmentations].textContent).toContain('Existing implant')
    expect(sections[augmentations].querySelectorAll('[aria-label="Augmentation capacity"]')).toHaveLength(1)
    expect(sections[augmentations].querySelector('[aria-label="Add augmentation"]')).not.toBeNull()
    expect(equipment.querySelector('[aria-label="Augmentations"]')).toBeNull()
    await act(async () => root.render(<CharacterBuilder character={{ ...c, feats: [], augmentations: [] }}
      catalog={[option]} onClose={() => {}} />))
    expect(summary.querySelector('[aria-label="Augmentation capacity"]')?.textContent).toBe('0/4')
    expect(summary.querySelector('[aria-label="Augmentation slots note"]')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('updates equipment groups when inventory or catalog changes', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = {
    id: 'equipment-updates', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const item: ContentEntry = { id: 'item', name: 'Test Item', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 1, traits: [], description: '', data: { item_category: 'Grafts' }, effects: [], updatedAt: 0 }
  const catalog = [item]
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = async (character: Character, entries: ContentEntry[]) => {
    await act(async () => root.render(<CharacterBuilder character={character} catalog={entries} onClose={() => {}} />))
  }
  try {
    await render(c, catalog)
    const equipment = [...container.querySelectorAll('details')].find(details =>
      details.querySelector('summary strong')?.textContent === 'Equipment')!
    await act(async () => {
      equipment.open = true; equipment.dispatchEvent(new Event('toggle'))
    })

    const group = (name: string) => [...equipment.querySelectorAll('.equipment-group')]
      .find(element => element.querySelector('h4')?.textContent === name)?.textContent ?? ''
    expect(group('Grafts')).not.toContain('Test Item')
    const equipped: Character = { ...c, equipment: [{ name: 'Test Item', qty: 1, group: 'Other equipment' }] }
    await render(equipped, catalog)
    const grafts = [...container.querySelectorAll('details')].find(details =>
      details.querySelector('summary strong')?.textContent === 'Grafts')!
    await act(async () => { grafts.open = true; grafts.dispatchEvent(new Event('toggle')) })
    expect(grafts.textContent).toContain('Test Item')
    expect(equipment.textContent).not.toContain('Test Item')
    expect(equipment.querySelector('summary')?.textContent).toContain('0 Items')
    await render(equipped, [{ ...item, data: { item_category: 'Tattoos' } }])
    expect(container.contains(grafts)).toBe(true)
    expect(grafts.textContent).not.toContain('Test Item')
    const tattoos = [...container.querySelectorAll('details')].find(details =>
      details.querySelector('summary strong')?.textContent === 'Tattoos')!
    await act(async () => { tattoos.open = true; tattoos.dispatchEvent(new Event('toggle')) })
    expect(tattoos.textContent).toContain('Test Item')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('keeps gadget steppers synchronized with their shared preparation limit', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const names = ['Clockwork Goggles', 'Magnetic Climber']
  const catalog: ContentEntry[] = names.map(name => ({
    id: name, name, kind: 'item', systems: ['pf2e'], source: 'official', level: 1,
    traits: ['Gadget'], description: '', data: {}, effects: [], updatedAt: 0,
  }))
  const c: Character = {
    id: 'gadget-steppers', systems: ['pf2e'], name: 'Test', level: 4, className: 'Fighter',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Gadget Specialist', type: 'Class Feat', level: 4, slot: 'class:4:0' }],
    equipment: names.map(name => ({ name, qty: 1 })), gadgetFormulaChoices: names,
    dailyCrafting: { 'clockwork goggles': 1, 'magnetic climber': 1 },
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<CharacterBuilder character={c} catalog={catalog} onClose={() => {}} />))
    const gadgets = [...container.querySelectorAll('details')].find(details =>
      details.querySelector('summary strong')?.textContent === 'Gadgets')!
    await act(async () => { gadgets.open = true; gadgets.dispatchEvent(new Event('toggle')) })
    for (const name of names) {
      expect(gadgets.querySelector<HTMLButtonElement>(`[aria-label="Increase ${name} items"]`)?.disabled).toBe(true)
    }
    await act(async () => root.render(<CharacterBuilder character={{ ...c,
      equipment: [c.equipment[1]], dailyCrafting: { 'magnetic climber': 1 } }} catalog={catalog} onClose={() => {}} />))
    expect(gadgets.querySelector<HTMLButtonElement>('[aria-label="Increase Magnetic Climber items"]')?.disabled).toBe(false)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('shows class feat slots and updates them when a blank slot is added and filled', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = {
    id: 'class-slots', systems: ['pf2e'], name: 'Test', level: 2, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const catalog: ContentEntry[] = []
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = async (character: Character) => act(async () => root.render(
    <CharacterBuilder character={character} catalog={catalog} onClose={() => {}} />,
  ))
  try {
    await render(c)
    const section = [...container.querySelectorAll('details')].find(details =>
      details.querySelector('summary strong')?.textContent === 'Class')!
    await act(async () => { section.open = true; section.dispatchEvent(new Event('toggle')) })
    const initial = plannedSlots(c, catalog).filter(slot => slot.category === 'class').length
    expect(initial).toBeGreaterThan(0)
    expect(section.querySelector('button[aria-label="L02 Class feat"]')).not.toBeNull()
    expect(section.textContent).not.toContain('Class Features & Feats')
    const added: Character = { ...c, extraSlots: [{ category: 'class', level: 2, count: 1 }] }
    await render(added)
    expect(section.querySelectorAll('[aria-label="L02 Class feat"]')).toHaveLength(2)
    await render({ ...added, feats: [{ name: 'Test feat', type: 'Class Feat', level: 2, slot: 'class:2:1' }] })
    expect(section.textContent).toContain('Test feat')
    await render(c)
    expect(section.querySelectorAll('[aria-label="L02 Class feat"]')).toHaveLength(1)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('skips unchanged statuses for blank slots but refreshes for status and feat-slot changes', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = { id: 'status-slot-render', systems: ['pf2e'], name: 'Test', level: 2, className: 'Barbarian',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const catalog: ContentEntry[] = []
  const statusRender = vi.spyOn(statuses, 'StatusesContent')
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = async (character: Character) => act(async () => root.render(
    <CharacterBuilder character={character} catalog={catalog} onClose={() => {}} />,
  ))
  try {
    await render(c)
    const section = [...container.querySelectorAll('details')].find(details =>
      details.querySelector(':scope > summary > strong')?.textContent === 'Statuses')!
    await act(async () => { section.open = true; section.dispatchEvent(new Event('toggle')) })
    const initial = statusRender.mock.calls.length
    expect(initial).toBeGreaterThan(0)
    const withSlot: Character = { ...c, extraSlots: [{ category: 'class', level: 2, count: 1 }], updatedAt: 1 }
    await render(withSlot)
    expect(statusRender).toHaveBeenCalledTimes(initial)
    await render({ ...withSlot, extraSlots: [{ category: 'class', level: 2, count: 2 }], updatedAt: 2 })
    expect(statusRender).toHaveBeenCalledTimes(initial)
    await render({ ...withSlot, raging: true })
    expect(statusRender.mock.calls.length).toBeGreaterThan(initial)
    const withOrphan: Character = { ...c, feats: [{ name: 'Test', type: 'Class Feat', level: 2, takenLevel: 3, slot: 'class:2:1' }] }
    await render(withOrphan)
    const beforeRestoringSlot = statusRender.mock.calls.length
    await render({ ...withOrphan, extraSlots: withSlot.extraSlots })
    expect(statusRender.mock.calls.length).toBeGreaterThan(beforeRestoringSlot)
    const restored = statusRender.mock.calls.length
    await render({ ...withOrphan, extraSlots: [{ category: 'class', level: 2, count: 2 }] })
    expect(statusRender).toHaveBeenCalledTimes(restored)
    await render(withOrphan)
    expect(statusRender.mock.calls.length).toBeGreaterThan(restored)
  } finally {
    await act(async () => root.unmount())
    statusRender.mockRestore()
    container.remove()
    vi.unstubAllGlobals()
  }
})
