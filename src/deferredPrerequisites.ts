import type { PlannedSlot } from './builder'
import type { PrerequisiteCheck } from './featPrerequisites'
import { getSettings, type Settings } from './settings'
import type { Character, ContentEntry } from './types'

type Job = {
  id: number
  character: Character
  entries: ContentEntry[]
  slot: PlannedSlot
  entry: ContentEntry
  settings: Settings
  done: (result: PrerequisiteCheck) => void
  failed: () => void
  cancelled: boolean
}

let worker: Worker | undefined
let unavailable = false
let catalog: ContentEntry[] | undefined
let active: Job | undefined
let nextId = 0
const queue: Job[] = []

function failWorker(error: unknown) {
  console.error('Deferred prerequisite worker failed:', error)
  worker?.terminate()
  worker = undefined
  unavailable = true
  catalog = undefined
  const jobs = [...(active ? [active] : []), ...queue.splice(0)]
  active = undefined
  for (const job of jobs) if (!job.cancelled) job.failed()
}

function pump() {
  if (!worker || active) return
  while (queue.length && !active) {
    const job = queue.shift()!
    if (job.cancelled) continue
    active = job
    try {
      if (catalog !== job.entries) {
        worker.postMessage({ type: 'catalog', entries: job.entries })
        catalog = job.entries
      }
      worker.postMessage({ type: 'check', id: job.id, character: job.character, slot: job.slot,
        entry: job.entry, settings: job.settings })
    } catch (error) {
      failWorker(error)
    }
  }
}

export function requestDeferredPrerequisite(character: Character, entries: ContentEntry[], slot: PlannedSlot,
  entry: ContentEntry, done: (result: PrerequisiteCheck) => void, failed: () => void): (() => void) | undefined {
  if (unavailable || typeof Worker === 'undefined') return undefined
  if (!worker) {
    try {
      worker = new Worker(new URL('./prerequisiteWorker.ts', import.meta.url), { type: 'module' })
      worker.onmessage = (event: MessageEvent<{ id: number; result?: PrerequisiteCheck; error?: string }>) => {
        if (!active || active.id !== event.data.id) return
        const job = active
        active = undefined
        if (event.data.error || !event.data.result) {
          failWorker(event.data.error ?? 'Missing prerequisite result')
          if (!job.cancelled) job.failed()
        } else {
          if (!job.cancelled) job.done(event.data.result)
          pump()
        }
      }
      worker.onerror = event => failWorker(event.message)
      worker.onmessageerror = event => failWorker(event)
    } catch (error) {
      failWorker(error)
      return undefined
    }
  }
  const job: Job = { id: ++nextId, character, entries, slot, entry, settings: getSettings(), done, failed, cancelled: false }
  queue.push(job)
  pump()
  return () => { job.cancelled = true }
}
