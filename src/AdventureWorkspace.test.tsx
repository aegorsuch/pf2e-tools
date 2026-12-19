// @vitest-environment jsdom
import { act, useEffect, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { Adventure, AdventureFile, AdventurePdfBackup } from './adventures'
import { createEncounter, type Encounter } from './encounters'
import { adventurePdfHash } from './adventures'
import { beginAdventureSession } from './adventureSession'
import { resolveAdventureCheck } from './adventureChecks'

const mocks = vi.hoisted(() => ({
  adventures: [] as Adventure[], files: [] as AdventureFile[], encounters: [] as Encounter[],
  listeners: new Set<() => void>(), id: 0, saveFailure: false, pdfFailure: '',
  open: vi.fn(), destroy: vi.fn(), map: vi.fn(), copies: true,
  gmAvailable: true, gmTurn: vi.fn(), gmStatus: vi.fn(),
  readAloud: [] as string[],
  pdfUpload: vi.fn(), pdfDownload: vi.fn(), pdfRemove: vi.fn(),
}))
const notify = () => mocks.listeners.forEach(refresh => refresh())
vi.mock('./db', () => ({
  newId: () => `00000000-0000-4000-8000-${String(++mocks.id).padStart(12, '0')}`,
  db: {
    adventures: {
      orderBy: () => ({ reverse: () => ({ toArray: async () => mocks.adventures.slice() }) }),
      get: async (id: string) => mocks.adventures.find(value => value.id === id),
      add: async (value: Adventure) => { if (mocks.saveFailure) throw new Error('Storage full'); mocks.adventures.push(value); notify() },
      put: async (value: Adventure) => {
        if (mocks.saveFailure) throw new Error('Storage full')
        mocks.adventures = mocks.adventures.map(old => old.id === value.id ? value : old); notify()
      },
      delete: async (id: string) => { mocks.adventures = mocks.adventures.filter(value => value.id !== id); notify() },
    },
    adventureFiles: {
      get: async (id: string) => mocks.files.find(value => value.id === id),
      add: async (value: AdventureFile) => { mocks.files.push(value); notify() },
      put: async (value: AdventureFile) => {
        if (mocks.saveFailure) throw new Error('Storage full')
        mocks.files = mocks.files.filter(file => file.id !== value.id).concat(value); notify()
      },
      delete: async (id: string) => { mocks.files = mocks.files.filter(value => value.id !== id); notify() },
    },
    encounters: {
      toArray: async () => mocks.encounters.slice(),
      get: async (id: string) => mocks.encounters.find(value => value.id === id),
      add: async (value: Encounter) => { mocks.encounters.push(value); notify() },
      put: async (value: Encounter) => {
        if (mocks.saveFailure) throw new Error('Storage full')
        mocks.encounters = mocks.encounters.map(old => old.id === value.id ? value : old); notify()
      },
      filter: (predicate: (value: Encounter) => boolean) => ({ modify: async (change: (value: Encounter) => void) => {
        mocks.encounters.filter(predicate).forEach(change); notify()
      } }),
    },
    transaction: async (...args: unknown[]) => {
      const before = { adventures: mocks.adventures.slice(), files: mocks.files.slice(),
        encounters: mocks.encounters.map(encounter => ({ ...encounter })) }
      try { await (args.at(-1) as () => Promise<void>)() }
      catch (error) { Object.assign(mocks, before); notify(); throw error }
    },
  },
}))
vi.mock('dexie-react-hooks', () => ({
  useLiveQuery: (query: () => Promise<unknown>) => {
    const [queryOnce] = useState(() => query)
    const [result, setResult] = useState<unknown>()
    useEffect(() => {
      let live = true
      const refresh = () => { void queryOnce().then(value => { if (live) setResult(value) }) }
      mocks.listeners.add(refresh)
      refresh()
      return () => { live = false; mocks.listeners.delete(refresh) }
    }, [queryOnce])
    return result
  },
}))
vi.mock('./pdfAdventure', () => ({
  readAdventurePdf: async () => new Uint8Array([1]),
  createAdventurePdfTask: () => ({
    promise: mocks.pdfFailure ? Promise.reject(Object.assign(new Error(mocks.pdfFailure),
      { name: mocks.pdfFailure === 'password' ? 'PasswordException' : 'Error' })) : Promise.resolve({ numPages: 3 }),
    destroy: mocks.destroy,
  }),
  canCopyAdventurePdf: async () => mocks.copies,
  validateAdventurePdfAttachment: async (adventure: Adventure) => {
    const { adventurePdfHash } = await import('./adventures')
    if (!adventure.pdfHash) throw new Error('Back up from the device containing the original PDF before attaching it here.')
    if (await adventurePdfHash(new Uint8Array([1])) !== adventure.pdfHash)
      throw new Error('Choose the same original PDF used for this adventure.')
    if (adventure.pageCount !== 3) throw new Error('The PDF page count does not match this adventure.')
    return mocks.copies
  },
  adventureMapImage: mocks.map,
}))
vi.mock('./PdfAdventureViewer', () => ({
  PdfAdventureViewer: ({ page, canvasRef, onReady }: {
    page: number; canvasRef: React.RefObject<HTMLCanvasElement | null>; onReady: (page: number, text: string, passages?: string[]) => void
  }) => {
    useEffect(() => { onReady(page, `Synthetic page ${page} text.`, mocks.readAloud) }, [page, onReady])
    return <canvas ref={canvasRef} width={400} height={300} aria-label={`PDF page ${page}`} />
  },
}))
vi.mock('./adventureGm', () => ({
  adventureGmStatus: mocks.gmStatus, requestAdventureGmTurn: mocks.gmTurn,
}))
vi.mock('./adventurePdfStorage', () => ({
  uploadAdventurePdf: mocks.pdfUpload, downloadAdventurePdf: mocks.pdfDownload, removeAdventurePdfBackup: mocks.pdfRemove,
}))
import { AdventureWorkspace } from './AdventureWorkspace'
import { AdventurePlay } from './AdventurePlay'

let container: HTMLDivElement
let root: Root
const book = (): Adventure => ({ id: 'book', title: 'Gate adventure', fileName: 'gate.pdf', pageCount: 3,
  currentPage: 1, canCopy: true, status: 'not-started', notes: '', bookmarks: [], updatedAt: 1 })
const pdfBackup = (): AdventurePdfBackup => ({ version: 1, ownerId: '00000000-0000-4000-8000-000000000001',
  uploadId: '00000000-0000-4000-8000-000000000002', hash: '0'.repeat(64), size: 16, parts: 1 })
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('crypto', { subtle: { digest: vi.fn().mockResolvedValue(new ArrayBuffer(32)) } })
  vi.clearAllMocks()
  mocks.adventures = [book()]
  mocks.files = [{ id: 'book', file: new Blob(['pdf']) }]
  mocks.encounters = [createEncounter('gate', 'Gate fight')]
  mocks.id = 0; mocks.saveFailure = false; mocks.pdfFailure = ''; mocks.copies = true
  mocks.readAloud = []
  mocks.gmAvailable = true; mocks.gmTurn.mockResolvedValue('Make a Perception check.')
  mocks.gmStatus.mockImplementation(async () => mocks.gmAvailable)
  mocks.pdfUpload.mockResolvedValue(pdfBackup()); mocks.pdfDownload.mockResolvedValue(new Blob(['restored PDF']))
  mocks.pdfRemove.mockResolvedValue(undefined)
  mocks.map.mockResolvedValue(new Blob(['map'], { type: 'image/png' }))
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})
afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  vi.restoreAllMocks(); vi.unstubAllGlobals()
})
async function render(selected = true, userId?: string) {
  await act(async () => root.render(<AdventureWorkspace initialFocus={selected ? { id: 'book', page: 1 } : undefined}
    userId={userId} onOpenEncounter={mocks.open} />))
}

it('bounds editor and navigation work for a long adventure while keeping all locations searchable', async () => {
  mocks.adventures = [beginAdventureSession({ ...book(), pageCount: 200, bookmarks: Array.from({ length: 200 }, (_, i) => ({
    id: `scene-${i}`, page: i + 1, label: `Location ${i + 1}`, notes: '', choices: [
      { id: `choice-${i}`, kind: 'question' as const, label: 'Look around', response: 'You inspect the room.' },
    ],
  })) })]
  await render()
  expect(container.querySelectorAll('.adventure-bookmarks textarea').length).toBeLessThanOrEqual(3)
  expect(container.querySelectorAll('.adventure-route li')).toHaveLength(50)
  await fill('Search locations', 'Location 200')
  expect(container.querySelectorAll('.adventure-route li')).toHaveLength(1)
  await act(async () => button('Location 200 (p. 200)').click())
  expect(mocks.adventures[0].currentPage).toBe(200)
  expect(mocks.adventures[0].session?.activeLocationId).toBe('scene-199')
  expect(container.querySelectorAll('.adventure-bookmarks textarea')).toHaveLength(3)
}, 20_000)

it('shows progress-dependent choices only while their objectives allow them', async () => {
  mocks.adventures = [beginAdventureSession({ ...book(), objectives: [
    { id: 'rescue', title: 'Rescue', notes: '' }, { id: 'reward', title: 'Reward collected', notes: '' },
  ], bookmarks: [{ id: 'gate', page: 1, label: 'Gate', notes: '', choices: [{
    id: 'claim', kind: 'action', label: 'Accept reward', response: 'Reward recorded.',
    requiresObjectiveIds: ['rescue'], forbidsObjectiveIds: ['reward'], completeObjectiveIds: ['reward'],
  }] }] })]
  await render()
  expect(container.textContent).not.toContain('Do: Accept reward')
  await act(async () => field('Complete objective Rescue').click())
  await act(async () => button('Do: Accept reward').click())
  expect(container.textContent).not.toContain('Do: Accept reward')
  expect(mocks.adventures[0].session?.completedObjectives).toEqual(['rescue', 'reward'])
})

it('imports PDFs through a plus button without helper text or visible native file controls', async () => {
  await render()
  const input = field('Import adventure PDF') as HTMLInputElement
  const add = container.querySelector<HTMLButtonElement>('button[aria-label="Import adventure PDF"]')!
  const open = vi.spyOn(input, 'click')
  expect(input.hidden).toBe(true)
  expect(add.querySelector('svg')).not.toBeNull()
  expect(add.textContent).toBe('')
  expect(container.textContent).not.toContain('Progress backs up when signed in')
  await act(async () => add.click())
  expect(open).toHaveBeenCalledOnce()
})
function button(text: string) {
  const found = [...container.querySelectorAll('button')].find(value => value.textContent === text || value.getAttribute('aria-label') === text)
  if (!found) throw new Error(`Missing button: ${text}`)
  return found
}
function field(label: string) {
  const found = [...container.querySelectorAll('label')].find(value =>
    [...value.childNodes].filter(node => node.nodeType === Node.TEXT_NODE).map(node => node.textContent).join('') === label)
    ?.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea')
    ?? [...container.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input[aria-label], select[aria-label]')]
      .find(input => input.getAttribute('aria-label') === label)
  if (!found) throw new Error(`Missing field: ${label}`)
  return found
}
async function fill(label: string, value: string, blur = false) {
  const input = field(label)
  await act(async () => {
    const prototype = input instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype
      : input instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype
    Object.getOwnPropertyDescriptor(prototype, 'value')!.set!.call(input, value)
    input.dispatchEvent(new Event(input instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }))
  })
  if (blur) await act(async () => input.dispatchEvent(new FocusEvent('focusout', { bubbles: true })))
}
async function authorCheck() {
  await fill('Choice label for Gate', 'Climb gate')
  await act(async () => field('Require a check for Gate').click())
  await fill('Check statistic for Gate', 'Athletics')
  await fill('Check DC for Gate', '20')
  await act(async () => field('Custom success outcome for Gate').click())
  await fill('Success response for Gate', 'The gate opens.')
  await fill('Success next scene for Gate', 'yard')
  await act(async () => button('Add choice to Gate').click())
}

it('automatically saves a signed-in user’s PDF without changing the local original or session progress', async () => {
  mocks.adventures = [beginAdventureSession({ ...book(), notes: 'Saved notes', canCopy: false })]
  const originalFile = mocks.files[0].file
  const session = mocks.adventures[0].session
  await render(true, pdfBackup().ownerId)
  expect(mocks.pdfUpload).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: 'book' }), originalFile,
    expect.any(Function), pdfBackup().ownerId)
  expect(mocks.adventures[0]).toMatchObject({ pdfBackup: pdfBackup(), pdfHash: pdfBackup().hash, notes: 'Saved notes', canCopy: false })
  expect(mocks.adventures[0].session).toBe(session)
  expect(mocks.files[0].file).toBe(originalFile)
  expect(container.textContent).not.toContain('PDF backed up privately')
  expect(container.textContent).not.toContain('Private PDF backup saved')
  expect(container.querySelector('.adventure-pdf-backup')).toBeNull()
  expect(container.textContent).not.toContain('Save PDF to account')
  expect(container.textContent).not.toContain('Remove PDF backup')
})
it('cleans a new upload when saving its backup record fails', async () => {
  mocks.saveFailure = true
  await render(true, pdfBackup().ownerId)
  expect(mocks.adventures[0].pdfBackup).toBeUndefined()
  expect(mocks.files).toHaveLength(1)
  expect(mocks.pdfRemove).toHaveBeenCalledWith('book', pdfBackup())
  expect(container.textContent).toContain('backup record could not be saved')
  expect(mocks.pdfUpload).toHaveBeenCalledOnce()
  mocks.saveFailure = false
  await act(async () => button('Retry PDF backup').click())
  expect(mocks.adventures[0].pdfBackup).toEqual(pdfBackup())
})
it('keeps signed-out PDFs local and automatically backs them up after sign-in', async () => {
  await render()
  expect(mocks.pdfUpload).not.toHaveBeenCalled()
  expect(container.textContent).toContain('PDF backup pending: sign in through Account')
  expect(container.textContent).not.toContain('Save PDF to account')
  await render(true, pdfBackup().ownerId)
  expect(mocks.pdfUpload).toHaveBeenCalledOnce()
  expect(mocks.adventures[0].pdfBackup).toEqual(pdfBackup())
})
it('automatically backs up a newly imported PDF for the signed-in account', async () => {
  await render(false, pdfBackup().ownerId)
  const input = field('Import adventure PDF') as HTMLInputElement
  const file = new File(['pdf'], 'New adventure.pdf', { type: 'application/pdf' })
  Object.defineProperty(input, 'files', { configurable: true, value: [file] })
  await act(async () => input.dispatchEvent(new Event('change', { bubbles: true })))
  const imported = mocks.adventures.find(adventure => adventure.fileName === file.name)!
  expect(imported.pdfBackup).toEqual(pdfBackup())
  expect(mocks.pdfUpload).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: imported.id }), file,
    expect.any(Function), pdfBackup().ownerId)
})
it('retains failed uploads without a retry loop and retries when connectivity returns', async () => {
  mocks.pdfUpload.mockRejectedValueOnce(new Error('Network unavailable'))
  await render(true, pdfBackup().ownerId)
  expect(mocks.adventures[0].pdfBackup).toBeUndefined()
  expect(mocks.files).toHaveLength(1)
  expect(container.textContent).toContain('Network unavailable')
  expect(mocks.pdfUpload).toHaveBeenCalledOnce()
  await act(async () => window.dispatchEvent(new Event('online')))
  expect(mocks.pdfUpload).toHaveBeenCalledTimes(2)
  expect(mocks.adventures[0].pdfBackup).toEqual(pdfBackup())
})
it('shares an in-flight automatic upload across workspace remounts', async () => {
  let finish!: (backup: AdventurePdfBackup) => void
  mocks.pdfUpload.mockImplementationOnce(() => new Promise<AdventurePdfBackup>(resolve => { finish = resolve }))
  await render(true, pdfBackup().ownerId)
  expect(mocks.pdfUpload).toHaveBeenCalledOnce()
  await act(async () => root.unmount())
  root = createRoot(container)
  await render(true, pdfBackup().ownerId)
  expect(mocks.pdfUpload).toHaveBeenCalledOnce()
  await act(async () => finish(pdfBackup()))
  expect(mocks.adventures[0].pdfBackup).toEqual(pdfBackup())
  expect(container.textContent).not.toContain('PDF backed up privately')
  expect(container.querySelector('.adventure-pdf-backup')).toBeNull()
})
it('restores private PDF bytes without resetting notes, selected scene, rolls or copy restrictions', async () => {
  mocks.files = []
  mocks.adventures = [beginAdventureSession({ ...book(), pdfBackup: pdfBackup(), pdfHash: pdfBackup().hash,
    canCopy: false, notes: 'Preserve notes', bookmarks: [{ id: 'gate', label: 'Gate', page: 1, notes: '' }] })]
  mocks.adventures[0].session!.activeLocationId = 'gate'
  mocks.adventures[0].session!.journal = [{ id: 'roll', kind: 'roll', page: 1, createdAt: 1, text: 'd20 [12]' }]
  const original = mocks.adventures[0]
  await render()
  expect(mocks.pdfDownload).not.toHaveBeenCalled()
  await act(async () => button('Restore PDF from account').click())
  expect(mocks.files).toHaveLength(1)
  expect(mocks.adventures[0]).toBe(original)
  expect(container.textContent).toContain('PDF restored on this device')
})
it('rejects stale restore results and preserves progress when local PDF storage fails', async () => {
  mocks.files = []
  mocks.adventures = [{ ...book(), pdfBackup: pdfBackup(), pdfHash: pdfBackup().hash }]
  await render()
  mocks.saveFailure = true
  await act(async () => button('Restore PDF from account').click())
  expect(mocks.files).toEqual([])
  expect(container.textContent).toContain('Storage full')
  mocks.saveFailure = false
  mocks.pdfDownload.mockImplementationOnce(async () => {
    mocks.adventures[0] = { ...mocks.adventures[0], pdfBackup: { ...pdfBackup(), uploadId: 'changed' } }
    notify()
    return new Blob(['restored'])
  })
  await act(async () => button('Restore PDF from account').click())
  expect(mocks.files).toEqual([])
  expect(container.textContent).toContain('PDF backup changed')
})
it('rechecks restored PDF permissions and never enables restricted copying', async () => {
  mocks.files = []
  mocks.copies = false
  mocks.adventures = [beginAdventureSession({ ...book(), pdfBackup: pdfBackup(), pdfHash: pdfBackup().hash })]
  const session = mocks.adventures[0].session
  await render()
  await act(async () => button('Restore PDF from account').click())
  expect(mocks.adventures[0].canCopy).toBe(false)
  expect(mocks.adventures[0].session).toBe(session)
  expect(mocks.files).toHaveLength(1)
})
it('keeps existing backups without offering a manual save or backup-removal toggle', async () => {
  mocks.adventures = [{ ...book(), pdfBackup: pdfBackup(), pdfHash: pdfBackup().hash, notes: 'Keep notes' }]
  await render()
  expect(container.querySelector('.adventure-pdf-backup')).toBeNull()
  await render(true, pdfBackup().ownerId)
  expect(mocks.pdfUpload).not.toHaveBeenCalled()
  expect(mocks.pdfRemove).not.toHaveBeenCalled()
  expect(container.textContent).not.toContain('Remove PDF backup')
  expect(container.textContent).not.toContain('Save PDF to account')
  expect(mocks.adventures[0].pdfBackup).toEqual(pdfBackup())
  expect(mocks.adventures[0].notes).toBe('Keep notes')
  expect(mocks.files).toHaveLength(1)
})
it('refuses adventure deletion when its private PDF backup cannot be removed', async () => {
  mocks.adventures = [{ ...book(), pdfBackup: pdfBackup(), pdfHash: pdfBackup().hash }]
  await render()
  mocks.pdfRemove.mockRejectedValueOnce(new Error('Account is signed out'))
  await act(async () => button('Delete adventure').click())
  expect(mocks.adventures[0].deleted).not.toBe(true)
  expect(mocks.files).toHaveLength(1)
  expect(container.textContent).toContain('Account is signed out')
  await act(async () => button('Delete adventure').click())
  expect(mocks.adventures[0].deleted).toBe(true)
  expect(mocks.files).toEqual([])
})

it('authors, edits and persists quest objectives, navigates to linked scenes and confirms removal', async () => {
  mocks.adventures = [beginAdventureSession({ ...book(), bookmarks: [
    { id: 'gate', label: 'Gate', page: 1, notes: '' }, { id: 'yard', label: 'Courtyard', page: 2, notes: '' },
  ] })]
  await render()
  await fill('Objective title', 'Find key')
  await fill('Objective notes', 'Search courtyard.')
  await fill('Objective scene', 'yard')
  await act(async () => button('Add objective').click())
  const id = mocks.adventures[0].objectives![0].id
  await act(async () => field('Complete objective Find key').click())
  await act(async () => button('Edit objective: Find key').click())
  await fill('Objective title', 'Find brass key')
  await act(async () => button('Save objective changes').click())
  expect(mocks.adventures[0].session?.completedObjectives).toEqual([id])
  await act(async () => button('Go to objective scene: Find brass key').click())
  expect(mocks.adventures[0].session?.activeLocationId).toBe('yard')
  await act(async () => root.unmount())
  root = createRoot(container)
  await act(async () => root.render(<AdventureWorkspace initialFocus={{ id: 'book', page: 2 }} onOpenEncounter={mocks.open} />))
  expect((field('Complete objective Find brass key') as HTMLInputElement).checked).toBe(true)
  expect(container.querySelector('[aria-label="Adventure quest log"]')?.textContent).toContain('1 / 1 completed')
  vi.mocked(window.confirm).mockReturnValueOnce(false)
  await act(async () => button('Remove objective: Find brass key').click())
  expect(mocks.adventures[0].objectives).toHaveLength(1)
  await act(async () => button('Remove objective: Find brass key').click())
  expect(mocks.adventures[0].objectives).toEqual([])
  expect(mocks.adventures[0].session?.completedObjectives).toEqual([])
})

it('retains failed objective drafts and manual completion until storage succeeds', async () => {
  mocks.adventures = [beginAdventureSession(book())]
  await render()
  await fill('Objective title', 'Find key')
  mocks.saveFailure = true
  await act(async () => button('Add objective').click())
  expect(field('Objective title').value).toBe('Find key')
  expect(mocks.adventures[0].objectives).toBeUndefined()
  expect(container.textContent).toContain('Storage full')
  mocks.saveFailure = false
  await act(async () => button('Add objective').click())
  mocks.saveFailure = true
  await act(async () => field('Complete objective Find key').click())
  expect(mocks.adventures[0].session?.completedObjectives).toBeUndefined()
  expect((field('Complete objective Find key') as HTMLInputElement).checked).toBe(false)
})

it('authors choice and check outcome objective links and retries failed completion without rerolling', async () => {
  mocks.adventures = [beginAdventureSession({ ...book(), objectives: [
    { id: 'key', title: 'Find key', notes: '' }, { id: 'gate-open', title: 'Open gate', notes: '' },
  ], bookmarks: [{ id: 'gate', label: 'Gate', page: 1, notes: '' }] })]
  await render()
  await fill('Choice label for Gate', 'Search courtyard')
  await act(async () => field('Choice objectives for Gate: Find key').click())
  await act(async () => button('Add choice to Gate').click())
  await act(async () => button('Ask: Search courtyard').click())
  expect(mocks.adventures[0].session?.completedObjectives).toEqual(['key'])
  await fill('Choice label for Gate', 'Pick lock')
  await act(async () => field('Require a check for Gate').click())
  await fill('Check statistic for Gate', 'Thievery')
  await fill('Check DC for Gate', '20')
  await act(async () => field('Custom success outcome for Gate').click())
  await act(async () => field('Success objectives for Gate: Open gate').click())
  await act(async () => button('Add choice to Gate').click())
  await fill('Check modifier', '10')
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.45)
  mocks.saveFailure = true
  await act(async () => button('Roll Thievery (DC 20): Pick lock').click())
  expect(mocks.adventures[0].session?.completedObjectives).toEqual(['key'])
  expect(mocks.adventures[0].session?.journal).toHaveLength(1)
  mocks.saveFailure = false
  await act(async () => button('Retry Thievery (DC 20): Pick lock').click())
  expect(mocks.adventures[0].session?.completedObjectives).toEqual(['key', 'gate-open'])
  expect(random).toHaveBeenCalledTimes(1)
  expect(mocks.adventures[0].session?.journal[2].check).toMatchObject({ die: 10, degree: 'success' })
  await act(async () => button('Edit choice: Pick lock').click())
  expect((field('Success objectives for Gate: Open gate') as HTMLInputElement).checked).toBe(true)
})

it('authors, edits and plays checks with saved roll details and outcome scene branches', async () => {
  mocks.adventures = [beginAdventureSession({ ...book(), bookmarks: [
    { id: 'gate', label: 'Gate', page: 1, notes: '' }, { id: 'yard', label: 'Courtyard', page: 2, notes: '' },
  ] })]
  await render()
  await authorCheck()
  const id = mocks.adventures[0].bookmarks[0].choices![0].id
  await act(async () => button('Edit choice: Climb gate').click())
  await fill('Check DC for Gate', '25')
  await act(async () => button('Save choice changes for Gate').click())
  expect(mocks.adventures[0].bookmarks[0].choices).toHaveLength(1)
  expect(mocks.adventures[0].bookmarks[0].choices?.[0]).toMatchObject({ id, check: { dc: 25 } })
  await fill('Check modifier', '15')
  vi.spyOn(Math, 'random').mockReturnValue(0.45)
  await act(async () => button('Roll Athletics (DC 25): Climb gate').click())
  expect(mocks.adventures[0].session?.journal[1].check).toMatchObject({ die: 10, modifier: 15, total: 25, degree: 'success' })
  expect(mocks.adventures[0].session?.journal[2].text).toBe('The gate opens.')
  expect(mocks.adventures[0].session?.activeLocationId).toBe('yard')
  expect(container.querySelector('.adventure-route [aria-current="step"]')?.textContent).toBe('Courtyard (p. 2)')
  await act(async () => root.unmount())
  root = createRoot(container)
  await act(async () => root.render(<AdventureWorkspace initialFocus={{ id: 'book', page: 2 }} onOpenEncounter={mocks.open} />))
  expect(container.querySelector('.adventure-journal')?.textContent).toContain('Athletics: d20 [10] + 15 = 25 vs DC 25 - Success')
  expect(mocks.gmTurn).not.toHaveBeenCalled()
  expect(mocks.gmStatus).not.toHaveBeenCalled()
})

it('retains failed check rolls for retry without rerolling or applying partial progress', async () => {
  mocks.adventures = [beginAdventureSession({ ...book(), bookmarks: [
    { id: 'gate', label: 'Gate', page: 1, notes: '' }, { id: 'yard', label: 'Courtyard', page: 2, notes: '' },
  ] })]
  await render()
  await authorCheck()
  await fill('Check modifier', '10')
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.45)
  mocks.saveFailure = true
  await act(async () => button('Roll Athletics (DC 20): Climb gate').click())
  expect(mocks.adventures[0].session?.journal).toEqual([])
  expect(mocks.adventures[0].currentPage).toBe(1)
  expect(container.textContent).toContain('Unsaved Athletics roll: d20 [10]')
  expect(button('Next saved scene').disabled).toBe(true)
  await fill('Check modifier', '99')
  mocks.saveFailure = false
  await act(async () => button('Retry Athletics (DC 20): Climb gate').click())
  expect(random).toHaveBeenCalledTimes(1)
  expect(mocks.adventures[0].session?.journal[1].check).toMatchObject({ die: 10, modifier: 10, degree: 'success' })
  expect(mocks.adventures[0].session?.journal).toHaveLength(3)
  expect(container.textContent).not.toContain('Unsaved Athletics roll')
})

it('navigates same-page and later scenes, restoring focus without completing locations or calling AI', async () => {
  const adventure = beginAdventureSession({ ...book(), bookmarks: [
    { id: 'yard', label: 'Courtyard', page: 2, notes: '' },
    { id: 'gate', label: 'Gate', page: 1, notes: '' },
    { id: 'guard', label: 'Guard', page: 1, notes: '' },
  ] })
  adventure.session!.completedLocations = ['gate']
  mocks.adventures = [adventure]
  await render()
  expect([...container.querySelectorAll('.adventure-route button')].map(item => item.textContent))
    .toEqual(['Gate (p. 1)', 'Guard (p. 1)', 'Courtyard (p. 2)'])
  expect(button('Previous saved scene').disabled).toBe(true)
  await act(async () => button('Next saved scene').click())
  expect(mocks.adventures[0].currentPage).toBe(1)
  expect(mocks.adventures[0].session?.activeLocationId).toBe('guard')
  expect(container.querySelector('.adventure-scenes h4')?.textContent).toBe('Guard')
  await act(async () => button('Next saved scene').click())
  expect(mocks.adventures[0].currentPage).toBe(2)
  expect(button('Next saved scene').disabled).toBe(true)
  await act(async () => root.unmount())
  root = createRoot(container)
  await act(async () => root.render(<AdventureWorkspace initialFocus={{ id: 'book', page: 2 }} onOpenEncounter={mocks.open} />))
  expect(container.querySelector('.adventure-scenes h4')?.textContent).toBe('Courtyard')
  await act(async () => button('Previous saved scene').click())
  expect(mocks.adventures[0].session?.activeLocationId).toBe('guard')
  expect(mocks.adventures[0].session?.completedLocations).toEqual(['gate'])
  expect(mocks.adventures[0].session?.journal).toEqual([])
  expect(mocks.gmStatus).not.toHaveBeenCalled()
  expect(mocks.gmTurn).not.toHaveBeenCalled()
  await act(async () => button('Courtyard (p. 2)').click())
  expect(container.querySelector('.adventure-route [aria-current="step"]')?.textContent).toBe('Courtyard (p. 2)')
})

it('retains current scene and action draft when navigation cannot be saved', async () => {
  mocks.adventures = [beginAdventureSession({ ...book(), bookmarks: [
    { id: 'gate', label: 'Gate', page: 1, notes: '' }, { id: 'yard', label: 'Courtyard', page: 2, notes: '' },
  ] })]
  await render()
  await fill('Adventure action or note', 'Inspect the gate.')
  mocks.saveFailure = true
  await act(async () => button('Next saved scene').click())
  expect(mocks.adventures[0].currentPage).toBe(1)
  expect(container.querySelector('.adventure-scenes h4')?.textContent).toBe('Gate')
  expect(field('Adventure action or note').value).toBe('Inspect the gate.')
  expect(container.textContent).toContain('Storage full')
  expect(button('Next saved scene').disabled).toBe(false)
})

it('keeps separate action and note drafts across same-page and later scenes', async () => {
  mocks.adventures = [beginAdventureSession({ ...book(), bookmarks: [
    { id: 'gate', label: 'Gate', page: 1, notes: '' },
    { id: 'guard', label: 'Guard', page: 1, notes: '' },
    { id: 'yard', label: 'Courtyard', page: 2, notes: '' },
  ] })]
  await render()
  await fill('Entry type', 'note')
  await fill('Adventure action or note', 'The gate is locked.')
  await act(async () => button('Next saved scene').click())
  expect(field('Adventure action or note').value).toBe('')
  expect(field('Entry type').value).toBe('player')
  expect(button('Record entry').disabled).toBe(true)
  await fill('Adventure action or note', 'Ask the guard for a key.')
  await act(async () => button('Next saved scene').click())
  expect(field('Adventure action or note').value).toBe('')
  await fill('Adventure action or note', 'Inspect the courtyard.')
  await act(async () => button('Previous saved scene').click())
  expect(field('Adventure action or note').value).toBe('Ask the guard for a key.')
  await act(async () => button('Previous saved scene').click())
  expect(field('Adventure action or note').value).toBe('The gate is locked.')
  expect(field('Entry type').value).toBe('note')
  await act(async () => button('Record entry').click())
  expect(mocks.adventures[0].session?.journal).toMatchObject([{ page: 1, sceneId: 'gate', kind: 'note', text: 'The gate is locked.' }])
  expect(field('Entry type').value).toBe('note')
  await act(async () => button('Next saved scene').click())
  expect(field('Adventure action or note').value).toBe('Ask the guard for a key.')
})

it('keeps page-specific drafts when an adventure has no saved scenes', async () => {
  mocks.adventures = [beginAdventureSession(book())]
  await render()
  await fill('Adventure action or note', 'Inspect page one.')
  await act(async () => button('Next page').click())
  expect(field('Adventure action or note').value).toBe('')
  await fill('Adventure action or note', 'Inspect page two.')
  await act(async () => button('Previous page').click())
  expect(field('Adventure action or note').value).toBe('Inspect page one.')
  await act(async () => button('Record entry').click())
  expect(mocks.adventures[0].session?.journal).toMatchObject([{ page: 1, text: 'Inspect page one.' }])
  await act(async () => button('Next page').click())
  expect(field('Adventure action or note').value).toBe('Inspect page two.')
})

it('returns journal actions, notes and rolls to their exact source scene on a shared PDF page', async () => {
  mocks.adventures = [beginAdventureSession({ ...book(), bookmarks: [
    { id: 'gate', label: 'Gate', page: 1, notes: '' },
    { id: 'guard', label: 'Guard', page: 1, notes: '', choices: [
      { id: 'enter', kind: 'action', label: 'Enter courtyard', response: 'You enter.', nextBookmarkId: 'yard' },
    ] },
    { id: 'yard', label: 'Courtyard', page: 2, notes: '' },
  ] })]
  await render()
  await act(async () => button('Next saved scene').click())
  await fill('Entry type', 'note')
  await fill('Adventure action or note', 'The guard agreed.')
  await act(async () => button('Record entry').click())
  await act(async () => button('Roll d20').click())
  await act(async () => button('Do: Enter courtyard').click())
  expect(mocks.adventures[0].currentPage).toBe(2)
  expect(mocks.adventures[0].session?.journal).toHaveLength(4)
  expect(mocks.adventures[0].session?.journal.every(entry => entry.sceneId === 'guard')).toBe(true)
  await act(async () => button('Return to Guard (PDF page 1)').click())
  expect(mocks.adventures[0].currentPage).toBe(1)
  expect(mocks.adventures[0].session?.activeLocationId).toBe('guard')
  expect(container.querySelector('.adventure-scenes h4')?.textContent).toBe('Guard')
  expect(mocks.adventures[0].session?.journal).toHaveLength(4)
  expect(mocks.adventures[0].session?.completedLocations).toEqual([])
})

it('uses legacy check scene references and falls back to PDF pages for old or removed scenes', async () => {
  const adventure = beginAdventureSession({ ...book(), bookmarks: [
    { id: 'gate', label: 'Gate', page: 1, notes: '' }, { id: 'guard', label: 'Guard', page: 1, notes: '' },
  ] })
  adventure.session!.journal = [
    { id: 'old', kind: 'note', text: 'Old entry.', page: 2, createdAt: 1 },
    { id: 'removed', kind: 'note', text: 'Removed scene.', page: 3, sceneId: 'removed', createdAt: 2 },
    { id: 'check', kind: 'roll', text: 'Saved check.', page: 1, createdAt: 3,
      check: { ...resolveAdventureCheck({ statistic: 'Athletics', dc: 15 }, 10, 5), sceneId: 'guard', choiceId: 'climb' } },
  ]
  mocks.adventures = [adventure]
  await render()
  await act(async () => button('PDF page 2').click())
  expect(mocks.adventures[0].currentPage).toBe(2)
  await act(async () => button('PDF page 3').click())
  expect(mocks.adventures[0].currentPage).toBe(3)
  await act(async () => button('Return to Guard (PDF page 1)').click())
  expect(mocks.adventures[0].session?.activeLocationId).toBe('guard')
  expect(mocks.adventures[0].session?.journal).toEqual(adventure.session!.journal)
})

it('prevents duplicate journal submissions and preserves edits made during a save', async () => {
  let saved = beginAdventureSession(book())
  let release!: () => void
  const waiting = new Promise<void>(resolve => { release = resolve })
  const change = vi.fn(async (transform: (adventure: Adventure) => Adventure) => {
    await waiting
    saved = transform(saved)
    return true
  })
  await act(async () => root.render(<AdventurePlay adventure={saved} characters={[]} encounters={[]}
    onChange={change} onPage={() => {}} onOpenEncounter={mocks.open} />))
  await fill('Adventure action or note', 'Inspect the gate.')
  const form = field('Adventure action or note').closest('form')!
  await act(async () => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
  expect(change).toHaveBeenCalledOnce()
  expect(button('Record entry').disabled).toBe(true)
  await fill('Adventure action or note', 'Ask the guard.')
  await act(async () => { release(); await waiting })
  expect(saved.session?.journal).toMatchObject([{ text: 'Inspect the gate.', page: 1 }])
  expect(saved.session?.journal).toHaveLength(1)
  expect(field('Adventure action or note').value).toBe('Ask the guard.')
  expect(button('Record entry').disabled).toBe(false)
})

it('retains a journal draft and its type after a failed save, then records it once on retry', async () => {
  mocks.adventures = [beginAdventureSession(book())]
  await render()
  await fill('Entry type', 'note')
  await fill('Adventure action or note', 'The guard needs a name.')
  mocks.saveFailure = true
  await act(async () => button('Record entry').click())
  expect(mocks.adventures[0].session?.journal).toEqual([])
  expect(field('Adventure action or note').value).toBe('The guard needs a name.')
  expect(field('Entry type').value).toBe('note')
  expect(container.textContent).toContain('Storage full')
  expect(button('Record entry').disabled).toBe(false)
  mocks.saveFailure = false
  await act(async () => button('Record entry').click())
  expect(mocks.adventures[0].session?.journal).toMatchObject([{ kind: 'note', text: 'The guard needs a name.' }])
  expect(mocks.adventures[0].session?.journal).toHaveLength(1)
  expect(field('Adventure action or note').value).toBe('')
})

it('creates and plays a scene from current PDF text without separate bookmark setup or AI', async () => {
  await render()
  await act(async () => button('Create and play scene').click())
  expect(mocks.adventures[0].bookmarks[0]).toMatchObject({ label: 'Page 1', page: 1, prompt: 'Synthetic page 1 text.' })
  expect(mocks.adventures[0].session?.activeLocationId).toBe(mocks.adventures[0].bookmarks[0].id)
  expect(container.querySelector('.adventure-scenes')?.textContent).toContain('Synthetic page 1 text.')
  expect(button('Look around')).toBeDefined()
  expect(mocks.gmStatus).not.toHaveBeenCalled()
  expect(mocks.gmTurn).not.toHaveBeenCalled()
})

it('reviews detected narration before creating a scene with separate GM notes and unchecked player actions', async () => {
  mocks.readAloud = ['You stand outside a cave. A voice calls from within.']
  await render()
  expect(mocks.adventures[0].bookmarks).toEqual([])
  await act(async () => button('Prepare read-aloud scene').click())
  expect(field('Player-facing narration').value).toBe(mocks.readAloud[0])
  await fill('Scene title', 'Cave entrance')
  await fill('Player-facing narration', 'You hear a distant voice inside the cave.')
  await fill('GM-only scene notes', 'Secret: the sentry watches the trail.')
  await act(async () => field('Sneak closer').click())
  await act(async () => button('Save and play read-aloud scene').click())
  const scene = mocks.adventures[0].bookmarks[0]
  expect(scene).toMatchObject({ label: 'Cave entrance', page: 1, prompt: 'You hear a distant voice inside the cave.',
    notes: 'Secret: the sentry watches the trail.' })
  expect(scene.choices?.map(choice => choice.label)).toEqual(['Inspect entrance', 'Listen', 'Call out'])
  expect(scene.choices?.every(choice => !choice.check && choice.response === '')).toBe(true)
  expect(mocks.adventures[0].session?.activeLocationId).toBe(scene.id)
  const playerScene = container.querySelector('.adventure-scenes')!
  expect(playerScene.querySelector('.adventure-scene-prompt')?.textContent).not.toContain('Secret')
  expect(playerScene.querySelector('details')?.open).toBe(false)
  await act(async () => button('Do: Listen').click())
  expect(mocks.adventures[0].session?.journal[0].text).toBe('Listen')
  expect(mocks.gmTurn).not.toHaveBeenCalled()
})

it('preserves read-aloud drafts and all existing progress when the scene save fails', async () => {
  mocks.readAloud = ['You hear footsteps beyond the gate.']
  mocks.adventures = [beginAdventureSession(book())]
  await render()
  await act(async () => button('Prepare read-aloud scene').click())
  await fill('Scene title', 'Gate')
  mocks.saveFailure = true
  await act(async () => button('Save and play read-aloud scene').click())
  expect(field('Scene title').value).toBe('Gate')
  expect(field('Player-facing narration').value).toBe(mocks.readAloud[0])
  expect(mocks.adventures[0].bookmarks).toEqual([])
  expect(mocks.adventures[0].session?.activeLocationId).toBeUndefined()
  mocks.saveFailure = false
  await act(async () => button('Save and play read-aloud scene').click())
  expect(mocks.adventures[0].bookmarks).toHaveLength(1)
  expect(mocks.adventures[0].bookmarks[0].choices).toHaveLength(4)
})

it('conceals secret check DCs and roll results in the play view', async () => {
  mocks.adventures = [beginAdventureSession({ ...book(), bookmarks: [{
    id: 'gate', page: 1, label: 'Gate', prompt: 'You approach the gate.', notes: '', choices: [{
      id: 'sneak', kind: 'action', label: 'Sneak closer', response: '', check: { statistic: 'Stealth', dc: 15, secret: true },
    }],
  }] })]
  await render()
  expect(button('Roll secret Stealth: Sneak closer').textContent).not.toContain('DC')
  await act(async () => button('Roll secret Stealth: Sneak closer').click())
  const roll = container.querySelector('.adventure-journal details') as HTMLDetailsElement
  expect(roll.open).toBe(false)
  expect(roll.textContent).toContain('DC 15')
  expect(container.querySelector('.adventure-journal li > p')?.textContent).not.toContain('DC')
})

it('uses internal PDF page text and retains scene labels and progress after a failed save', async () => {
  mocks.adventures = [beginAdventureSession(book())]
  await render()
  await fill('Bookmark label', 'Stone gate')
  mocks.saveFailure = true
  await act(async () => button('Create and play scene').click())
  expect(field('Bookmark label').value).toBe('Stone gate')
  expect(mocks.adventures[0].bookmarks).toEqual([])
  expect(mocks.adventures[0].session?.activeLocationId).toBeUndefined()
  expect(container.textContent).toContain('Storage full')
  mocks.saveFailure = false
  await act(async () => button('Create and play scene').click())
  expect(mocks.adventures[0].bookmarks[0]).toMatchObject({ label: 'Stone gate', prompt: 'Synthetic page 1 text.' })
  expect(field('Bookmark label').value).toBe('')
})

it('saves authored choices, records their responses, branches and restores progress without AI', async () => {
  mocks.adventures = [beginAdventureSession({ ...book(), bookmarks: [
    { id: 'gate', label: 'Gate', page: 1, notes: '', prompt: 'A synthetic stone gate.' },
    { id: 'yard', label: 'Courtyard', page: 2, notes: '', prompt: 'A synthetic courtyard.' },
  ] })]
  await render()
  await fill('Choice label for Gate', 'Ask about the gate')
  await fill('Written response for Gate', 'The guard describes the courtyard.')
  await fill('Next scene for Gate', 'yard')
  await act(async () => button('Add choice to Gate').click())
  expect(mocks.adventures[0].bookmarks[0].choices).toHaveLength(1)
  await act(async () => button('Ask: Ask about the gate').click())
  expect(mocks.adventures[0].currentPage).toBe(2)
  expect(mocks.adventures[0].session?.activeLocationId).toBe('yard')
  expect(mocks.adventures[0].session?.journal.map(entry => entry.text))
    .toEqual(['Ask about the gate', 'The guard describes the courtyard.'])
  expect(container.querySelector('.adventure-scenes')?.textContent).toContain('A synthetic courtyard.')
  await act(async () => root.unmount())
  root = createRoot(container)
  await act(async () => root.render(<AdventureWorkspace initialFocus={{ id: 'book', page: 2 }} onOpenEncounter={mocks.open} />))
  expect(container.querySelector('.adventure-scenes')?.textContent).toContain('A synthetic courtyard.')
  expect(container.querySelector('.adventure-journal')?.textContent).toContain('The guard describes the courtyard.')
  expect(mocks.gmStatus).not.toHaveBeenCalled()
  expect(mocks.gmTurn).not.toHaveBeenCalled()
})

it('keeps choice drafts and unchanged progress when saves fail, and provides manual action prompts', async () => {
  mocks.adventures = [beginAdventureSession({ ...book(), bookmarks: [{ id: 'gate', label: 'Gate', page: 1, notes: '' }] })]
  await render()
  await fill('Choice type for Gate', 'action')
  await fill('Choice label for Gate', 'Investigate gate')
  await fill('Written response for Gate', 'Make a Perception check.')
  mocks.saveFailure = true
  await act(async () => button('Add choice to Gate').click())
  expect(field('Choice label for Gate').value).toBe('Investigate gate')
  expect(field('Written response for Gate').value).toBe('Make a Perception check.')
  expect(mocks.adventures[0].bookmarks[0].choices).toBeUndefined()
  expect(container.textContent).toContain('Storage full')
  mocks.saveFailure = false
  await act(async () => button('Add choice to Gate').click())
  mocks.saveFailure = true
  await act(async () => button('Do: Investigate gate').click())
  expect(mocks.adventures[0].session?.journal).toEqual([])
  mocks.saveFailure = false
  await act(async () => button('Look around').click())
  expect(field('Adventure action or note').value).toBe('I look around.')
  await act(async () => button('Record entry').click())
  expect(mocks.adventures[0].session?.journal[0].text).toBe('I look around.')
  expect(mocks.gmTurn).not.toHaveBeenCalled()
})
async function submit(label: string) {
  const form = field(label).closest('form')
  if (!form) throw new Error('Missing form')
  await act(async () => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))
}
async function upload(file = new File(['%PDF-1.4'], 'new-adventure.pdf', { type: 'application/pdf' })) {
  const input = field('Import adventure PDF')
  Object.defineProperty(input, 'files', { configurable: true, value: [file] })
  await act(async () => input.dispatchEvent(new Event('change', { bubbles: true })))
  return file
}

it('imports PDF metadata separately from its original Blob and closes validation worker', async () => {
  await render(false)
  const file = await upload()
  expect(mocks.adventures.at(-1)).toMatchObject({ title: 'new-adventure', pageCount: 3, currentPage: 1, canCopy: true })
  expect(mocks.files.at(-1)?.file).toBe(file)
  expect(mocks.destroy).toHaveBeenCalledOnce()
  expect(container.textContent).toContain('new-adventure')
})

it('renames old filename-derived titles and alphabetizes adventures without losing progress or PDFs', async () => {
  const original = mocks.files[0].file
  mocks.adventures = [
    { ...book(), id: 'torment', title: 'Torment and Legacy', updatedAt: 4 },
    { ...book(), title: 'Pathfinder Adventure Path Hellbreakers', fileName: 'Pathfinder Adventure Path Hellbreakers.pdf',
      currentPage: 2, notes: 'Saved progress', updatedAt: 3 },
    { ...book(), id: 'second', title: 'Second Contact', updatedAt: 2 },
    { ...book(), id: 'battle', title: 'battle for Nova Rush', updatedAt: 1 },
  ]
  await render(false)
  expect([...field('Adventure').querySelectorAll('option')].map(option => option.textContent)).toEqual([
    'Select adventure', 'battle for Nova Rush', 'Hellbreakers', 'Second Contact', 'Torment and Legacy',
  ])
  expect(mocks.adventures.find(adventure => adventure.id === 'book')).toMatchObject({
    title: 'Hellbreakers', currentPage: 2, notes: 'Saved progress',
  })
  expect(mocks.files[0].file).toBe(original)
})

it('reports encrypted PDFs and storage failures without selecting a failed import', async () => {
  await render(false)
  mocks.pdfFailure = 'password'
  await upload()
  expect(container.querySelector('[role="alert"]')?.textContent).toContain('Password-protected')
  expect(mocks.adventures).toHaveLength(1)
  mocks.pdfFailure = ''; mocks.saveFailure = true
  await upload()
  expect(container.querySelector('[role="alert"]')?.textContent).toContain('Storage full')
  expect(mocks.adventures).toHaveLength(1)
  expect(mocks.files).toHaveLength(1)
})

it('persists page navigation, progress, notes, and bookmark locations without rewriting the PDF', async () => {
  await render()
  const file = mocks.files[0].file
  await act(async () => button('Next page').click())
  expect(mocks.adventures[0].currentPage).toBe(2)
  await fill('Progress', 'in-progress')
  await fill('Adventure notes', 'Party reached the gate.', true)
  await fill('Bookmark label', 'Gate')
  await submit('Bookmark label')
  expect(mocks.adventures[0]).toMatchObject({ status: 'in-progress', notes: 'Party reached the gate.',
    bookmarks: [{ label: 'Gate', page: 2 }] })
  expect(mocks.files[0].file).toBe(file)
  await fill('Notes for Gate', 'Door is locked.', true)
  expect(mocks.adventures[0].bookmarks[0].notes).toBe('Door is locked.')
  await act(async () => button('Previous page').click())
  await act(async () => button('Gate - p. 2').click())
  expect(mocks.adventures[0].currentPage).toBe(2)
})

it('uses simple page arrows with boundary guards and preserves the page after a failed save', async () => {
  await render()
  const controls = container.querySelector('.adventure-page-controls')!
  expect(controls.querySelector('input, form')).toBeNull()
  expect(controls.textContent).toBe('1 / 3')
  expect(button('Previous page').disabled).toBe(true)
  expect(button('Next page').querySelector('svg')).not.toBeNull()
  expect(button('Next page').textContent).toBe('')
  await act(async () => button('Next page').click())
  await act(async () => button('Next page').click())
  expect(mocks.adventures[0].currentPage).toBe(3)
  expect(button('Next page').disabled).toBe(true)
  mocks.saveFailure = true
  await act(async () => button('Previous page').click())
  expect(mocks.adventures[0].currentPage).toBe(3)
  expect(controls.textContent).toBe('3 / 3')
  expect(container.textContent).toContain('Storage full')
  mocks.saveFailure = false
  await act(async () => button('Previous page').click())
  expect(mocks.adventures[0].currentPage).toBe(2)
})

it('keeps failed note edits visible and reports metadata save errors', async () => {
  await render()
  mocks.saveFailure = true
  await fill('Adventure notes', 'Unsaved note', true)
  expect(field('Adventure notes').value).toBe('Unsaved note')
  expect(mocks.adventures[0].notes).toBe('')
  expect(container.querySelector('[role="alert"]')?.textContent).toContain('Storage full')
})

it('shows the PDF without a Page text toggle, duplicate title, or saved-encounter section', async () => {
  await render()
  expect(container.querySelector('canvas[aria-label="PDF page 1"]')).not.toBeNull()
  expect(container.querySelector('.adventure-text')).toBeNull()
  expect(container.querySelector('[aria-label="Extracted page text"]')).toBeNull()
  expect(container.querySelector('.adventure-page-controls h3')).toBeNull()
  expect(container.textContent).not.toContain('Saved encounters')
})

it('creates a linked encounter and opens it without modifying saved characters', async () => {
  await render()
  await fill('Location', 'Gate')
  await fill('New encounter name', 'Guard patrol')
  await submit('New encounter name')
  expect(mocks.encounters.at(-1)).toMatchObject({ name: 'Guard patrol', adventure: { id: 'book', page: 1, location: 'Gate' } })
  expect(mocks.open).toHaveBeenCalledWith(mocks.encounters.at(-1)?.id)
})

it('exports a selected page crop into an encounter while preserving round and combatants', async () => {
  mocks.encounters[0] = { ...mocks.encounters[0], round: 4 }
  await render()
  await fill('Encounter to link', 'gate')
  await fill('Crop left (%)', '10')
  await fill('Crop width (%)', '90')
  await act(async () => button('Use map area in encounter').click())
  expect(mocks.map).toHaveBeenCalledWith(expect.any(HTMLCanvasElement), { x: 10, y: 0, width: 90, height: 100 })
  expect(mocks.encounters[0]).toMatchObject({ round: 4, adventure: { id: 'book', page: 1 }, mapImage: expect.any(Blob) })
  expect(mocks.open).toHaveBeenCalledWith('gate')
})

it('requires confirmation before replacing maps, and disables restricted PDF exports', async () => {
  mocks.encounters[0].mapImage = new Blob(['original'])
  vi.mocked(window.confirm).mockReturnValue(false)
  await render()
  await fill('Encounter to link', 'gate')
  await act(async () => button('Use map area in encounter').click())
  expect(window.confirm).toHaveBeenCalled()
  expect(mocks.map).not.toHaveBeenCalled()
  await act(async () => root.unmount())
  root = createRoot(container)
  mocks.adventures[0].canCopy = false
  await render()
  expect(button('Use map area in encounter').disabled).toBe(true)
  expect(container.querySelector('[role="alert"]')?.textContent).toContain('restricts copying')
  expect(container.querySelector('[aria-label="Extracted page text"]')).toBeNull()
})

it('deletes only confirmed adventure records and detaches encounter links without deleting encounters or maps', async () => {
  mocks.encounters[0].adventure = { id: 'book', page: 1, location: 'Gate' }
  const image = new Blob(['map'])
  mocks.encounters[0].mapImage = image
  await render()
  vi.mocked(window.confirm).mockReturnValue(false)
  await act(async () => button('Delete adventure').click())
  expect(mocks.adventures).toHaveLength(1)
  vi.mocked(window.confirm).mockReturnValue(true)
  await act(async () => button('Delete adventure').click())
  expect(mocks.adventures[0]).toMatchObject({ deleted: true, title: '', notes: '', bookmarks: [] })
  expect(mocks.files).toHaveLength(0)
  expect(mocks.encounters).toHaveLength(1)
  expect(mocks.encounters[0].adventure).toBeUndefined()
  expect(mocks.encounters[0].mapImage).toBe(image)
})

it('resumes saved adventure journal and page after unmount without restarting progress', async () => {
  await render()
  await act(async () => button('Start saved adventure session').click())
  await act(async () => button('Next page').click())
  await fill('Adventure action or note', 'Inspect the gate')
  await submit('Adventure action or note')
  expect(mocks.adventures[0].session?.journal).toMatchObject([{ page: 2, text: 'Inspect the gate' }])
  await act(async () => root.unmount())
  root = createRoot(container)
  await act(async () => root.render(<AdventureWorkspace initialId="book" onOpenEncounter={mocks.open} />))
  expect(mocks.adventures[0].currentPage).toBe(2)
  expect(container.textContent).toContain('Inspect the gate')
  expect(container.textContent).toContain('1 journal entries')
})

it('keeps selector beside Adventures without a PDF heading or AI controls in the library', async () => {
  await render(false)
  expect(container.querySelector('.adventure-library h2 + select')).toBe(field('Adventure'))
  expect(container.textContent).not.toContain('Adventure PDFs')
  expect(container.textContent).not.toContain('AI GM')
  expect(mocks.gmStatus).not.toHaveBeenCalled()
})

it('removes AI controls from play while preserving saved AI data and manual journal entries', async () => {
  const { queueAdventureGmTurn, buildAdventureGmRequest, setAdventureSource } = await import('./adventureSession')
  let adventure = setAdventureSource(beginAdventureSession(book()), 1, 'The gate is locked.')
  adventure = { ...adventure, session: { ...adventure.session!, gmConsent: true } }
  const request = buildAdventureGmRequest(adventure, '00000000-0000-4000-8000-000000000003', 'Inspect the gate', [])
  mocks.adventures[0] = queueAdventureGmTurn(adventure, request)
  const pending = mocks.adventures[0].session?.pending
  await render()
  expect(container.textContent).not.toContain('AI GM')
  expect(container.textContent).not.toContain('Retry pending turn')
  expect(container.querySelector('.adventure-ai')).toBeNull()
  await fill('Adventure action or note', 'Check the hinges')
  await submit('Adventure action or note')
  expect(mocks.adventures[0].session?.pending).toEqual(pending)
  expect(mocks.adventures[0].session?.gmConsent).toBe(true)
  expect(mocks.adventures[0].session?.journal).toHaveLength(2)
  expect(mocks.adventures[0].session?.journal[1].text).toBe('Check the hinges')
  expect(mocks.gmStatus).not.toHaveBeenCalled()
  expect(mocks.gmTurn).not.toHaveBeenCalled()
})

it('reads saved scene prompts with collapsed GM notes and completion without checking AI', async () => {
  mocks.adventures[0].bookmarks = [{ id: 'gate', page: 1, label: 'Gate', notes: 'A hidden trap.' }]
  mocks.encounters[0].adventure = { id: 'book', page: 1, location: 'Gate' }
  await render()
  await act(async () => button('Use page text for Gate').click())
  expect(mocks.adventures[0].bookmarks[0].prompt).toBe('Synthetic page 1 text.')
  await fill('Scene prompt for Gate', 'Two guards block the gate.', true)
  await act(async () => button('Start saved adventure session').click())
  const scenes = container.querySelector<HTMLElement>('[aria-label="Current adventure scenes"]')!
  expect(scenes.textContent).toContain('Two guards block the gate.')
  expect(scenes.querySelector('details')?.open).toBe(false)
  await act(async () => scenes.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click())
  expect(mocks.adventures[0].session?.completedLocations).toEqual(['gate'])
  expect(mocks.gmStatus).not.toHaveBeenCalled()
  await act(async () => button('Open Gate fight').click())
  expect(mocks.open).toHaveBeenCalledWith('gate')
  await act(async () => root.unmount())
  root = createRoot(container)
  await act(async () => root.render(<AdventureWorkspace initialId="book" onOpenEncounter={mocks.open} />))
  expect(container.querySelector('.adventure-scene-prompt')?.textContent).toBe('Two guards block the gate.')
  expect(container.querySelector<HTMLInputElement>('.adventure-scenes input')?.checked).toBe(true)
})

it('preserves failed scene drafts and disables PDF capture on restricted pages', async () => {
  mocks.adventures[0].bookmarks = [{ id: 'gate', page: 1, label: 'Gate', notes: '', prompt: 'Original' }]
  mocks.adventures[0].canCopy = false
  await render()
  expect(button('Use page text for Gate').disabled).toBe(true)
  mocks.saveFailure = true
  await fill('Scene prompt for Gate', 'Unsaved prompt', true)
  expect(field('Scene prompt for Gate').value).toBe('Unsaved prompt')
  expect(mocks.adventures[0].bookmarks[0].prompt).toBe('Original')
  expect(container.textContent).toContain('Storage full')
})

it('attaches a matching original PDF on another device without resetting saved progress', async () => {
  mocks.files = []
  mocks.adventures[0] = { ...book(), currentPage: 2, notes: 'Saved notes',
    pdfHash: await adventurePdfHash(new Uint8Array([1])),
    session: { startedAt: 1, partyIds: [], completedLocations: [], gmConsent: false,
      journal: [{ id: 'note', kind: 'note', text: 'Reached the gate', page: 2, createdAt: 1 }] } }
  await render(false)
  await fill('Adventure', 'book')
  const input = field('Attach original PDF (gate.pdf)')
  const file = new File(['pdf'], 'gate.pdf', { type: 'application/pdf' })
  Object.defineProperty(input, 'files', { configurable: true, value: [file] })
  await act(async () => input.dispatchEvent(new Event('change', { bubbles: true })))
  expect(mocks.files[0].file).toBe(file)
  expect(mocks.adventures[0]).toMatchObject({ currentPage: 2, notes: 'Saved notes',
    session: { journal: [{ text: 'Reached the gate' }] } })
})

it('rejects a different PDF before changing restored progress or storing its file', async () => {
  mocks.files = []
  mocks.adventures[0].pdfHash = 'different'
  await render()
  const input = field('Attach original PDF (gate.pdf)')
  Object.defineProperty(input, 'files', { configurable: true,
    value: [new File(['wrong'], 'gate.pdf', { type: 'application/pdf' })] })
  await act(async () => input.dispatchEvent(new Event('change', { bubbles: true })))
  expect(mocks.files).toHaveLength(0)
  expect(container.textContent).toContain('Choose the same original PDF')
})
