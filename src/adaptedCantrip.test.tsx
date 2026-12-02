// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { SpellsSection } from './SpellsSection'
import { classSpellSlots, knowsSpell } from './builder'
import { FeatChoice } from './FeatChoice'
import type { Character, ContentEntry } from './types'

const spell = (name: string, tradition: string, traits = ['Cantrip']): ContentEntry => ({
  id: name, name, kind: 'spell', systems: ['pf2e'], source: 'official', level: 1,
  traits, data: { tradition }, description: '', effects: [], updatedAt: 0,
})
const entries = [spell('Guidance', 'Occult, Arcane'), spell('Electric Arc', 'Primal'),
  spell('Other Cantrip', 'Primal'), spell('Focus Spell', 'Primal', ['Cantrip', 'Focus']),
  spell('Magic Missile', 'Arcane', []),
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
