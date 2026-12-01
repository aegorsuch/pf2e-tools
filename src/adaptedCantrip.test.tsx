// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { SpellsSection } from './SpellsSection'
import { classSpellSlots } from './builder'
import { FeatChoice } from './FeatChoice'
import type { Character, ContentEntry } from './types'

const spell = (name: string, tradition: string, traits = ['Cantrip']): ContentEntry => ({
  id: name, name, kind: 'spell', systems: ['pf2e'], source: 'official', level: 1,
  traits, data: { tradition }, description: '', effects: [], updatedAt: 0,
})
const entries = [spell('Guidance', 'Occult'), spell('Electric Arc', 'Primal'),
  spell('Focus Spell', 'Primal', ['Cantrip', 'Focus']), spell('Magic Missile', 'Arcane', []),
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

it.each(['Bard', 'Wizard'])('adds an adapted cantrip to the %s spell list without overwriting slots', async className => {
  const c = character(className)
  const save = vi.fn()
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  await act(async () => root.render(<FeatChoice c={c} entries={entries} save={save} index={0} />))
  const picker = container.querySelector<HTMLSelectElement>('select[aria-label="Adapted Cantrip"]')!
  expect([...picker.options].map(option => option.value)).toContain('Electric Arc')
  expect([...picker.options].map(option => option.value)).not.toContain('Focus Spell')
  expect([...picker.options].map(option => option.value)).not.toContain('Magic Missile')
  await act(async () => { picker.value = 'Electric Arc'; picker.dispatchEvent(new Event('change', { bubbles: true })) })
  expect(save).toHaveBeenCalledOnce()
  const patch = save.mock.calls[0][0]
  expect(patch.feats[0].choice).toBe('Electric Arc')
  expect(patch.spellcasting).toBeUndefined()
  const updated = { ...c, ...patch }
  expect(updated.spellcasting?.prepared).toEqual(c.spellcasting?.prepared)
  expect(updated.spellcasting?.slots).toEqual(c.spellcasting?.slots)
  expect(classSpellSlots(updated)).toEqual(classSpellSlots(c))
  await act(async () => root.render(<SpellsSection c={updated} entries={entries} save={save} />))
  expect(container.querySelector('select[aria-label="Cantrip slot 2"]')?.innerHTML).toContain('Electric Arc')
  expect(container.querySelector('select[aria-label="Adapted Cantrip"]')).toBeNull()
  await act(async () => root.unmount())
})

it('excludes cantrips already selected elsewhere', async () => {
  const c = character('Wizard')
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  const render = (next: Character) => root.render(<FeatChoice c={next} entries={entries} save={() => {}} index={0} />)
  await act(async () => render({ ...c, spells: [{ name: 'Electric Arc', entryId: 'Electric Arc', rank: 1, cantrip: true }] }))
  const picker = container.querySelector<HTMLSelectElement>('select[aria-label="Adapted Cantrip"]')!
  expect([...picker.options].map(option => option.value)).not.toContain('Electric Arc')
  await act(async () => root.unmount())
})
