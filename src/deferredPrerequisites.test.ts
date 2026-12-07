import { afterEach, expect, it, vi } from 'vitest'
import type { Character, ContentEntry } from './types'

const character: Character = {
  id: 'test', name: 'Test', systems: ['pf2e'], level: 1,
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const entry: ContentEntry = {
  id: 'test', name: 'Test', kind: 'feat', source: 'official', systems: ['pf2e'],
  level: 1, traits: [], description: '', data: {}, effects: [], updatedAt: 0,
}
const slot = { key: 'class:1:0', category: 'class' as const, level: 1 }

class TestWorker {
  static instance: TestWorker
  messages: unknown[] = []
  onmessage?: (event: { data: unknown }) => void
  onerror?: (event: { message: string }) => void
  onmessageerror?: () => void
  terminate = vi.fn()
  constructor() { TestWorker.instance = this }
  postMessage(message: unknown) { this.messages.push(message) }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('runs checks off-thread in order and discards cancelled results', async () => {
  vi.resetModules()
  vi.stubGlobal('Worker', TestWorker)
  const { requestDeferredPrerequisite } = await import('./deferredPrerequisites')
  const first = vi.fn()
  const second = vi.fn()
  const entries = [entry]
  const cancel = requestDeferredPrerequisite(character, entries, slot, entry, first, vi.fn())!
  requestDeferredPrerequisite(character, entries, slot, entry, second, vi.fn())
  const worker = TestWorker.instance
  expect(worker.messages).toHaveLength(2)
  cancel()
  worker.onmessage?.({ data: { id: 1, result: { missing: [], manual: [] } } })
  expect(first).not.toHaveBeenCalled()
  expect(worker.messages).toHaveLength(3)
  worker.onmessage?.({ data: { id: 2, result: { missing: ['Shield Block'], manual: [] } } })
  expect(second).toHaveBeenCalledWith({ missing: ['Shield Block'], manual: [] })
})

it('reports worker failures and falls back for pending checks', async () => {
  vi.resetModules()
  vi.stubGlobal('Worker', TestWorker)
  const report = vi.spyOn(console, 'error').mockImplementation(() => {})
  const { requestDeferredPrerequisite } = await import('./deferredPrerequisites')
  const fallback = vi.fn()
  requestDeferredPrerequisite(character, [entry], slot, entry, vi.fn(), fallback)
  TestWorker.instance.onerror?.({ message: 'worker unavailable' })
  expect(report).toHaveBeenCalled()
  expect(fallback).toHaveBeenCalledOnce()
  expect(TestWorker.instance.terminate).toHaveBeenCalledOnce()
  expect(requestDeferredPrerequisite(character, [entry], slot, entry, vi.fn(), fallback)).toBeUndefined()
})
