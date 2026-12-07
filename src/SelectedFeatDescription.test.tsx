// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { SelectedFeatDescription } from './FeatSlots'
import type { Character, ContentEntry } from './types'

it('checks only visible selected feats and cancels work when they unmount', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let observer!: TestObserver
  class TestObserver {
    targets = new Set<Element>()
    callback: (entries: { target: Element; isIntersecting: boolean }[]) => void
    constructor(callback: (entries: { target: Element; isIntersecting: boolean }[]) => void) {
      this.callback = callback
      observer = this
    }
    observe(target: Element) { this.targets.add(target) }
    unobserve(target: Element) { this.targets.delete(target) }
    disconnect() { this.targets.clear() }
    show(target: Element) {
      this.callback([{ target, isIntersecting: true }])
    }
  }
  vi.stubGlobal('IntersectionObserver', TestObserver)
  const idle: (() => void)[] = []
  vi.stubGlobal('requestIdleCallback', (callback: () => void) => { idle.push(callback); return idle.length })
  const cancel = vi.fn()
  vi.stubGlobal('cancelIdleCallback', cancel)
  const feat: ContentEntry = { id: 'feat', name: 'Test feat', kind: 'feat', source: 'official', systems: ['pf2e'],
    level: 1, traits: ['Ranger'], description: '', data: { prerequisite: 'Shield Block' }, effects: [], updatedAt: 1 }
  const character: Character = { id: 'test', name: 'Test', systems: ['pf2e'], className: 'Ranger', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], equipment: [],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries = [feat, { ...feat, id: 'shield', name: 'Shield Block', data: {}, traits: ['General'] }]
  const checks = new Map()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<>
      <SelectedFeatDescription name="First" character={character} entries={entries} checkEntry={feat}
        slot={{ key: 'class:1:0', category: 'class', level: 1 }} checks={checks} deferCheck deferDetails />
      <SelectedFeatDescription name="Second" character={character} entries={entries} checkEntry={feat}
        slot={{ key: 'class:1:1', category: 'class', level: 1 }} checks={checks} deferCheck deferDetails />
    </>))
    const buttons = container.querySelectorAll('button')
    expect(observer.targets.size).toBe(2)
    expect(idle).toHaveLength(0)
    await act(async () => observer.show(buttons[0]))
    expect(observer.targets.size).toBe(1)
    expect(idle).toHaveLength(1)
    await act(async () => idle[0]())
    expect(checks.size).toBe(1)
    expect(buttons[0].textContent).not.toContain('…')
    expect(buttons[0].querySelector('[aria-label="Prerequisites unmet"]')).not.toBeNull()
    expect(buttons[1].textContent).toContain('…')
    await act(async () => observer.show(buttons[1]))
    await act(async () => root.unmount())
    expect(cancel).toHaveBeenCalledWith(2)
    expect(observer.targets.size).toBe(0)
  } finally {
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('keeps the selected feat pending until the worker returns its check', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let runIdle!: () => void
  vi.stubGlobal('IntersectionObserver', undefined)
  vi.stubGlobal('requestIdleCallback', (callback: () => void) => { runIdle = callback; return 1 })
  vi.stubGlobal('cancelIdleCallback', vi.fn())
  let worker!: TestWorker
  class TestWorker {
    messages: { type: string; id?: number }[] = []
    onmessage?: (event: { data: unknown }) => void
    onerror?: () => void
    onmessageerror?: () => void
    constructor() { worker = this }
    postMessage(message: { type: string; id?: number }) { this.messages.push(message) }
    terminate() {}
  }
  vi.stubGlobal('Worker', TestWorker)
  const feat: ContentEntry = { id: 'feat', name: 'Test feat', kind: 'feat', source: 'official', systems: ['pf2e'],
    level: 1, traits: [], description: '', data: {}, effects: [], updatedAt: 1 }
  const character: Character = { id: 'test', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], equipment: [],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SelectedFeatDescription name="Test feat" character={character} entries={[feat]}
      checkEntry={feat} slot={{ key: 'class:1:0', category: 'class', level: 1 }} checks={new Map()} deferCheck />))
    await act(async () => runIdle())
    expect(container.textContent).toContain('…')
    const request = worker.messages.find(message => message.type === 'check')!
    await act(async () => worker.onmessage?.({ data: { id: request.id, result: { missing: ['Shield Block'], manual: [] } } }))
    expect(container.textContent).not.toContain('…')
    expect(container.querySelector('[aria-label="Prerequisites unmet"]')).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
