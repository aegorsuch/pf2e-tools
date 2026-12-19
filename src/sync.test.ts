import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Adventure } from './adventures'

const backend = vi.hoisted(() => ({
  auth: {
    initialize: vi.fn(),
    getSession: vi.fn(),
    getUser: vi.fn(),
    onAuthStateChange: vi.fn(),
    signInWithOAuth: vi.fn(),
    signOut: vi.fn(),
  },
  from: vi.fn(),
}))
const database = vi.hoisted(() => ({ table: vi.fn(), transaction: vi.fn() }))
const liveQuery = vi.hoisted(() => vi.fn())

vi.mock('@supabase/supabase-js', () => ({ createClient: () => backend }))
vi.mock('./db', () => ({ db: database }))
vi.mock('dexie', () => ({ liveQuery }))
const auth = backend.auth

beforeEach(() => {
  vi.resetModules()
  vi.resetAllMocks()
  vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co')
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'public-test-key')
  vi.stubGlobal('window', { location: { origin: 'https://example.com' } })
  vi.stubGlobal('localStorage', { getItem: vi.fn(() => null), setItem: vi.fn() })
  Object.assign(database, {
    adventures: { toArray: async () => [], bulkGet: async () => [], orderBy: () => ({
      primaryKeys: async () => [], keys: async () => [], last: async () => undefined,
    }) },
    adventureFiles: { get: async () => undefined, delete: vi.fn() },
    encounters: { filter: () => ({ modify: vi.fn() }) },
  })
  auth.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } })
  auth.initialize.mockResolvedValue({ error: null })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('automatic sync', () => {
  it('clears a failed status when a quiet retry succeeds without changes', async () => {
    vi.useFakeTimers()
    const windowEvents = new EventTarget()
    vi.stubGlobal('window', windowEvents)
    vi.stubGlobal('navigator', { onLine: true })
    liveQuery.mockReturnValue({
      subscribe: ({ next }: { next: (value: undefined[]) => void }) => {
        next([undefined, undefined])
        return { unsubscribe: vi.fn() }
      },
    })
    Object.assign(database, {
      characters: { bulkGet: async () => [], orderBy: () => ({
        primaryKeys: async () => [], keys: async () => [], last: async () => undefined,
      }) },
      content: { where: () => ({ equals: () => ({ toArray: async () => [] }) }) },
    })
    auth.getUser.mockResolvedValueOnce({ data: { user: null }, error: new Error('Failed to fetch') })
      .mockResolvedValue({ data: { user: { id: 'user' } }, error: null })
    const index = { order: () => ({ range: async () => ({ data: [], error: null }) }) }
    backend.from.mockImplementation((table: string) => {
      if (table === 'user_settings') return { select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
      }) }
      return {
        delete: () => ({ eq: () => ({ like: async () => ({ error: null }) }) }),
        select: () => ({ ...index, not: () => index }),
      }
    })
    const { startAutoSync } = await import('./sync')
    const status = vi.fn()
    const stop = startAutoSync(status)
    await vi.advanceTimersByTimeAsync(2000)
    expect(status).toHaveBeenLastCalledWith('Backup failed: Error: Failed to fetch')
    windowEvents.dispatchEvent(new Event('focus'))
    await vi.advanceTimersByTimeAsync(2000)
    expect(status).toHaveBeenLastCalledWith(expect.stringMatching(/^Backed up /))
    stop()
  })
})

describe('authentication', () => {
  it('recognizes signed-in users without an email address', async () => {
    const user = { id: 'github-user' }
    auth.getSession.mockResolvedValue({ data: { session: { user } }, error: null })
    const { onAuthChange } = await import('./sync')
    const changed = vi.fn()
    const failed = vi.fn()
    const stop = onAuthChange(changed, failed)
    await vi.waitFor(() => expect(changed).toHaveBeenCalledWith(user))
    expect(failed).not.toHaveBeenCalled()
    stop()
  })

  it('does not overwrite a newer local spell change with an in-flight remote pull', async () => {
    const local = { id: 'character', updatedAt: 30, spells: ['New spell'] }
    const target = { get: vi.fn().mockResolvedValue(local), put: vi.fn() }
    database.table.mockReturnValue(target)
    database.transaction.mockImplementation(async (_mode, _table, action) => action())
    const { applyRemoteRows } = await import('./sync')
    await applyRemoteRows('characters', [{ id: 'character', updatedAt: 20 }])
    expect(target.put).not.toHaveBeenCalled()
    await applyRemoteRows('characters', [{ id: 'character', updatedAt: 40 }])
    expect(target.put).toHaveBeenCalledWith({ id: 'character', updatedAt: 40 })
  })

  it('removes retired Shadowpiercer Dancer’s Spears from newer remote characters', async () => {
    const target = { get: vi.fn().mockResolvedValue(undefined), put: vi.fn() }
    database.table.mockReturnValue(target)
    database.transaction.mockImplementation(async (_mode, _table, action) => action())
    const body = { id: 'character', updatedAt: Date.now() + 1000,
      weapons: [{ id: 'retired', name: "Shadowpiercer (Dancer's Spear)", potency: 0, striking: 0, runes: [] },
        { id: 'kept', name: 'Shadowpiercer (Spear)', potency: 0, striking: 0, runes: [] }],
      equipment: [{ name: "Shadowpiercer Dancer's Spear", qty: 1 }] }
    const { applyRemoteRows } = await import('./sync')
    expect(await applyRemoteRows('characters', [body])).toEqual(['character'])
    expect(target.put).toHaveBeenCalledWith({ ...body, weapons: [body.weapons[1]], equipment: [], updatedAt: body.updatedAt + 1 })
  })

  it('removes retired SLARP Plasma Casters from pulled characters and tombstones pulled catalog entries', async () => {
    const target = { get: vi.fn().mockResolvedValue(undefined), put: vi.fn() }
    database.table.mockReturnValue(target)
    database.transaction.mockImplementation(async (_mode, _table, action) => action())
    const body = { id: 'character', updatedAt: Date.now() + 1000,
      weapons: [{ id: 'owned', name: 'Superior SLARP Plasma Caster', potency: 0, striking: 0, runes: [] },
        { id: 'kept', name: 'SLARP Rapid Laser Pistol', potency: 0, striking: 0, runes: [] }],
      equipment: [{ name: 'SLARP Plasma Caster', qty: 1 }, { name: 'Plasma Caster', qty: 1 }] }
    const { applyRemoteRows } = await import('./sync')
    expect(await applyRemoteRows('characters', [body])).toEqual(['character'])
    expect(target.put).toHaveBeenCalledWith({ ...body, weapons: [body.weapons[1]], equipment: [body.equipment[1]], updatedAt: body.updatedAt + 1 })
    const content = { id: 'homebrew:slarp-plasma-caster:superior', updatedAt: Date.now() + 1000 }
    expect(await applyRemoteRows('content', [content])).toEqual([content.id])
    expect(target.put).toHaveBeenCalledWith({ ...content, deleted: true, updatedAt: content.updatedAt + 1 })
  })

  it('backs up a remote character after removing its retired Shadowpiercer', async () => {
    const body = { id: 'remote', updatedAt: 20,
      weapons: [{ id: 'retired', name: "Shadowpiercer (Dancer's Spear)", potency: 0, striking: 0, runes: [] }],
      equipment: [] }
    let stored: typeof body | undefined
    const target = { get: vi.fn(async () => stored), put: vi.fn(async value => { stored = value }) }
    database.table.mockReturnValue(target)
    database.transaction.mockImplementation(async (_mode, _table, action) => action())
    Object.assign(database, {
      characters: { orderBy: () => ({ primaryKeys: async () => [], keys: async () => [] }),
        bulkGet: async () => stored ? [stored] : [] },
      content: { where: () => ({ equals: () => ({ toArray: async () => [] }) }) },
    })
    auth.getUser.mockResolvedValue({ data: { user: { id: 'user' } }, error: null })
    const upsert = vi.fn().mockResolvedValue({ error: null })
    backend.from.mockImplementation((table: string) => {
      if (table === 'user_settings') return { select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
      }) }
      if (table === 'adventures') return { select: () => ({
        order: () => ({ range: async () => ({ data: [], error: null }) }),
      }) }
      if (table === 'content') return {
        delete: () => ({ eq: () => ({ like: async () => ({ error: null }) }) }),
        select: () => ({ not: () => ({ order: () => ({ range: async () => ({ data: [], error: null }) }) }) }),
      }
      return { upsert, select: (columns: string) => columns === 'body'
        ? { in: async () => ({ data: [{ body }], error: null }) }
        : { order: () => ({ range: async () => ({ data: [{ id: body.id, updated_at: body.updatedAt }], error: null }) }) } }
    })
    const { syncAll } = await import('./sync')
    await syncAll()
    expect(upsert).toHaveBeenCalledWith([expect.objectContaining({
      id: body.id, user_id: 'user', updated_at: expect.any(Number),
      body: expect.objectContaining({ weapons: [] }),
    })])
    expect(stored?.updatedAt).toBeGreaterThan(body.updatedAt)
  })

  it('reports session initialization errors', async () => {
    auth.getSession.mockResolvedValue({ data: { session: null }, error: new Error('Invalid callback') })
    const { onAuthChange } = await import('./sync')
    const failed = vi.fn()
    const stop = onAuthChange(vi.fn(), failed)
    await vi.waitFor(() => expect(failed).toHaveBeenCalledWith('Invalid callback'))
    stop()
  })

  it('surfaces callback failures that getSession would otherwise hide', async () => {
    auth.initialize.mockResolvedValue({ error: new Error('Invalid API key') })
    auth.getSession.mockResolvedValue({ data: { session: null }, error: null })
    const { onAuthChange } = await import('./sync')
    const failed = vi.fn()
    const stop = onAuthChange(vi.fn(), failed)
    await vi.waitFor(() => expect(failed).toHaveBeenCalledWith('Invalid API key'))
    expect(auth.getSession).not.toHaveBeenCalled()
    stop()
  })

  it('throws OAuth errors instead of silently ignoring them', async () => {
    auth.signInWithOAuth.mockResolvedValue({ error: new Error('Provider disabled') })
    const { signInWithGitHub } = await import('./sync')
    await expect(signInWithGitHub()).rejects.toThrow('Provider disabled')
  })

  it('does not report successful sync without an authenticated user', async () => {
    auth.getUser.mockResolvedValue({ data: { user: null }, error: null })
    const { syncAll } = await import('./sync')
    await expect(syncAll()).rejects.toThrow('Sign in before syncing')
  })
})

describe('adventure progress sync', () => {
  it('backs up journal, scenes, objectives and completion without reading or uploading original PDFs', async () => {
    const body: Adventure = { id: 'adventure', title: 'Gate', fileName: 'gate.pdf', pageCount: 3, currentPage: 2,
      canCopy: true, status: 'in-progress', notes: 'Saved', pdfHash: '0'.repeat(64), updatedAt: 30,
      pdfBackup: { version: 1, ownerId: '00000000-0000-4000-8000-000000000001',
        uploadId: '00000000-0000-4000-8000-000000000002', hash: '0'.repeat(64), size: 16, parts: 1 },
      objectives: [{ id: 'key', title: 'Find key', notes: 'Search gate.', sceneId: 'gate' }],
      bookmarks: [{ id: 'gate', page: 2, label: 'Gate', notes: 'GM notes', prompt: 'A gate.',
        choices: [{ id: 'search', kind: 'action', label: 'Search', response: '', completeObjectiveIds: ['key'] }] }],
      session: { startedAt: 1, gmConsent: false, partyIds: ['hero'], completedLocations: ['gate'],
        completedObjectives: ['key'], journal: [{ id: 'note', kind: 'note', text: 'Reached gate', createdAt: 1, page: 2, sceneId: 'gate' }] } }
    const getFile = vi.fn()
    Object.assign(database, {
      characters: { orderBy: () => ({ primaryKeys: async () => [], keys: async () => [] }), bulkGet: async () => [] },
      content: { where: () => ({ equals: () => ({ toArray: async () => [] }) }) },
      adventures: { toArray: async () => [body], bulkGet: async () => [body],
        orderBy: () => ({ primaryKeys: async () => [body.id], keys: async () => [body.updatedAt] }) },
      adventureFiles: { get: getFile },
    })
    auth.getUser.mockResolvedValue({ data: { user: { id: 'user' } }, error: null })
    const upsert = vi.fn().mockResolvedValue({ error: null })
    const emptyIndex = { order: () => ({ range: async () => ({ data: [], error: null }) }) }
    backend.from.mockImplementation((table: string) => {
      if (table === 'user_settings') return { select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
      }) }
      return { upsert, delete: () => ({ eq: () => ({ like: async () => ({ error: null }) }) }),
        select: () => ({ ...emptyIndex, not: () => emptyIndex }) }
    })
    const { syncAll } = await import('./sync')
    expect(await syncAll()).toBe(1)
    expect(upsert).toHaveBeenCalledWith([{ id: body.id, user_id: 'user', updated_at: 30, body }])
    expect(getFile).not.toHaveBeenCalled()
    upsert.mockResolvedValueOnce({ error: new Error('Adventure changed on another device') })
    await expect(syncAll()).rejects.toThrow('Adventure changed on another device')
  })

  it('restores newer remote progress and never overwrites newer local journal changes', async () => {
    const local = { id: 'book', updatedAt: 30, session: { journal: [{ text: 'Local' }] } }
    const target = { get: vi.fn().mockResolvedValue(local), put: vi.fn() }
    database.table.mockReturnValue(target)
    database.transaction.mockImplementation(async (_mode, _tables, action) => action())
    const { applyRemoteRows } = await import('./sync')
    await applyRemoteRows('adventures', [{ id: 'book', updatedAt: 20 }])
    expect(target.put).not.toHaveBeenCalled()
    const remote = { id: 'book', updatedAt: 40, objectives: [{ id: 'key', title: 'Find key', notes: '' }],
      pdfBackup: { version: 1, ownerId: '00000000-0000-4000-8000-000000000001',
        uploadId: '00000000-0000-4000-8000-000000000002', hash: '0'.repeat(64), size: 16, parts: 1 },
      session: { journal: [{ text: 'Cloud' }], completedObjectives: ['key'] } }
    await applyRemoteRows('adventures', [remote])
    expect(target.put).toHaveBeenCalledWith(remote)
  })

  it('applies remote deletion markers and removes local PDFs and encounter links', async () => {
    const target = { get: vi.fn().mockResolvedValue({ id: 'book', updatedAt: 50 }), put: vi.fn() }
    const removeFile = vi.fn()
    const encounter = { id: 'fight', updatedAt: 10, adventure: { id: 'book', page: 1 }, mapImage: new Blob(['map']) }
    Object.assign(database, { adventureFiles: { delete: removeFile }, encounters: { filter: (predicate: (value: typeof encounter) => boolean) =>
      ({ modify: async (update: (value: typeof encounter) => void) => { if (predicate(encounter)) update(encounter) } }) } })
    database.table.mockReturnValue(target)
    database.transaction.mockImplementation(async (_mode, _tables, action) => action())
    const { applyRemoteRows } = await import('./sync')
    const deleted = { id: 'book', updatedAt: 20, deleted: true }
    await applyRemoteRows('adventures', [deleted])
    expect(target.put).toHaveBeenCalledWith(deleted)
    expect(removeFile).toHaveBeenCalledWith('book')
    expect(encounter.adventure).toBeUndefined()
    expect(encounter.mapImage).toBeInstanceOf(Blob)
  })

  it('schedules backup for adventure changes independently of character and homebrew timestamps', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('navigator', { onLine: false })
    vi.stubGlobal('window', new EventTarget())
    let emit: (values: unknown[]) => void = () => {}
    liveQuery.mockReturnValue({ subscribe: ({ next }: { next: typeof emit }) => {
      emit = next
      return { unsubscribe: vi.fn() }
    } })
    const { startAutoSync } = await import('./sync')
    const status = vi.fn()
    const stop = startAutoSync(status)
    emit([undefined, undefined, '10'])
    await vi.advanceTimersByTimeAsync(2000)
    expect(status).toHaveBeenCalledOnce()
    emit([undefined, undefined, '11'])
    await vi.advanceTimersByTimeAsync(2000)
    expect(status).toHaveBeenCalledTimes(2)
    stop()
  })
})

describe('settings sync', () => {
  it('defaults the training limit on for older settings and persists an explicit opt-out', async () => {
    vi.mocked(localStorage.getItem).mockReturnValue(JSON.stringify({
      settings: { rangerSnarecrafter: false }, updatedAt: 10,
    }))
    const settings = await import('./settings')
    expect(settings.getSettings().singleTrainingFeats).toBe(true)
    expect(settings.getSettings().championFormNoFlight).toBe(true)
    expect(settings.getSettings().rangerCavalier).toBe(true)
    expect(settings.getSettings().orderExplorerSkills).toBe(true)
    expect(settings.getSettings().bucklerMeleeFinesse).toBe(true)
    expect(settings.getSettings().unarmedCountsAsWeapons).toBe(true)
    expect(settings.getSettings().barbarianIgnoreAgile).toBe(true)
    expect(settings.getSettings().cyborgTestSubject).toBe(true)
    expect(settings.getSettings().disableBeastmasterWardenSpells).toBe(true)
    expect(settings.getSettings().singleAdditionalArms).toBe(true)
    expect(settings.getSettings().singleAugmentedBody).toBe(true)
    expect(settings.getSettings().exclusiveCyborgHearts).toBe(true)
    expect(settings.getSettings().innateAutoHeighten).toBe(true)
    expect(settings.getSettings().deityLore).toBe(true)
    expect(settings.getSettings().protectCompanionAll).toBe(true)
    settings.updateSettings({ singleTrainingFeats: false, championFormNoFlight: false, orderExplorerSkills: false, unarmedCountsAsWeapons: false, barbarianIgnoreAgile: false, singleAdditionalArms: false, singleAugmentedBody: false, exclusiveCyborgHearts: false })
    settings.updateSettings({ bucklerMeleeFinesse: false, rangerCavalier: false, innateAutoHeighten: false, deityLore: false,
      disableBeastmasterWardenSpells: false, protectCompanionAll: false })
    const saved = vi.mocked(localStorage.setItem).mock.lastCall?.[1]
    if (!saved) throw new Error('Settings were not persisted')
    vi.mocked(localStorage.getItem).mockReturnValue(saved)
    vi.resetModules()
    const reloaded = await import('./settings')
    expect(reloaded.getSettings().singleTrainingFeats).toBe(false)
    expect(reloaded.getSettings().championFormNoFlight).toBe(false)
    expect(reloaded.getSettings().rangerCavalier).toBe(false)
    expect(reloaded.getSettings().orderExplorerSkills).toBe(false)
    expect(reloaded.getSettings().bucklerMeleeFinesse).toBe(false)
    expect(reloaded.getSettings().innateAutoHeighten).toBe(false)
    expect(reloaded.getSettings().deityLore).toBe(false)
    expect(reloaded.getSettings().protectCompanionAll).toBe(false)
    expect(reloaded.getSettings().unarmedCountsAsWeapons).toBe(false)
    expect(reloaded.getSettings().barbarianIgnoreAgile).toBe(false)
    expect(reloaded.getSettings().disableBeastmasterWardenSpells).toBe(false)
    expect(reloaded.getSettings().singleAdditionalArms).toBe(false)
    expect(reloaded.getSettings().singleAugmentedBody).toBe(false)
    expect(reloaded.getSettings().exclusiveCyborgHearts).toBe(false)
    reloaded.applySyncedSettings({ singleTrainingFeats: true, championFormNoFlight: true, orderExplorerSkills: true,
      disableBeastmasterWardenSpells: false }, reloaded.getSettingsUpdatedAt() + 1)
    expect(reloaded.getSettings().singleTrainingFeats).toBe(true)
    expect(reloaded.getSettings().championFormNoFlight).toBe(true)
    expect(reloaded.getSettings().orderExplorerSkills).toBe(true)
    expect(reloaded.getSettings().deityLore).toBe(true)
    expect(reloaded.getSettings().disableBeastmasterWardenSpells).toBe(false)
    expect(reloaded.getSettings().bucklerMeleeFinesse).toBe(true)
    expect(reloaded.getSettings().unarmedCountsAsWeapons).toBe(true)
    expect(reloaded.getSettings().barbarianIgnoreAgile).toBe(true)
    expect(reloaded.getSettings().singleAdditionalArms).toBe(true)
    expect(reloaded.getSettings().exclusiveCyborgHearts).toBe(true)
    reloaded.applySyncedSettings({ rangerSnarecrafter: false }, reloaded.getSettingsUpdatedAt() + 1)
    expect(reloaded.getSettings().disableBeastmasterWardenSpells).toBe(true)
  })

  it('pulls newer settings from the signed-in account', async () => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => JSON.stringify({ rangerSnarecrafter: false })),
      setItem: vi.fn(),
    })
    const remote = { rangerSnarecrafter: true }
    const maybeSingle = vi.fn().mockResolvedValue({ data: { updated_at: 20, body: remote }, error: null })
    const select = vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle })) }))
    backend.from.mockReturnValue({ select, upsert: vi.fn() })

    const { syncUserSettings } = await import('./sync')
    await syncUserSettings('github-user')

    const { getSettings, getSettingsUpdatedAt } = await import('./settings')
    expect(getSettings().rangerSnarecrafter).toBe(true)
    expect(getSettingsUpdatedAt()).toBe(20)
    expect(backend.from).toHaveBeenCalledWith('user_settings')
  })

  it('uses remote settings to resolve equal timestamps from legacy installs', async () => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => JSON.stringify({ rangerSnarecrafter: false })),
      setItem: vi.fn(),
    })
    const maybeSingle = vi.fn().mockResolvedValue({
      data: { updated_at: 1, body: { rangerSnarecrafter: true } },
      error: null,
    })
    const select = vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle })) }))
    backend.from.mockReturnValue({ select, upsert: vi.fn() })

    const { syncUserSettings } = await import('./sync')
    await syncUserSettings('github-user')

    const { getSettings } = await import('./settings')
    expect(getSettings().rangerSnarecrafter).toBe(true)
  })

  it('pushes changed local settings when they are newer than remote settings', async () => {
    const maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null })
    const select = vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle })) }))
    const upsert = vi.fn().mockResolvedValue({ error: null })
    backend.from.mockReturnValue({ select, upsert })
    const { updateSettings } = await import('./settings')
    updateSettings({ rangerSnarecrafter: true })

    const { syncUserSettings } = await import('./sync')
    await syncUserSettings('github-user')

    expect(upsert).toHaveBeenCalledWith(expect.objectContaining({
      user_id: 'github-user',
      body: expect.objectContaining({ rangerSnarecrafter: true }),
    }))
  })
})
