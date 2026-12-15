import { expect, it, vi } from 'vitest'
import { getSettings, updateSettings } from './settings'
import { skillRankGrantSources } from './builder'
import type { Character, ContentEntry } from './types'

it('uses the supplied settings when calculating proficiency sources', async () => {
  const previous = getSettings()
  const worker = { onmessage: undefined as ((event: MessageEvent) => void) | undefined, postMessage: vi.fn() }
  vi.stubGlobal('self', worker)
  const character: Character = { id: 'c', name: 'Test', systems: ['pf2e'], level: 7, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries: ContentEntry[] = [{ id: 'ranger', systems: ['pf2e'], kind: 'class', source: 'official',
    name: 'Ranger', level: 1, traits: [], description: '', effects: [], updatedAt: 0,
    data: { skill_proficiency: 'Trained in Nature' } }]
  try {
    await import('./skillRankSources.worker')
    worker.onmessage?.({ data: { type: 'catalog', entries } } as MessageEvent)
    worker.onmessage?.({ data: { type: 'calculate', character, settings: { ...previous, autoClassSkills: true } } } as MessageEvent)
    expect(worker.postMessage).toHaveBeenCalledWith(skillRankGrantSources(character, entries))
    expect(worker.postMessage.mock.calls[0][0].Nature).toContain('Automatic class skill advancement')
    worker.onmessage?.({ data: { type: 'calculate', character, settings: { ...previous, autoClassSkills: false } } } as MessageEvent)
    expect(worker.postMessage.mock.calls[1][0].Nature).not.toContain('Automatic class skill advancement')
    const replacement = [{ ...entries[0], data: { skill_proficiency: 'Trained in Survival' } }]
    worker.onmessage?.({ data: { type: 'catalog', entries: replacement } } as MessageEvent)
    worker.onmessage?.({ data: { type: 'calculate', character, settings: { ...previous, autoClassSkills: true } } } as MessageEvent)
    expect(worker.postMessage.mock.calls[2][0].Survival).toContain('Automatic class skill advancement')
  } finally {
    updateSettings(previous)
    vi.unstubAllGlobals()
  }
})
