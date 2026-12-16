// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, onTestFinished, vi } from 'vitest'
import { Achievements } from './Achievements'
import type { Character } from './types'
import { getSettings, updateSettings } from './settings'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

it('shows Pathfinder Society training checked and locked even without loaded achievement content', async () => {
  const c: Character = { id: 'test', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = vi.fn()
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  await act(async () => root.render(<Achievements c={c} entries={[]} save={save} />))
  const details = container.querySelector('details')!
  await act(async () => { details.open = true; details.dispatchEvent(new Event('toggle')) })
  const checkbox = container.querySelector<HTMLInputElement>('input[type=checkbox]')!
  expect(checkbox.closest('label')?.textContent).toContain('Trained with the Pathfinder Society')
  expect(checkbox.checked).toBe(true)
  expect(checkbox.disabled).toBe(true)
  expect(save).not.toHaveBeenCalled()
  await act(async () => root.unmount())
  container.remove()
})

it('shows automatic Lastwall training for Rangers and preserves manually selected training', async () => {
  const previous = getSettings().rangerTrainingAchievements
  onTestFinished(() => updateSettings({ rangerTrainingAchievements: previous }))
  updateSettings({ rangerTrainingAchievements: true })
  const c: Character = { id: 'ranger', name: 'Ranger', className: 'Ranger', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const lastwall = { id: 'lastwall', name: 'Everstand Stance', kind: 'feat' as const, systems: ['pf2e'] as Character['systems'],
    source: 'official' as const, level: 1, traits: [], description: '', effects: [], updatedAt: 0,
    data: { access: 'Member of the Knights of Lastwall.' } }
  const elemental = { ...lastwall, id: 'elemental', name: 'Intensified Element Stance', data: { access: 'Tian Xia origin' } }
  const entries = [lastwall, elemental]
  const save = vi.fn()
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  await act(async () => root.render(<Achievements c={c} entries={entries} save={save} />))
  const details = container.querySelector('details')!
  await act(async () => { details.open = true; details.dispatchEvent(new Event('toggle')) })
  const checkbox = () => [...container.querySelectorAll<HTMLInputElement>('input[type=checkbox]')]
    .find(input => input.closest('label')?.textContent?.includes('Trained with the Knights of Lastwall'))!
  expect(checkbox().checked).toBe(true)
  expect(checkbox().disabled).toBe(true)
  const college = [...container.querySelectorAll<HTMLInputElement>('input[type=checkbox]')]
    .find(input => input.closest('label')?.textContent?.includes('Trained with the College of Mysteries'))!
  expect(college.checked).toBe(true)
  expect(college.disabled).toBe(true)
  const horselords = () => [...container.querySelectorAll<HTMLInputElement>('input[type=checkbox]')]
    .find(input => input.closest('label')?.textContent?.includes('Trained with the Nidalese Horselords'))!
  expect(horselords().checked).toBe(true)
  expect(horselords().disabled).toBe(true)
  const tian = () => [...container.querySelectorAll<HTMLInputElement>('input[type=checkbox]')]
    .find(input => input.closest('label')?.textContent?.includes('Trained in Tian Xia elementalism'))!
  expect(tian().checked).toBe(true)
  expect(tian().disabled).toBe(true)
  await act(async () => updateSettings({ rangerTrainingAchievements: false }))
  expect(checkbox().checked).toBe(false)
  expect(checkbox().disabled).toBe(false)
  expect(tian().checked).toBe(false)
  expect(tian().disabled).toBe(false)
  await act(async () => root.render(<Achievements c={{ ...c, achievements: ['Trained with the Knights of Lastwall', 'Trained in Tian Xia elementalism'] }} entries={entries} save={save} />))
  expect(checkbox().checked).toBe(true)
  expect(checkbox().disabled).toBe(false)
  expect(tian().checked).toBe(true)
  expect(tian().disabled).toBe(false)
  expect(save).not.toHaveBeenCalled()
  await act(async () => root.unmount())
  container.remove()
})

it('shows Cleric Dedication trainings checked and unlocks them when the house rule is disabled', async () => {
  const previous = getSettings().clericTrainingAchievements
  onTestFinished(() => updateSettings({ clericTrainingAchievements: previous }))
  updateSettings({ clericTrainingAchievements: true })
  const c: Character = { id: 'cleric-dedication', name: 'Test', className: 'Fighter', systems: ['pf2e'], level: 2,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Cleric Dedication', type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries = ['Member of the Knights of Lastwall.', 'You are a member of the College of Mysteries'].map((access, index) => ({
    id: `access-${index}`, name: `Feat ${index}`, kind: 'feat' as const, systems: ['pf2e'] as Character['systems'],
    source: 'official' as const, level: 1, traits: [], description: '', effects: [], updatedAt: 0, data: { access },
  }))
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Achievements c={c} entries={entries} save={() => {}} />))
    const details = container.querySelector('details')!
    await act(async () => { details.open = true; details.dispatchEvent(new Event('toggle')) })
    for (const label of ['Trained with the Knights of Lastwall', 'Trained with the College of Mysteries']) {
      const input = [...container.querySelectorAll<HTMLInputElement>('input[type=checkbox]')]
        .find(item => item.closest('label')?.textContent?.includes(label))!
      expect(input.checked).toBe(true)
      expect(input.disabled).toBe(true)
    }
    await act(async () => updateSettings({ clericTrainingAchievements: false }))
    for (const label of ['Trained with the Knights of Lastwall', 'Trained with the College of Mysteries']) {
      const input = [...container.querySelectorAll<HTMLInputElement>('input[type=checkbox]')]
        .find(item => item.closest('label')?.textContent?.includes(label))!
      expect(input.checked).toBe(false)
      expect(input.disabled).toBe(false)
    }
  } finally {
    await act(async () => root.unmount())
    container.remove()
  }
})

it('shows Second-Mark Firebrands training for Rogue Dedication and preserves manual selection', async () => {
  const previous = getSettings().rogueTrainingAchievements
  onTestFinished(() => updateSettings({ rogueTrainingAchievements: previous }))
  updateSettings({ rogueTrainingAchievements: true })
  const c: Character = { id: 'rogue-dedication', name: 'Test', className: 'Fighter', systems: ['pf2e'], level: 2,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Rogue Dedication', type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries = [{ id: 'firebrands', name: 'Firebrands Feat', kind: 'feat' as const, systems: ['pf2e'] as Character['systems'],
    source: 'official' as const, level: 1, traits: [], description: '', effects: [], updatedAt: 0,
    data: { access: 'Second-mark members of the Firebrands have access to this feat.' } }]
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Achievements c={c} entries={entries} save={() => {}} />))
    const details = container.querySelector('details')!
    await act(async () => { details.open = true; details.dispatchEvent(new Event('toggle')) })
    const checkbox = () => [...container.querySelectorAll<HTMLInputElement>('input[type=checkbox]')]
      .find(input => input.closest('label')?.textContent?.includes('Trained with the Firebrands (Second Mark)'))!
    expect(checkbox().checked).toBe(true)
    expect(checkbox().disabled).toBe(true)
    await act(async () => updateSettings({ rogueTrainingAchievements: false }))
    expect(checkbox().checked).toBe(false)
    expect(checkbox().disabled).toBe(false)
    await act(async () => root.render(<Achievements c={{ ...c, achievements: ['Trained with the Firebrands (Second Mark)'] }} entries={entries} save={() => {}} />))
    expect(checkbox().checked).toBe(true)
    expect(checkbox().disabled).toBe(false)
  } finally { await act(async () => root.unmount()) }
})

it.each([undefined, 'Avenger'])('locks Rogue %s Red Mantis training while the house rule is enabled', async subclass => {
  const previous = getSettings().rogueTrainingAchievements
  onTestFinished(() => updateSettings({ rogueTrainingAchievements: previous }))
  updateSettings({ rogueTrainingAchievements: true })
  const c: Character = { id: 'rogue', name: 'Test', className: 'Rogue', subclass, systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries = [{ id: 'mantis', name: 'Sawtooth Grapple', kind: 'feat' as const, systems: ['pf2e'] as Character['systems'],
    source: 'official' as const, level: 1, traits: [], description: '', effects: [], updatedAt: 0,
    data: { access: 'member of the Red Mantis assassins' } }]
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Achievements c={c} entries={entries} save={() => {}} />))
    const details = container.querySelector('details')!
    await act(async () => { details.open = true; details.dispatchEvent(new Event('toggle')) })
    const checkbox = () => [...container.querySelectorAll<HTMLInputElement>('input[type=checkbox]')]
      .find(input => input.closest('label')?.textContent === 'Trained with the Red Mantis Assassins')!
    expect(checkbox().checked).toBe(true)
    expect(checkbox().disabled).toBe(true)
    await act(async () => updateSettings({ rogueTrainingAchievements: false }))
    expect(checkbox().checked).toBe(false)
    expect(checkbox().disabled).toBe(false)
    await act(async () => root.render(<Achievements c={{ ...c, achievements: ['member of the Red Mantis assassins'] }} entries={entries} save={() => {}} />))
    expect(checkbox().checked).toBe(true)
    expect(checkbox().disabled).toBe(false)
  } finally { await act(async () => root.unmount()) }
})
