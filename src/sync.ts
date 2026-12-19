import { createClient, type User } from '@supabase/supabase-js'
import { liveQuery } from 'dexie'
import { db } from './db'
import { removeRetiredShadowpiercerDancerSpear, removeRetiredSlarpPlasmaCaster, retireSlarpPlasmaCasterContent } from './retiredWeapons'
import { applySyncedSettings, getSettings, getSettingsUpdatedAt, subscribeSettings } from './settings'
import { adventurePdfHash } from './adventures'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabase = url && key ? createClient(url, key) : null

const redirectTo = () => window.location.origin + import.meta.env.BASE_URL

export async function signInWithGitHub() {
  if (!supabase) throw new Error('Supabase is not configured')
  const { error } = await supabase.auth.signInWithOAuth({ provider: 'github', options: { redirectTo: redirectTo() } })
  if (error) throw error
}

export async function signOut() {
  if (!supabase) throw new Error('Supabase is not configured')
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export function onAuthChange(cb: (user: User | null) => void, onError: (message: string) => void) {
  if (!supabase) return () => {}
  let live = true
  let receivedEvent = false
  // getSession() does not forward errors from the SDK's initial OAuth callback processing.
  const loadSession = async () => {
    const initialized = await supabase!.auth.initialize()
    if (initialized.error) throw initialized.error
    return supabase!.auth.getSession()
  }
  loadSession().then(({ data, error }) => {
    if (!live) return
    if (error) onError(error.message)
    else if (!receivedEvent) cb(data.session?.user ?? null)
  }).catch((error: unknown) => {
    if (live) onError(error instanceof Error ? error.message : String(error))
  })
  const { data } = supabase.auth.onAuthStateChange((_e, session) => {
    receivedEvent = true
    if (live) cb(session?.user ?? null)
  })
  return () => {
    live = false
    data.subscription.unsubscribe()
  }
}

type Table = 'characters' | 'content' | 'adventures'

// Official (Archives of Nethys) entries are re-imported on every device, so only homebrew is synced
const OFFICIAL_PREFIX = 'aon:'

const PAGE = 1000
const CHUNK = 200

const chunks = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n))

export async function applyRemoteRows(table: Table, bodies: { id: string; updatedAt: number }[]) {
  const target = db.table<{ id: string; updatedAt: number }, string>(table)
  const migratedIds: string[] = []
  await db.transaction('rw', table === 'adventures' ? [target, db.adventureFiles, db.encounters] : [target], async () => {
    for (const body of bodies) {
      const current = await target.get(body.id)
      const deleted = table === 'adventures' && 'deleted' in body && body.deleted === true
      if (!current || current.updatedAt < body.updatedAt
        || deleted && (!('deleted' in current) || current.deleted !== true || current.updatedAt !== body.updatedAt)) {
        const updated = table === 'characters' ? removeRetiredSlarpPlasmaCaster(removeRetiredShadowpiercerDancerSpear(body))
          : table === 'content' ? retireSlarpPlasmaCasterContent(body) : body
        await target.put(updated)
        if (table === 'adventures' && 'deleted' in body && body.deleted === true) {
          await db.adventureFiles.delete(body.id)
          await db.encounters.filter(encounter => encounter.adventure?.id === body.id).modify(encounter => {
            delete encounter.adventure
            encounter.updatedAt = Math.max(Date.now(), encounter.updatedAt + 1)
          })
        }
        if (updated !== body) migratedIds.push(updated.id)
      }
    }
  })
  return migratedIds
}

// Supabase caps responses at 1000 rows, so page through id/updated_at (bodies are fetched only when needed).
async function fetchRemoteIndex(table: Table) {
  const index = new Map<string, { updatedAt: number; deleted: boolean }>()
  for (let from = 0; ; from += PAGE) {
    let q = table === 'adventures' ? supabase!.from(table).select('id, updated_at, deleted:body->deleted')
      : supabase!.from(table).select('id, updated_at')
    if (table === 'content') q = q.not('id', 'like', `${OFFICIAL_PREFIX}%`)
    const { data, error } = await q.order('id').range(from, from + PAGE - 1)
    if (error) throw error
    for (const r of data ?? []) index.set(r.id as string, { updatedAt: r.updated_at as number, deleted: 'deleted' in r && r.deleted === true })
    if ((data?.length ?? 0) < PAGE) return index
  }
}

// Last-write-wins sync keyed on updatedAt. Rows are stored as { id, user_id, updated_at, body }.
async function syncTable(table: Table, userId: string): Promise<number> {
  if (!supabase) return 0
  // Compare via the updatedAt index so unchanged characters (and their pictures) are never loaded.
  let stamps: { id: string; updatedAt: number }[]
  if (table !== 'content') {
    const target = table === 'characters' ? db.characters : db.adventures
    const ordered = target.orderBy('updatedAt')
    const [ids, times] = await Promise.all([ordered.primaryKeys(), target.orderBy('updatedAt').keys()])
    stamps = ids.map((id, i) => ({ id: String(id), updatedAt: Number(times[i]) }))
  } else {
    stamps = (await db.content.where('source').equals('homebrew').toArray()) as { id: string; updatedAt: number }[]
  }
  const remote = await fetchRemoteIndex(table)

  const pushStamps = stamps.filter((l) => !remote.get(l.id)?.deleted && (remote.get(l.id)?.updatedAt ?? -1) < l.updatedAt)
  const bodies = table !== 'content'
    ? (await (table === 'characters' ? db.characters : db.adventures).bulkGet(pushStamps.map(stamp => stamp.id)))
      .filter((body): body is NonNullable<typeof body> => !!body)
    : pushStamps as unknown as { id: string; updatedAt: number }[]
  const toPush = bodies.map((l) => ({ id: l.id, user_id: userId, updated_at: l.updatedAt, body: l }))
  for (const c of chunks(toPush, CHUNK)) {
    const { error } = await supabase.from(table).upsert(c)
    if (error) throw error
  }

  const localMap = new Map(stamps.map((l) => [l.id, l.updatedAt]))
  const localDeletions = table === 'adventures' ? new Set(
    (await db.adventures.bulkGet([...remote].filter(([id, row]) => row.deleted && localMap.get(id) === row.updatedAt).map(([id]) => id)))
      .filter((body): body is NonNullable<typeof body> => body?.deleted === true).map(body => body.id),
  ) : new Set<string>()
  const toPull = [...remote].filter(([id, row]) => row.deleted
    ? localMap.get(id) !== row.updatedAt || !localDeletions.has(id)
    : (localMap.get(id) ?? -1) < row.updatedAt).map(([id]) => id)
  const migratedIds: string[] = []
  for (const c of chunks(toPull, 100)) {
    const { data, error } = await supabase.from(table).select('body').in('id', c)
    if (error) throw error
    const bodies = (data ?? []).map((r) => r.body)
    migratedIds.push(...await applyRemoteRows(table, bodies))
  }
  if (migratedIds.length) {
    const migrated = (await (table === 'characters' ? db.characters.bulkGet(migratedIds) : db.content.bulkGet(migratedIds)))
      .filter((body): body is NonNullable<typeof body> => !!body)
    for (const c of chunks(migrated.map(body => ({ id: body.id, user_id: userId, updated_at: body.updatedAt, body })), CHUNK)) {
      const { error } = await supabase.from(table).upsert(c)
      if (error) throw error
    }
  }
  return toPush.length + toPull.length
}

// Backs up automatically: debounced sync after character/homebrew/adventure changes,
// when the connection returns, and when the app regains focus.
export function startAutoSync(onStatus: (s: string) => void) {
  if (!supabase) return () => {}
  let timer: ReturnType<typeof setTimeout> | undefined
  let needsStatusUpdate = false
  // Quiet runs (poll/focus/online) only report when something actually moved.
  const run = async (quiet = false) => {
    if (!navigator.onLine) {
      if (!quiet) {
        needsStatusUpdate = true
        onStatus('Offline - will back up when online')
      }
      return
    }
    try {
      if (!quiet) onStatus('Backing up...')
      const changed = await syncAll()
      if (!quiet || changed || needsStatusUpdate) onStatus(`Backed up ${new Date().toLocaleTimeString()}`)
      needsStatusUpdate = false
    } catch (e) {
      needsStatusUpdate = true
      onStatus(`Backup failed: ${String(e)}`)
    }
  }
  const schedule = (quiet = false) => {
    clearTimeout(timer)
    timer = setTimeout(() => void run(quiet), 2000)
  }
  const scheduleQuiet = () => schedule(true)
  let lastStamp: string | undefined
  const sub = liveQuery(async () => [
    await db.characters.orderBy('updatedAt').last(),
    // Only homebrew is synced; official catalog loads also write to this table and must not trigger a backup.
    (await db.content.where('source').equals('homebrew').toArray()).reduce<{ id: string; updatedAt: number } | undefined>(
      (latest, entry) => !latest || entry.updatedAt > latest.updatedAt ? entry : latest, undefined),
    (await db.adventures.orderBy('updatedAt').keys()).join(','),
  ] as const).subscribe({
    next: ([character, content, adventure]) => {
      // Writes that leave the newest stamps untouched (e.g. adding a blank slot) need no backup.
      const stamp = `${character?.id}:${character?.updatedAt}:${content?.id}:${content?.updatedAt}:${adventure}`
      if (stamp === lastStamp) return
      lastStamp = stamp
      schedule()
    },
    error: error => onStatus(`Backup failed: ${String(error)}`),
  })
  const unsubscribeSettings = subscribeSettings(() => schedule())
  window.addEventListener('online', scheduleQuiet)
  window.addEventListener('focus', scheduleQuiet)
  // Periodic pull so an open device picks up changes made elsewhere
  const poll = setInterval(scheduleQuiet, 60_000)
  return () => {
    clearInterval(poll)
    clearTimeout(timer)
    sub.unsubscribe()
    unsubscribeSettings()
    window.removeEventListener('online', scheduleQuiet)
    window.removeEventListener('focus', scheduleQuiet)
  }
}

// Earlier versions uploaded official entries; remove those rows (best effort)
async function purgeRemoteOfficial(userId: string) {
  await supabase!.from('content').delete().eq('user_id', userId).like('id', `${OFFICIAL_PREFIX}%`)
}

let purged = false
let checkedAdventureHashes = false

export async function syncUserSettings(userId: string) {
  if (!supabase) return
  const localSettings = getSettings()
  const localUpdatedAt = getSettingsUpdatedAt()
  const { data, error } = await supabase.from('user_settings')
    .select('updated_at, body')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error

  const remoteUpdatedAt = typeof data?.updated_at === 'number' ? data.updated_at : -1
  if (data && remoteUpdatedAt >= localUpdatedAt) {
    if (getSettingsUpdatedAt() === localUpdatedAt) {
      applySyncedSettings(data.body, remoteUpdatedAt)
    }
    return
  }
  if (localUpdatedAt > remoteUpdatedAt && localUpdatedAt > 0 && getSettingsUpdatedAt() === localUpdatedAt) {
    const { error: saveError } = await supabase.from('user_settings').upsert({
      user_id: userId,
      updated_at: localUpdatedAt,
      body: localSettings,
    })
    if (saveError) throw saveError
  }
}

export async function syncAll() {
  if (!supabase) throw new Error('Supabase is not configured')
  const { data, error } = await supabase.auth.getUser()
  if (error) throw error
  if (!data.user) throw new Error('Sign in before syncing')
  if (!purged) {
    await purgeRemoteOfficial(data.user.id)
    purged = true
  }
  await syncUserSettings(data.user.id)
  const changed = await syncTable('characters', data.user.id)
  const contentChanged = await syncTable('content', data.user.id)
  if (!checkedAdventureHashes) {
    for (const adventure of await db.adventures.toArray()) {
      if (adventure.pdfHash || adventure.deleted) continue
      const original = await db.adventureFiles.get(adventure.id)
      if (!original) continue
      const pdfHash = await adventurePdfHash(new Uint8Array(await original.file.arrayBuffer()))
      await db.transaction('rw', db.adventures, async () => {
        const latest = await db.adventures.get(adventure.id)
        if (latest && !latest.pdfHash && !latest.deleted) await db.adventures.put({ ...latest, pdfHash,
          updatedAt: Math.max(Date.now(), latest.updatedAt + 1) })
      })
    }
    checkedAdventureHashes = true
  }
  return changed + contentChanged + await syncTable('adventures', data.user.id)
}
