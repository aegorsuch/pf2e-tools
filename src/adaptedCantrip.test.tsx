// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { SpellsSection } from './SpellsSection'
import { adaptiveAdeptSlotRank, classSpellSlots, knowsSpell } from './builder'
import { FeatChoice } from './FeatChoice'
import { getSettings, updateSettings } from './settings'
import type { Character, ContentEntry } from './types'

const spell = (name: string, tradition: string, traits = ['Cantrip']): ContentEntry => ({
  id: name, name, kind: 'spell', systems: ['pf2e'], source: 'official', level: 1,
  traits, data: { tradition }, description: '', effects: [], updatedAt: 0,
})
const entries = [spell('Guidance', 'Occult, Arcane'), spell('Electric Arc', 'Primal'),
  spell('Other Cantrip', 'Primal'), spell('Focus Spell', 'Primal', ['Cantrip', 'Focus']),
  spell('Magic Missile', 'Arcane', []), spell('Heal', 'Primal', []), { ...spell('Other Rank Two', 'Primal', []), level: 2 },
  ...(['Bard', 'Wizard'] as const).map(name => ({ ...spell(name, name === 'Bard' ? 'Occult' : 'Arcane'), kind: 'class' as const }))]
const character = (className: string): Character => ({
  id: 'adapted', name: 'Caster', className, systems: ['pf2e'], level: 1,
  abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 18, cha: 18 },
  feats: [{ name: 'Adapted Cantrip', type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:0' }],
  spellcasting: { ability: 'cha', tradition: className === 'Bard' ? 'Occult' : 'Arcane', rank: 1,
    slots: { 0: 5 }, prepared: { '0:0': 'Guidance' } },
  equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
})

afterEach(() => { document.body.innerHTML = ''; vi.restoreAllMocks() })
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

it.each(['Bard', 'Wizard'])('adds a normal %s class cantrip slot with adapted choices', async className => {
  let c = character(className)
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch }; render() }
  const render = () => root.render(<SpellsSection c={c} entries={entries} save={save} />)
  await act(async () => root.render(<FeatChoice c={c} entries={entries} save={save} index={0} />))
  expect(container.querySelector('select')).toBeNull()
  await act(async () => render())
  const slot = (classSpellSlots(c)?.[0] ?? 0) + 1
  const picker = container.querySelector<HTMLSelectElement>(`select[aria-label="Cantrip slot ${slot}"]`)!
  expect([...picker.options].map(option => option.value)).toContain('Electric Arc')
  expect([...picker.options].map(option => option.value)).not.toContain('Focus Spell')
  expect([...picker.options].map(option => option.value)).not.toContain('Magic Missile')
  await act(async () => { picker.value = 'Electric Arc'; picker.dispatchEvent(new Event('change', { bubbles: true })) })
  expect(c.feats[0].choice).toBe('Electric Arc')
  expect(c.spellcasting?.prepared).toMatchObject({ '0:0': 'Guidance', 'adapted-cantrip': 'Electric Arc' })
  expect(knowsSpell(c, entries, 'Electric Arc')).toBe(true)
  expect(knowsSpell({ ...c, feats: [] }, entries, 'Electric Arc')).toBe(false)
  expect(container.querySelector('select[aria-label="Cantrip slot 2"]')?.innerHTML).not.toContain('Other Cantrip')
  expect(container.textContent).toContain('Electric Arc')
  await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Clear Electric Arc spell slot"]')!.click())
  expect(knowsSpell(c, entries, 'Electric Arc')).toBe(false)
  const replacement = container.querySelector<HTMLSelectElement>(`select[aria-label="Cantrip slot ${slot}"]`)!
  expect([...replacement.options].map(option => option.value)).toContain('Other Cantrip')
  await act(async () => { replacement.value = 'Other Cantrip'; replacement.dispatchEvent(new Event('change', { bubbles: true })) })
  expect(c.feats[0].choice).toBe('Other Cantrip')
  await act(async () => root.unmount())
})

it('preserves old adapted choices and excludes cantrips selected elsewhere', async () => {
  const c = character('Wizard')
  c.feats[0].choice = 'Electric Arc'
  c.spellcasting!.prepared!['0:1'] = 'Other Cantrip'
  const container = document.createElement('div')
  const root = createRoot(container)
  await act(async () => root.render(<SpellsSection c={c} entries={entries} save={() => {}} />))
  const picker = container.querySelector<HTMLSelectElement>('select[aria-label="Cantrip slot 3"]')!
  expect([...picker.options].map(option => option.value)).toContain('Electric Arc')
  expect([...picker.options].map(option => option.value)).not.toContain('Other Cantrip')
  await act(async () => root.unmount())
})

it.each(['Bard', 'Wizard'])('adds Adaptive Adept to the highest %s class rank', async className => {
  const previous = getSettings().adaptiveAdeptBonusSlot
  updateSettings({ adaptiveAdeptBonusSlot: true })
  try {
    let c = character(className)
    c = { ...c, level: 5, feats: [{ ...c.feats[0], choice: 'Electric Arc' },
      { name: 'Adaptive Adept', type: 'Ancestry Feat', level: 5 }],
    spellcasting: { ...c.spellcasting!, prepared: { 'adapted-cantrip': 'Electric Arc' } } }
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    const save = (patch: Partial<Character>) => { c = { ...c, ...patch }; render() }
    const render = () => root.render(<SpellsSection c={c} entries={entries} save={save} />)
    await act(async () => render())
    expect(adaptiveAdeptSlotRank(c)).toBe(3)
    const picker = container.querySelector<HTMLSelectElement>('select[title="Adaptive Adept"]')!
    expect(picker.getAttribute('aria-label')).toContain('Spell Rank 3')
    const options = [...picker.options].map(option => option.value)
    expect(options).toContain('Heal')
    expect(options).toContain('Other Cantrip')
    expect(options).not.toContain('Electric Arc')
    expect(options).not.toContain('Magic Missile')
    expect(options).not.toContain('Other Rank Two')
    expect(options).not.toContain('Focus Spell')
    await act(async () => { picker.value = 'Heal'; picker.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(c.feats[1].choice).toBe('Heal')
    expect(c.spellcasting?.prepared?.['adaptive-adept']).toBe('Heal')
    expect(knowsSpell(c, entries, 'Heal')).toBe(true)
    const row = container.querySelector<HTMLButtonElement>('[aria-label="Clear Heal spell slot"]')!.closest('li')!
    expect(row.textContent).toContain('Heal (+2)')
    const cast = row.querySelector<HTMLButtonElement>('[aria-label^="Cast spell slot rank 3"]')!
    expect(cast.disabled).toBe(false)
    await act(async () => cast.click())
    expect(c.spellcasting?.spentSlots).toContain('adaptive-adept')
    c = { ...c, level: 9 }
    await act(async () => render())
    expect(adaptiveAdeptSlotRank(c)).toBe(5)
    expect(container.querySelector<HTMLButtonElement>('[aria-label="Clear Heal spell slot"]')!.closest('li')!.textContent).toContain('Heal (+4)')
    expect(adaptiveAdeptSlotRank({ ...c, level: 4 })).toBeUndefined()
    expect(knowsSpell({ ...c, feats: [c.feats[0]] }, entries, 'Heal')).toBe(false)
    await act(async () => root.unmount())
  } finally { updateSettings({ adaptiveAdeptBonusSlot: previous }) }
})

it('casts an Adaptive Adept cantrip without spending its bonus slot', async () => {
  const previous = getSettings().adaptiveAdeptBonusSlot
  updateSettings({ adaptiveAdeptBonusSlot: true })
  try {
    let c = character('Wizard')
    c = { ...c, level: 5, feats: [{ ...c.feats[0], choice: 'Electric Arc' },
      { name: 'Adaptive Adept', type: 'Ancestry Feat', level: 5 }],
    spellcasting: { ...c.spellcasting!, prepared: { 'adapted-cantrip': 'Electric Arc' } } }
    const container = document.createElement('div')
    const root = createRoot(container)
    const save = (patch: Partial<Character>) => { c = { ...c, ...patch }; render() }
    const render = () => root.render(<SpellsSection c={c} entries={entries} save={save} />)
    await act(async () => render())
    const picker = container.querySelector<HTMLSelectElement>('select[title="Adaptive Adept"]')!
    await act(async () => { picker.value = 'Other Cantrip'; picker.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(knowsSpell(c, entries, 'Other Cantrip')).toBe(true)
    const row = container.querySelector<HTMLButtonElement>('[aria-label="Clear Other Cantrip spell slot"]')!.closest('li')!
    expect(row.querySelector('[aria-label^="Cast spell slot"]')).toBeNull()
    expect(c.spellcasting?.spentSlots).toBeUndefined()
    updateSettings({ adaptiveAdeptBonusSlot: false })
    expect(adaptiveAdeptSlotRank(c)).toBeUndefined()
    expect(knowsSpell(c, entries, 'Other Cantrip')).toBe(false)
    await act(async () => root.unmount())
  } finally { updateSettings({ adaptiveAdeptBonusSlot: previous }) }
})

it('allows the ordinary rank-one Adaptive Adept choice when its bonus-slot rule is disabled', async () => {
  const previous = getSettings().adaptiveAdeptBonusSlot
  updateSettings({ adaptiveAdeptBonusSlot: false })
  try {
    let c = character('Wizard')
    c = { ...c, level: 5, feats: [{ ...c.feats[0], choice: 'Electric Arc' },
      { name: 'Adaptive Adept', type: 'Ancestry Feat', level: 5 }],
    spellcasting: { ...c.spellcasting!, prepared: { 'adapted-cantrip': 'Electric Arc' } } }
    const container = document.createElement('div')
    const root = createRoot(container)
    const save = (patch: Partial<Character>) => { c = { ...c, ...patch }; renderFeat() }
    const renderFeat = () => root.render(<FeatChoice c={c} entries={entries} save={save} index={1} />)
    await act(async () => renderFeat())
    const choice = container.querySelector<HTMLSelectElement>('select[aria-label="Adaptive Adept spell"]')!
    await act(async () => { choice.value = 'Heal'; choice.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(c.feats[1].choice).toBe('Heal')
    await act(async () => root.render(<SpellsSection c={c} entries={entries} save={() => {}} />))
    const rankOne = container.querySelector<HTMLSelectElement>('select[aria-label="Spell Rank 1 slot 1"]')!
    const rankTwo = container.querySelector<HTMLSelectElement>('select[aria-label="Spell Rank 2 slot 1"]')!
    expect([...rankOne.options].map(option => option.value)).toContain('Heal')
    expect([...rankTwo.options].map(option => option.value)).not.toContain('Heal')
    expect(container.querySelector('select[title="Adaptive Adept"]')).toBeNull()
    await act(async () => root.unmount())
  } finally { updateSettings({ adaptiveAdeptBonusSlot: previous }) }
})
