// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { EntryDescription } from './EntryDescription'
import { SearchableSelect } from './SearchableSelect'
import { HuntPreyToggle } from './StatusesSection'
import { FeatSlots, SearchableFeatSlots } from './FeatSlots'
import { WeaponList } from './GearSection'
import type { Character, ContentEntry } from './types'

it('searches spell descriptions in spell pickers', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const catalog: ContentEntry[] = [
    { id: 'curse', name: 'Crimson Curse', kind: 'spell', systems: ['pf2e'], source: 'official', level: 1,
      traits: [], data: {}, description: 'Causes persistent bleeding.', effects: [], updatedAt: 0 },
    { id: 'lights', name: 'Dancing Lights', kind: 'spell', systems: ['pf2e'], source: 'official', level: 1,
      traits: [], data: {}, description: 'Creates light.', effects: [], updatedAt: 0 },
  ]
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SearchableSelect aria-label="Spell" value="" optionSpell={value => catalog.find(entry => entry.id === value)}>
      <option value="">Choose</option>{catalog.map(entry => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
    </SearchableSelect>))
    await act(async () => container.querySelector<HTMLButtonElement>('button[aria-label="Spell"]')!.click())
    const search = document.querySelector<HTMLInputElement>('input[aria-label="Search spell"]')!
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    await act(async () => { setter.call(search, 'BLEEDING'); search.dispatchEvent(new Event('input', { bubbles: true })) })
    const dialog = document.querySelector('[role="dialog"]')!
    expect(dialog.textContent).toContain('Crimson Curse')
    expect(dialog.textContent).not.toContain('Dancing Lights')
  } finally { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals() }
})
import { GREATER_CROSS_PLATFORM_APPLICATION_FEAT, TECHNOMANCER_LANGUAGE_RULES, VERSATILE_FIRMWARE_FEAT } from './technomancer'
import { mapAonHit } from './aon'
import pfSnapshot from '../public/data/aon-pf2e.json?raw'
import sfSnapshot from '../public/data/aon-sf2e.json?raw'

afterEach(() => {
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  document.body.replaceChildren()
})

it('opens deferred Witch attack details from its granting feat', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const armaments: ContentEntry = { id: 'wa', systems: ['pf2e'], kind: 'feat', source: 'official', name: "Witch's Armaments", level: 1,
    traits: [], data: {}, description: 'Your nails grow into claws.', effects: [], updatedAt: 0 }
  const c: Character = { id: 'witch', name: 'Witch', systems: ['pf2e'], className: 'Witch', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: armaments.name, type: 'Class Feat', level: 1, choice: 'Eldritch Nails' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<WeaponList c={c} entries={[armaments]} save={() => {}} displayOnly />))
    const button = [...container.querySelectorAll<HTMLButtonElement>('button')].find(item => item.textContent === 'Nails')!
    expect(button.nextElementSibling?.tagName).not.toBe('DIALOG')
    await act(async () => button.click())
    expect(button.nextElementSibling?.textContent).toContain('Your nails grow into claws.')
  } finally { await act(async () => root.unmount()) }
})

it.each([
  ['Shadowpiercer', 'Spear', 'Zon-Kuthon worshippers are drained 4 while wielding it.'],
  ['Final Stand', 'Rapier', 'Attempt a DC 11 flat check; you cannot regain HP.'],
  ['Blade of Fallen Stars', 'Gun Sword (Melee)', 'Made from high-grade cold siccatite.'],
])('opens deferred %s details in the offense view', async (name, base, description) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const weapon: ContentEntry = { id: 'weapon', name: base, systems: ['pf2e'], kind: 'weapon', source: 'official',
    level: 0, traits: [], data: { damage: '1d6 piercing', hands: 1, weapon_type: 'Melee', weapon_category: 'Simple', weapon_group: 'Spear' },
    description: '', effects: [], updatedAt: 0 }
  const artifact: ContentEntry = { ...weapon, id: 'artifact', name, kind: 'item', level: 23, traits: ['Artifact'],
    data: { item_category: 'Artifacts' },
    description: `Base Weapon ${base.replace(' (Melee)', '')}. A +4 major striking weapon. ${description}` }
  const c: Character = { id: 'fighter', name: 'Fighter', systems: ['pf2e'], className: 'Fighter', level: 20,
    abilities: { str: 18, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], weapons: [{ id: 'artifact-owned', name, potency: 0, striking: 0, runes: [] }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<WeaponList c={c} entries={[weapon, artifact]} save={() => {}} displayOnly />))
    const button = [...container.querySelectorAll<HTMLButtonElement>('button')].find(item => item.textContent?.includes(name))!
    expect(button).toBeDefined()
    expect(container.textContent).not.toContain(description)
    await act(async () => button.click())
    expect(button.nextElementSibling?.textContent).toContain(description)
  } finally { await act(async () => root.unmount()) }
})

it('omits Pathfinder Agent Dedication access while retaining its prerequisite', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(pfSnapshot)
  const hit = hits.find(item => item._source?.name === 'Pathfinder Agent Dedication')!
  const entry = mapAonHit(hit, 'pf2e')!
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<EntryDescription name={entry.name} entry={entry} />))
    const text = container.querySelector('dialog')!.textContent!
    expect(text).not.toContain('You are from Absalom')
    expect(text).toContain('member of the Pathfinder Society')
  } finally { await act(async () => root.unmount()) }
})

it.each([['Primal', 'Nature'], ['Occult', 'Occultism']])('shows %s Bloodrager homebrew rules in the official feat descriptions', async (tradition, skill) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(pfSnapshot)
  const entries = hits.filter(hit => ['Bloodrager Dedication', 'Surging Blood Magic', 'Exultant Blood Magic'].includes(String(hit._source?.name)))
    .map(hit => mapAonHit(hit, 'pf2e')).filter((entry): entry is ContentEntry => !!entry && entry.kind === 'feat')
  const character: Character = { id: 'barbarian', name: 'Barbarian', className: 'Barbarian', subclass: 'Bloodrager',
    systems: ['pf2e'], level: 20, abilities: { str: 18, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: tradition }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<>{entries.map(entry =>
      <EntryDescription key={entry.id} name={entry.name} entry={entry} character={character} entries={entries} />)}</>))
    const dialogs = [...container.querySelectorAll('dialog')].map(dialog => dialog.textContent ?? '')
    const dedication = dialogs.find(text => text.includes('You gain a spell repertoire'))!
    expect(dedication).toContain(`from the ${tradition.toLowerCase()} spell list`)
    expect(dedication).toContain(`You become trained in ${skill}.`)
    expect(dedication).not.toContain('either the arcane or divine spell list')
    expect(dialogs.find(text => text.includes('Your blood courses with magic'))).toContain(`master in ${skill}`)
    expect(dialogs.find(text => text.includes('The magic in your blood sings'))).toContain(`legendary in ${skill}`)
  } finally { await act(async () => root.unmount()) }
})

it.each([
  ['pf2e', 'Barbarian', pfSnapshot, 'Athletics', 'Expert'],
  ['sf2e', 'Envoy', sfSnapshot, 'leadership style', 'Trained'],
] as const)('shows imported %s %s initial proficiencies in the feature dialog', async (system, className, snapshot, skill, perception) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const entries = hits.filter(hit => hit._source?.name === className && hit._source.category === 'class'
    || hit._source?.name === 'Initial Proficiencies' && hit._source.class === className)
    .map(hit => mapAonHit(hit, system)).filter((entry): entry is ContentEntry => !!entry)
  const feature = entries.find(entry => entry.kind === 'classFeature')!
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<EntryDescription name={feature.name} entry={feature} entries={entries} deferDetails />))
    await act(async () => container.querySelector<HTMLButtonElement>('button')!.click())
    const dialog = container.querySelector('dialog')!
    expect(dialog.open).toBe(true)
    expect(dialog.textContent).toContain(`Perception${perception}`)
    expect(dialog.textContent).toContain(skill)
    expect(dialog.textContent).toContain('Attacks')
    expect(dialog.textContent).toContain('Defenses')
    expect(dialog.textContent).not.toContain('Class proficiency data unavailable')
  } finally { await act(async () => root.unmount()) }
})

it('opens the Harmonize Self spell from its feat description', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(pfSnapshot)
  const entries = hits.filter(hit => hit._source?.name === 'Harmonize Self')
    .map(hit => mapAonHit(hit, 'pf2e')).filter((item): item is ContentEntry => !!item)
  const feat = entries.find(item => item.kind === 'feat')!
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<EntryDescription name={feat.name} entry={feat} entries={entries} deferDetails />))
    await act(async () => container.querySelector<HTMLButtonElement>('button')!.click())
    const spellButton = [...container.querySelectorAll<HTMLButtonElement>('dialog button')].find(button => button.textContent === 'Harmonize Self spell')!
    await act(async () => spellButton.click())
    expect(container.querySelector('dialog')!.textContent).toContain('You heal yourself')
    expect(container.querySelector('dialog')!.textContent).toContain('Back')
  } finally { await act(async () => root.unmount()) }
})

it.each([['Ranger', undefined], ['Ranger', 'Vindication'], ['Rogue', 'Avenger']] as const)(
  'opens Hunt Prey from the %s class header without toggling the section', async (className, subclass) => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
      this.setAttribute('open', '')
    } })
    const c: Character = { id: 'hunt-prey-header', name: 'Test', systems: ['pf2e'], level: 4, className, subclass,
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
    const save = vi.fn()
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    try {
      await act(async () => root.render(<details><summary>Class <HuntPreyToggle c={c} entries={[]} save={save} summary /></summary></details>))
      const section = container.querySelector('details')!
      await act(async () => container.querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"]')!.click())
      expect(section.open).toBe(false)
      expect(container.querySelector('dialog')?.open).toBe(true)
      expect(container.querySelector('dialog')?.textContent).toContain('Survival checks to Track it')
      expect(save).not.toHaveBeenCalled()
      await act(async () => container.querySelector<HTMLInputElement>('input[aria-label="Hunt Prey active"]')!.click())
      expect(section.open).toBe(false)
      expect(save).toHaveBeenCalledWith({ huntPreyActive: true })
    } finally {
      await act(async () => root.unmount())
    }
  },
)

it('opens deferred details with focus, follows links, and resets on close', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: function (this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  } })
  const source: ContentEntry = {
    id: 'source', name: 'Source Feat', kind: 'feat', source: 'official', systems: ['pf2e'], level: 1,
    traits: [], description: 'Source rules.', data: {}, effects: [], updatedAt: 0,
    featLinks: [{ name: 'Next Feat', url: '/next' }],
  }
  const target: ContentEntry = { ...source, id: 'next', name: 'Next Feat', level: 3, description: 'Next rules.',
    data: { url: '/next' }, featLinks: [] }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  await act(async () => root.render(<EntryDescription name={source.name} entry={source}
    entries={[source, target]} buttonLabel="Details" deferDetails displayLevel={2} />))

  const button = container.querySelector<HTMLButtonElement>('button')!
  expect(container.querySelector('dialog')).toBeNull()
  await act(async () => button.click())
  let dialog = container.querySelector<HTMLDialogElement>('dialog')!
  expect(dialog.open).toBe(true)
  expect(document.activeElement).toBe(dialog.querySelector('h4'))
  expect(dialog.querySelector('h4')?.textContent).toContain('Level 2')
  expect(dialog.textContent).toContain('Source rules.')
  const next = [...dialog.querySelectorAll('button')].find(item => item.textContent === 'Next Feat')!
  await act(async () => next.click())
  expect(dialog.textContent).toContain('Next rules.')
  expect(dialog.querySelector('h4')?.textContent).toContain('Level 3')
  await act(async () => dialog.close())
  expect(container.querySelector('dialog')).toBeNull()
  await act(async () => button.click())
  dialog = container.querySelector<HTMLDialogElement>('dialog')!
  expect(dialog.open).toBe(true)
  expect(dialog.textContent).toContain('Source rules.')
  expect(dialog.textContent).not.toContain('Next rules.')
  await act(async () => root.unmount())
})

it('opens selected feat details after an unrelated slot update', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const feat: ContentEntry = { id: 'selected', name: 'Selected Feat', kind: 'feat', source: 'official', systems: ['pf2e'],
    level: 1, traits: ['Human'], description: 'Selected feat rules.', data: {}, effects: [], updatedAt: 0 }
  const c: Character = { id: 'c', name: 'Test', systems: ['pf2e'], level: 1, ancestry: 'Human',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: feat.name, type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = (character: Character) => <FeatSlots c={character} entries={[feat]} categories={['ancestry']}
    save={() => {}} search={{}} onSearch={() => {}} />
  try {
    await act(async () => root.render(render(c)))
    expect(container.textContent).not.toContain('Selected feat rules.')
    await act(async () => root.render(render({ ...c, extraSlots: [{ category: 'ancestry', level: 1, count: 1 }] })))
    const button = [...container.querySelectorAll<HTMLButtonElement>('button')].find(item => item.textContent === feat.name)!
    await act(async () => button.click())
    expect(button.parentElement?.querySelector('dialog')?.open).toBe(true)
    expect(button.parentElement?.querySelector('dialog')?.textContent).toContain('Selected feat rules.')
  } finally { await act(async () => root.unmount()) }
})

it('refreshes cached picker prerequisites when character skills change', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const feat: ContentEntry = { id: 'target', name: 'Target Feat', kind: 'feat', source: 'official',
    systems: ['pf2e'], level: 1, traits: ['General', 'Skill'], description: 'Rules.',
    data: { prerequisite: 'trained in Arcana' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'c', name: 'Test', systems: ['pf2e'], level: 4, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, rankOverrides: { Arcana: 0 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries = [feat]
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = (character: Character) => <SearchableFeatSlots c={character} entries={entries}
    categories={['skill']} save={() => {}} bare />
  try {
    await act(async () => root.render(render(c)))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="L04 Skill feat"]')!.click())
    const option = () => document.querySelector<HTMLButtonElement>('[aria-label^="L04 Skill: Target Feat"]')!
    expect(option().disabled).toBe(true)
    await act(async () => root.render(render({ ...c, rankOverrides: { Arcana: 1 } })))
    expect(option().disabled).toBe(false)
  } finally { await act(async () => root.unmount()) }
})

it.each([false, true])('shows the chosen spell in %s feat details', async (deferred) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const feat: ContentEntry = { id: 'mask', name: 'Mask of Power', kind: 'feat', source: 'official', systems: ['pf2e'],
    level: 5, traits: ['Orc'], description: 'Mask rules.', data: {}, effects: [], updatedAt: 0 }
  const spell: ContentEntry = { ...feat, id: 'fear', name: 'Fear', kind: 'spell', level: 1,
    description: 'Fear spell rules.', traits: [] }
  const c: Character = { id: 'c', name: 'Test', systems: ['pf2e'], level: 5, ancestry: 'Orc',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: feat.name, type: 'Ancestry Feat', level: 5, slot: 'ancestry:5:0', choice: spell.name }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    const render = (entry: ContentEntry, choice: string) => <EntryDescription name={entry.name} entry={entry} choice={choice}
      character={c} entries={[feat, spell]} deferDetails={deferred} />
    await act(async () => root.render(render(feat, 'Fear')))
    expect(container.querySelector('dialog')?.textContent ?? '').not.toContain('Fear spell rules.')
    await act(async () => container.querySelector<HTMLButtonElement>('button')!.click())
    expect(container.querySelector('dialog')?.textContent).toContain('Mask rules.')
    expect(container.querySelector('dialog')?.textContent).toContain('Fear: Fear spell rules.')
    await act(async () => root.render(render({ ...feat, name: 'Unrelated Feat' }, 'Fear')))
    expect(container.querySelector('dialog')?.textContent).not.toContain('Fear spell rules.')
  } finally { await act(async () => root.unmount()) }
})

it('shows the selected Cross-platform Application hack description in feat details', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const feat: ContentEntry = { id: 'advanced-cross-platform', name: 'Advanced Cross-platform Application', kind: 'feat',
    source: 'official', systems: ['sf2e'], level: 12, traits: ['Technomancer'], description: 'Feat rules.',
    data: {}, effects: [], updatedAt: 0 }
  const hackName = TECHNOMANCER_LANGUAGE_RULES.FORTRUN.advancedHack
  const hack: ContentEntry = { ...feat, id: 'fortrun-hack', name: hackName, kind: 'spell', level: 1,
    description: 'Advanced hack rules.', traits: ['Focus'] }
  const c: Character = { id: 'technomancer', name: 'Test', systems: ['sf2e'], level: 12, className: 'Technomancer',
    technomancerProgrammingLanguage: 'DPS++', abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
    feats: [{ name: feat.name, type: 'Class Feat', level: 12, slot: 'class:12:0', choice: 'FORTRUN' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<EntryDescription name={feat.name} entry={feat} choice="FORTRUN"
      character={c} entries={[feat, hack]} deferDetails />))
    await act(async () => container.querySelector<HTMLButtonElement>('button')!.click())
    expect(container.querySelector('dialog')?.textContent).toContain('Feat rules.')
    expect(container.querySelector('dialog')?.textContent).toContain(`${hackName}: Advanced hack rules.`)
  } finally { await act(async () => root.unmount()) }
})

it('shows the selected Versatile Firmware enhancement in feat details', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const c: Character = { id: 'technomancer', name: 'Test', systems: ['sf2e'], level: 4, className: 'Technomancer',
    technomancerProgrammingLanguage: 'DPS++', abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
    feats: [{ name: 'Versatile Firmware', type: 'Class Feat', level: 4, slot: 'class:4:0', choice: 'FORTRUN' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<EntryDescription name={VERSATILE_FIRMWARE_FEAT.name} entry={VERSATILE_FIRMWARE_FEAT}
      choice="FORTRUN" character={c} entries={[VERSATILE_FIRMWARE_FEAT]} deferDetails />))
    await act(async () => container.querySelector<HTMLButtonElement>('button')!.click())
    expect(container.querySelector('dialog')?.textContent).toContain('You adapt your firmware')
    expect(container.querySelector('dialog')?.textContent)
      .toContain(`Firmware Enhancement: ${TECHNOMANCER_LANGUAGE_RULES.FORTRUN.firmware}`)
  } finally { await act(async () => root.unmount()) }
})

it('shows the selected Greater Cross-platform Application hack in feat details', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const feat = GREATER_CROSS_PLATFORM_APPLICATION_FEAT
  const hackName = TECHNOMANCER_LANGUAGE_RULES.FORTRUN.greaterHack
  const hack: ContentEntry = { ...feat, id: 'fortrun-greater-hack', name: hackName, kind: 'spell', level: 1,
    description: 'Greater hack rules.', traits: ['Focus'] }
  const c: Character = { id: 'technomancer', name: 'Test', systems: ['sf2e'], level: 16, className: 'Technomancer',
    technomancerProgrammingLanguage: 'DPS++', abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
    feats: [{ name: 'Versatile Firmware', type: 'Class Feat', level: 12, slot: 'class:12:0', choice: 'FORTRUN' },
      { name: feat.name, type: 'Class Feat', level: 16, slot: 'class:16:0', choice: 'FORTRUN' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<EntryDescription name={feat.name} entry={feat} choice="FORTRUN"
      character={c} entries={[feat, hack]} deferDetails />))
    await act(async () => container.querySelector<HTMLButtonElement>('button')!.click())
    expect(container.querySelector('dialog')?.textContent).toContain(`${hackName}: Greater hack rules.`)
  } finally { await act(async () => root.unmount()) }
})

it('shows spell rules for the specific feat variant before selection', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  const feat: ContentEntry = { id: 'mask', name: 'Mask of Power', kind: 'feat', source: 'official', systems: ['pf2e'],
    level: 5, traits: ['Orc'], description: 'Mask rules.', data: {}, effects: [], updatedAt: 0 }
  const fear: ContentEntry = { ...feat, id: 'fear', name: 'Fear', kind: 'spell', level: 1,
    description: 'Fear rules.', traits: [] }
  const pain: ContentEntry = { ...fear, id: 'pain', name: 'Phantom Pain', description: 'Pain rules.' }
  const c: Character = { id: 'c', name: 'Test', systems: ['pf2e'], level: 5, ancestry: 'Orc',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], spells: [{ name: 'Fear', rank: 1, cantrip: false, entryId: 'fear' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<FeatSlots c={c} entries={[feat, fear, pain]} categories={['ancestry']} save={() => {}}
      search={{ 'ancestry:5:0:open': '1' }} onSearch={() => {}} />))
    expect(document.querySelector('[aria-label="L05 Ancestry: Mask of Power (Fear)"]')).toBeNull()
    const option = document.querySelector<HTMLButtonElement>('[aria-label="L05 Ancestry: Mask of Power (Phantom Pain)"]')!
    const details = option.closest('li')!.querySelector<HTMLButtonElement>('[aria-label="Details: Mask of Power"]')!
    await act(async () => details.click())
    const dialog = details.parentElement!.querySelector('dialog')!
    expect(dialog.textContent).toContain('Phantom Pain: Pain rules.')
    expect(dialog.textContent).not.toContain('Fear rules.')
  } finally { await act(async () => root.unmount()) }
})

it.each([[3, 1, 2], [4, 3, 6]])('rolls Battle Prayer with Religion rank %i', async (rank, success, critical) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const feat: ContentEntry = { id: 'battle-prayer', name: 'Battle Prayer', kind: 'feat', source: 'official',
    systems: ['pf2e'], level: 7, traits: ['General', 'Skill'], description: 'Prayer rules.',
    data: { actions: 'Single Action' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'c', name: 'Test', systems: ['pf2e'], level: 15, rankOverrides: { Religion: rank },
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: feat.name, type: 'Skill Feat', level: 7, slot: 'skill:8:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<FeatSlots c={c} entries={[feat]} categories={['skill']} save={() => {}} search={{}} onSearch={() => {}} />))
    expect(container.querySelector<HTMLButtonElement>('[aria-label="Roll Battle Prayer"]')!.textContent).toContain('Roll damage')
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Roll Battle Prayer"]')!.click())
    const result = container.querySelector('output[aria-label="Battle Prayer result"]')!
    expect(result.textContent).toContain('Religion d20: 1')
    expect(result.textContent).toContain(`success: ${success} alignment damage`)
    expect(result.textContent).toContain(`critical success: ${critical} alignment damage`)
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Hide Battle Prayer result"]')!.click())
    expect(container.querySelector('output')).toBeNull()
    await act(async () => root.render(<FeatSlots c={{ ...c, level: 6 }} entries={[feat]} categories={['skill']} save={() => {}} search={{}} onSearch={() => {}} />))
    expect(container.querySelector('[aria-label="Roll Battle Prayer"]')).toBeNull()
  } finally { await act(async () => root.unmount()) }
})

it('opens deferred spell details inside a searchable picker without selecting the spell', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  } })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value: function (this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  } })
  const entry: ContentEntry = {
    id: 'spell', name: 'Test Spell', kind: 'spell', source: 'official', systems: ['pf2e'], level: 1,
    traits: [], description: 'Spell rules.', data: {}, effects: [], updatedAt: 0,
  }
  const change = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  await act(async () => root.render(<SearchableSelect aria-label="Spell" value="" alwaysSearchable primaryDetails
    onChange={change} renderDetails={() => <EntryDescription name={entry.name} entry={entry} deferDetails />}>
    <option value="">Choose</option><option value={entry.id}>{entry.name}</option>
  </SearchableSelect>))
  await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Spell"]')!.click())
  const picker = document.querySelector<HTMLElement>('[role="dialog"]')!
  expect(picker.textContent).not.toContain('Spell rules.')
  const details = [...picker.querySelectorAll('button')].find(item => item.textContent === entry.name)!
  await act(async () => details.click())
  const dialog = picker.querySelector<HTMLDialogElement>('dialog')!
  expect(dialog.open).toBe(true)
  expect(dialog.textContent).toContain('Spell rules.')
  expect(document.activeElement).toBe(dialog.querySelector('h4'))
  expect(change).not.toHaveBeenCalled()
  await act(async () => dialog.close())
  expect(picker.querySelector('dialog')).toBeNull()
  await act(async () => root.unmount())
})
