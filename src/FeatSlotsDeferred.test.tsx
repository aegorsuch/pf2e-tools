// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { FeatSlots } from './FeatSlots'
import { getSettings, updateSettings } from './settings'
import type { Character, ContentEntry } from './types'

it.each(['class', 'skill'] as const)('checks large %s sheets after rendering and discards stale checks', async category => {
  vi.useFakeTimers()
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const previous = getSettings()
  updateSettings({ planSkillPrerequisites: false })
  const entry: ContentEntry = { id: 'skill-test', systems: ['pf2e'], kind: 'feat', source: 'official',
    name: 'Skill Test', level: 1, traits: category === 'class' ? ['Ranger'] : ['General', 'Skill'],
    description: '', data: { prerequisite: 'expert in Crafting' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'large-sheet', name: 'Test', systems: ['pf2e'], className: 'Ranger', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, equipment: [], lores: [], languages: [],
    entryIds: [], extraSlots: [], updatedAt: 0, feats: [
      { name: entry.name, type: category === 'class' ? 'Class Feat' : 'Skill Feat', level: 1, slot: `${category}:1:0` },
      ...Array.from({ length: 79 }, (_, index) => ({ name: `Future ${index}`, type: 'Class Feat', level: 21 })),
    ] }
  const slots = [{ key: `${category}:1:0`, category, level: 1 }]
  const entries = [entry]
  const container = document.createElement('div')
  const root = createRoot(container)
  const render = (character: Character) => root.render(<FeatSlots c={character} entries={entries} save={() => {}}
    categories={[category]} plannedFeatSlots={slots} onSearch={() => {}} />)
  try {
    await act(async () => render(c))
    expect(container.textContent).toContain('Skill Test …')
    expect(container.querySelector('[aria-label="Prerequisites unmet"]')).toBeNull()
    await act(async () => render({ ...c, rankOverrides: { Crafting: 2 } }))
    await act(async () => vi.runAllTimers())
    expect(container.textContent).not.toContain('Skill Test …')
    expect(container.querySelector('[aria-label="Prerequisites unmet"]')).toBeNull()
    await act(async () => render(c))
    expect(container.textContent).toContain('Skill Test …')
    await act(async () => vi.runAllTimers())
    expect(container.querySelector('[aria-label="Prerequisites unmet"]')).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
    updateSettings(previous)
    vi.unstubAllGlobals()
    vi.useRealTimers()
  }
})
