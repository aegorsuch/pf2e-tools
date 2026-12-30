import { beforeEach, expect, it, vi } from 'vitest'
import type { ContentEntry } from './types'

const state = vi.hoisted(() => ({
  onMutation: (_parts: Record<string, unknown>) => {},
  all: vi.fn(),
  indexed: vi.fn(),
  count: vi.fn(),
}))
vi.mock('dexie', () => ({
  default: { on: (_name: string, callback: typeof state.onMutation) => { state.onMutation = callback } },
}))
vi.mock('./db', () => ({
  db: { content: {
    toArray: state.all,
    count: state.count,
    where: () => ({ anyOf: () => ({ distinct: () => ({ toArray: state.indexed }) }) }),
  } },
}))

import { readCatalog, readFeatCatalog } from './catalogReading'

const entry: ContentEntry = { id: 'b', name: 'B', kind: 'feat', source: 'official', systems: ['pf2e'],
  level: 1, traits: [], description: '', data: {}, effects: [], updatedAt: 1 }

beforeEach(() => {
  vi.resetAllMocks()
  state.onMutation({ 'idb://2e-builder/content/': {} })
})

it('reuses feat-check content for the full catalog without changing feat-check results', async () => {
  const all: ContentEntry[] = [entry, { ...entry, id: 'a', systems: ['sf2e'] },
    { ...entry, id: 'deleted', deleted: true }]
  state.all.mockResolvedValue(all)

  const feats = readFeatCatalog(['pf2e', 'sf2e'])
  const catalog = readCatalog(true, ['sf2e', 'pf2e'], 'ready', 'ready')
  expect(await feats).toBe(all)
  expect((await catalog).entries.map(item => item.id)).toEqual(['a', 'b'])
  expect(state.all).toHaveBeenCalledOnce()
  expect(state.indexed).not.toHaveBeenCalled()
  expect(state.count).toHaveBeenCalledTimes(2)
})

it('preserves last visible duplicate and skips malformed systems in the feat-backed catalog', async () => {
  const newer = { ...entry, name: 'Updated' }
  const invalid = { ...entry, id: 'invalid', systems: null } as unknown as ContentEntry
  const all = [entry, invalid, { ...entry, id: 'other', systems: ['sf2e'] as ContentEntry['systems'] }, newer,
    { ...entry, deleted: true }]
  state.all.mockResolvedValue(all)
  expect(await readFeatCatalog(['pf2e'])).toBe(all)
  expect((await readCatalog(true, ['pf2e'], 'ready', 'ready')).entries).toEqual([newer])
})

it('reuses feat-check content until a content mutation and keeps each query subscribed', async () => {
  const updated = [{ ...entry, name: 'Updated' }]
  state.all.mockResolvedValueOnce([entry]).mockResolvedValueOnce(updated)
  expect(await readFeatCatalog(['pf2e'])).toEqual([entry])
  expect(await readFeatCatalog(['sf2e'])).toEqual([entry])
  expect(state.all).toHaveBeenCalledOnce()
  expect(state.count).toHaveBeenCalledTimes(2)

  state.onMutation({ 'idb://2e-builder/characters/': {} })
  expect(await readFeatCatalog(['pf2e'])).toEqual([entry])
  expect(state.all).toHaveBeenCalledOnce()

  state.onMutation({ 'idb://2e-builder/content/': {} })
  expect(await readFeatCatalog(['pf2e'])).toEqual(updated)
  expect(state.all).toHaveBeenCalledTimes(2)
})

it('does not discard a newer feat-check cache when an invalidated read fails', async () => {
  let fail!: (reason: Error) => void
  state.all.mockReturnValueOnce(new Promise<ContentEntry[]>((_resolve, reject) => { fail = reject }))
    .mockResolvedValueOnce([entry])
  const old = readFeatCatalog(['pf2e'])
  state.onMutation({ 'idb://2e-builder/content/': {} })
  expect(await readFeatCatalog(['pf2e'])).toEqual([entry])
  fail(new Error('read failed'))
  await expect(old).rejects.toThrow('read failed')
  expect(await readFeatCatalog(['pf2e'])).toEqual([entry])
  expect(state.all).toHaveBeenCalledTimes(2)
})

it('retries a failed feat-check read', async () => {
  state.all.mockRejectedValueOnce(new Error('read failed')).mockResolvedValueOnce([entry])
  await expect(readFeatCatalog(['pf2e'])).rejects.toThrow('read failed')
  expect(await readFeatCatalog(['pf2e'])).toEqual([entry])
  expect(state.all).toHaveBeenCalledTimes(2)
})

it('does not replace newer content when an older read finishes after invalidation', async () => {
  let finish!: (entries: ContentEntry[]) => void
  state.all.mockReturnValue(new Promise<ContentEntry[]>(resolve => { finish = resolve }))
  const old = readFeatCatalog(['pf2e'])
  state.onMutation({ 'idb://2e-builder/content/': {} })
  state.indexed.mockResolvedValue([{ ...entry, id: 'new' }])
  expect((await readCatalog(true, ['pf2e'], 'ready', 'ready')).entries[0].id).toBe('new')
  finish([entry])
  await old
  expect((await readCatalog(true, ['pf2e'], 'ready', 'ready')).entries[0].id).toBe('new')
  expect(state.indexed).toHaveBeenCalledOnce()
})

it('keeps a newer cached read if an invalidated read fails', async () => {
  let fail!: (reason: Error) => void
  state.all.mockReturnValue(new Promise<ContentEntry[]>((_resolve, reject) => { fail = reject }))
  const old = readFeatCatalog(['pf2e'])
  state.onMutation({ 'idb://2e-builder/content/': {} })
  state.indexed.mockResolvedValue([entry])
  await readCatalog(true, ['pf2e'], 'ready', 'ready')
  fail(new Error('read failed'))
  await expect(old).rejects.toThrow('read failed')
  expect((await readCatalog(true, ['pf2e'], 'ready', 'ready')).entries).toEqual([entry])
  expect(state.indexed).toHaveBeenCalledOnce()
})
