// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { SkillSourcesSection } from './SkillSourcesSection'
import { getSettings, updateSettings } from './settings'
import type { Character, ContentEntry } from './types'

it('keeps large skill arrays interactive and ignores obsolete source results', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  class FakeWorker {
    static instances: FakeWorker[] = []
    onmessage?: (event: MessageEvent<Record<string, string[]>>) => void
    onerror?: (event: ErrorEvent) => void
    onmessageerror?: () => void
    postMessage = vi.fn()
    terminate = vi.fn()
    constructor() { FakeWorker.instances.push(this) }
  }
  vi.stubGlobal('Worker', FakeWorker)
  const c: Character = { id: 'large', name: 'Large', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: Array.from({ length: 100 }, (_, i) => ({ name: `Feat ${i}`, type: 'General Feat', level: 1 })),
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0, skillPicks: ['Athletics'] }
  const entries: ContentEntry[] = []
  const div = document.createElement('div')
  const root = createRoot(div)
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const previous = getSettings().autoClassSkills
  try {
    await act(async () => root.render(<SkillSourcesSection c={c} entries={entries} save={() => {}} />))
    expect(FakeWorker.instances[0].postMessage.mock.calls).toEqual([
      [{ type: 'catalog', entries }],
      [{ type: 'calculate', character: c, settings: getSettings() }],
    ])
    expect(div.querySelector('[aria-label="Athletics Trained"]')).not.toBeNull()
    expect(div.querySelector('[role="status"]')?.textContent).toContain('Calculating')
    const first = FakeWorker.instances[0]
    const changed = { ...c, skillPicks: ['Athletics', 'Stealth'] }
    await act(async () => root.render(<SkillSourcesSection c={changed} entries={entries} save={() => {}} />))
    expect(first.terminate).toHaveBeenCalled()
    const second = FakeWorker.instances[1]
    await act(async () => first.onmessage?.({ data: { Athletics: ['Old'] } } as MessageEvent))
    expect(div.textContent).not.toContain('Granted by Old')
    await act(async () => second.onmessage?.({ data: { Athletics: ['New'] } } as MessageEvent))
    expect(div.textContent).toContain('Granted by New')
    expect(div.querySelector('[role="status"]')).toBeNull()
    const updated = { ...changed, level: 2 }
    await act(async () => root.render(<SkillSourcesSection c={updated} entries={entries} save={() => {}} />))
    expect(FakeWorker.instances).toHaveLength(2)
    expect(second.postMessage).toHaveBeenLastCalledWith({ type: 'calculate', character: updated, settings: getSettings() })
    await act(async () => second.onmessage?.({ data: { Athletics: ['Updated'] } } as MessageEvent))
    const replacement: ContentEntry[] = [...entries]
    await act(async () => root.render(<SkillSourcesSection c={updated} entries={replacement} save={() => {}} />))
    expect(second.postMessage.mock.calls.slice(-2)).toEqual([
      [{ type: 'catalog', entries: replacement }],
      [{ type: 'calculate', character: updated, settings: getSettings() }],
    ])
    await act(async () => second.onmessage?.({ data: {} } as MessageEvent))
    await act(async () => updateSettings({ autoClassSkills: !previous }))
    expect(second.postMessage).toHaveBeenLastCalledWith({ type: 'calculate', character: updated, settings: getSettings() })
    await act(async () => second.onerror?.({ message: 'worker failed' } as ErrorEvent))
    expect(div.querySelector('[role="alert"]')?.textContent).toContain('Could not calculate')
    expect(div.querySelector('[aria-label="Athletics Trained"]')).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
    updateSettings({ autoClassSkills: previous })
    log.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('keeps small characters synchronous without starting a worker', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const Worker = vi.fn()
  vi.stubGlobal('Worker', Worker)
  const c: Character = { id: 'small', name: 'Small', systems: ['pf2e'], level: 1, background: 'Guard',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries: ContentEntry[] = [{ id: 'guard', name: 'Guard', systems: ['pf2e'], kind: 'background', source: 'official',
    level: 1, traits: [], description: '', effects: [], updatedAt: 0, data: { skill: 'Athletics' } }]
  const div = document.createElement('div')
  const root = createRoot(div)
  try {
    await act(async () => root.render(<SkillSourcesSection c={c} entries={entries} save={() => {}} />))
    expect(Worker).not.toHaveBeenCalled()
    expect(div.textContent).toContain('Granted by Guard background')
  } finally {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  }
})
