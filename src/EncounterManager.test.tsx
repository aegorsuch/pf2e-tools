// @vitest-environment jsdom
import { act, Profiler, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createEncounter, type Encounter, type EncounterCombatant } from './encounters'
import type { Character } from './types'

const mocks = vi.hoisted(() => ({ id: 0, add: vi.fn(), put: vi.fn(), delete: vi.fn(), get: vi.fn(), records: [] as Encounter[] }))
vi.mock('./db', () => ({
  newId: () => `new-${++mocks.id}`,
  db: {
    encounters: {
      add: mocks.add, put: mocks.put, delete: mocks.delete, get: mocks.get,
      orderBy: () => ({ reverse: () => ({ toArray: async () => mocks.records }) }),
    },
    content: { filter: () => ({ toArray: async () => [] }) },
    transaction: async (...args: unknown[]) => (args.at(-1) as () => Promise<void>)(),
  },
}))
vi.mock('dexie-react-hooks', () => ({ useLiveQuery: () => ({ encounters: mocks.records, error: '' }) }))
vi.mock('./catalogLoading', () => ({ loadRequiredCatalogs: async () => true }))
vi.mock('./builder', () => ({ defenseSummary: () => ({ hp: 24, ac: 18, perception: 7 }), speed: () => 25 }))

import { EncounterEditor, EncounterManager } from './EncounterManager'

const combatant = (id: string, initiative: number, side: EncounterCombatant['side']): EncounterCombatant =>
  ({ id, name: id, side, initiative, initiativeModifier: 5, hp: 20, maxHp: 20, temporaryHp: 5,
    ac: 18, speed: 25, conditions: '', position: null })
const initial = (): Encounter => ({ ...createEncounter('one', 'Ambush'),
  combatants: [combatant('Lini', 15, 'party'), combatant('Wolf', 10, 'enemy')] })
let container: HTMLDivElement
let root: Root
let current: Encounter
beforeEach(async () => {
  await import('./AdventureWorkspace')
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  mocks.id = 0
  mocks.records = []
  vi.clearAllMocks()
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})
afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function button(text: string) {
  const found = [...container.querySelectorAll('button')].find(button => button.textContent === text)
  if (!found) throw new Error(`Missing button ${text}`)
  return found
}
function input(label: string) {
  const found = [...container.querySelectorAll('label')].find(node => node.childNodes[0].textContent === label)?.querySelector('input')
  if (!found) throw new Error(`Missing input ${label}`)
  return found
}
async function fill(label: string, text: string, blur = false) {
  const field = input(label)
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field, text)
    field.dispatchEvent(new Event('input', { bubbles: true }))
  })
  if (blur) await act(async () => field.dispatchEvent(new FocusEvent('focusout', { bubbles: true })))
}
async function renderEditor(value = initial(), fail = false, characters: Character[] = []) {
  function Harness() {
    const [encounter, setEncounter] = useState(value)
    current = encounter
    return <EncounterEditor encounter={encounter} characters={characters} onChange={async change => {
      if (fail) throw new Error('Storage full')
      const next = change(current)
      setEncounter(next)
    }} />
  }
  await act(async () => root.render(<Harness />))
}

it('starts and advances initiative, persisting current turn and round through its state callback', async () => {
  await renderEditor()
  await act(async () => button('Start encounter').click())
  expect(current).toMatchObject({ started: true, activeId: 'Lini', round: 1 })
  await act(async () => button('Next turn').click())
  expect(current.activeId).toBe('Wolf')
  await act(async () => button('Next turn').click())
  expect(current).toMatchObject({ activeId: 'Lini', round: 2 })
  expect(container.textContent).toContain('Round 2 - Lini')
})

it('edits HP, applies damage after temporary HP, heals, and saves manual conditions', async () => {
  await renderEditor()
  await act(async () => container.querySelector<HTMLButtonElement>('.encounter-combatant-select')!.click())
  await fill('Amount', '12')
  await act(async () => button('Damage').click())
  expect(current.combatants[0]).toMatchObject({ hp: 13, temporaryHp: 0 })
  await act(async () => button('Heal').click())
  expect(current.combatants[0].hp).toBe(20)
  await fill('Current HP', '9', true)
  expect(current.combatants[0].hp).toBe(9)
  await fill('Conditions', 'frightened 1, prone', true)
  expect(current.combatants[0].conditions).toBe('frightened 1, prone')
})

it('places a token through keyboard-accessible coordinates and moves it with arrow keys', async () => {
  await renderEditor()
  await act(async () => container.querySelector<HTMLButtonElement>('.encounter-combatant-select')!.click())
  await fill('Column', '3')
  await fill('Row', '4')
  await act(async () => button('Place token').click())
  expect(current.combatants[0].position).toEqual({ x: 2, y: 3 })
  await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Lini, column 3, row 4"]')!
    .dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })))
  expect(current.combatants[0].position).toEqual({ x: 3, y: 3 })
  expect(container.querySelector('[aria-label="Lini, column 4, row 4"]')).not.toBeNull()
  expect(container.textContent).toContain('5 ft to column 4, row 4')
})

it('maps click coordinates to squares and rejects occupied placements without losing existing tokens', async () => {
  const value = initial()
  value.combatants[1].position = { x: 2, y: 3 }
  await renderEditor(value)
  await act(async () => container.querySelector<HTMLButtonElement>('.encounter-combatant-select')!.click())
  const board = container.querySelector<HTMLDivElement>('.encounter-board')!
  vi.spyOn(board, 'getBoundingClientRect').mockReturnValue({
    left: 100, top: 50, width: 800, height: 640, right: 900, bottom: 690, x: 100, y: 50, toJSON: () => {},
  })
  await act(async () => board.dispatchEvent(new MouseEvent('click', { clientX: 200, clientY: 190, bubbles: true })))
  expect(container.querySelector('[role="alert"]')?.textContent).toContain('already has a token')
  expect(current.combatants[0].position).toBeNull()
  await act(async () => board.dispatchEvent(new MouseEvent('click', { clientX: 280, clientY: 190, bubbles: true })))
  expect(current.combatants[0].position).toEqual({ x: 4, y: 3 })
})

it('drags tokens into map squares without also triggering click-to-move', async () => {
  const value = initial()
  value.combatants[0].position = { x: 0, y: 0 }
  await renderEditor(value)
  const board = container.querySelector<HTMLDivElement>('.encounter-board')!
  vi.spyOn(board, 'getBoundingClientRect').mockReturnValue({
    left: 0, top: 0, width: 800, height: 640, right: 800, bottom: 640, x: 0, y: 0, toJSON: () => {},
  })
  const token = container.querySelector<HTMLButtonElement>('.encounter-token')!
  token.setPointerCapture = vi.fn()
  await act(async () => token.dispatchEvent(new MouseEvent('pointerdown', { clientX: 20, clientY: 20, bubbles: true })))
  await act(async () => token.dispatchEvent(new MouseEvent('pointerup', { clientX: 100, clientY: 100, bubbles: true })))
  expect(current.combatants[0].position).toEqual({ x: 2, y: 2 })
  await act(async () => token.click())
  expect(current.combatants[0].position).toEqual({ x: 2, y: 2 })
})

it('requires removal confirmation and advances when removing the active combatant', async () => {
  await renderEditor()
  await act(async () => button('Start encounter').click())
  await act(async () => container.querySelector<HTMLButtonElement>('.encounter-combatant-select')!.click())
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
  await act(async () => button('Remove combatant').click())
  expect(current.combatants).toHaveLength(2)
  confirm.mockReturnValue(true)
  await act(async () => button('Remove combatant').click())
  expect(current.combatants).toHaveLength(1)
  expect(current.activeId).toBe('Wolf')
})

it('reports save failure without claiming a turn advance', async () => {
  await renderEditor(initial(), true)
  await act(async () => button('Start encounter').click())
  expect(container.querySelector('[role="alert"]')?.textContent).toContain('Storage full')
  expect(current.started).toBe(false)
})

it('creates a persisted encounter and reports storage errors without clearing the name', async () => {
  mocks.add.mockRejectedValueOnce(new Error('Storage full'))
  await act(async () => root.render(<EncounterManager characters={[]} />))
  expect(container.textContent).not.toContain('Back to characters')
  await act(async () => button('Saved encounters').click())
  await fill('New encounter name', 'Ambush')
  await act(async () => button('Create encounter').click())
  expect(container.querySelector('[role="alert"]')?.textContent).toContain('Storage full')
  expect(input('New encounter name').value).toBe('Ambush')
  mocks.add.mockResolvedValueOnce(undefined)
  await act(async () => button('Create encounter').click())
  expect(mocks.add).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'Ambush', columns: 20, rows: 16 }))
  expect(input('New encounter name').value).toBe('')
})

it('writes changes against the latest persisted encounter instead of overwriting newer edits', async () => {
  mocks.records = [initial()]
  mocks.get.mockImplementation(async () => ({ ...mocks.records[0], name: 'Updated elsewhere' }))
  await act(async () => root.render(<EncounterManager characters={[]} />))
  await act(async () => button('Saved encounters').click())
  const select = container.querySelector<HTMLSelectElement>('.encounter-picker select')!
  await act(async () => { select.value = 'one'; select.dispatchEvent(new Event('change', { bubbles: true })) })
  await act(async () => button('Start encounter').click())
  expect(mocks.put).toHaveBeenCalledWith(expect.objectContaining({ name: 'Updated elsewhere', started: true, activeId: 'Lini' }))
})

it('imports a character snapshot without changing the saved character', async () => {
  const character: Character = { id: 'character-one', name: 'Merisiel', systems: ['pf2e'], ancestry: 'Elf', className: 'Rogue',
    level: 2, abilities: { str: 10, dex: 18, con: 12, int: 12, wis: 12, cha: 12 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 123,
    conditions: { frightened: 1 } }
  const saved = structuredClone(character)
  await renderEditor(initial(), false, [character])
  const select = container.querySelector<HTMLSelectElement>('.encounter-character-import select')!
  await act(async () => { select.value = character.id; select.dispatchEvent(new Event('change', { bubbles: true })) })
  await act(async () => button('Import character').click())
  const imported = current.combatants.at(-1)!
  expect(imported).toMatchObject({ characterId: character.id, name: 'Merisiel', side: 'party', maxHp: 24, hp: 24,
    ac: 18, initiative: null, initiativeModifier: 7, speed: 25, conditions: 'frightened 1', position: null })
  expect(character).toEqual(saved)
})

it('validates map uploads, preserves the existing map on invalid files, and releases image URLs', async () => {
  const image = new Blob(['map'], { type: 'image/png' })
  const createUrl = vi.fn().mockReturnValue('blob:map')
  const revokeUrl = vi.fn()
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = createUrl
    static revokeObjectURL = revokeUrl
  })
  const bitmap = { close: vi.fn() }
  vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue(bitmap))
  await renderEditor()
  const upload = input('Map image')
  Object.defineProperty(upload, 'files', { configurable: true, value: [new File(['bad'], 'bad.svg', { type: 'image/svg+xml' })] })
  await act(async () => upload.dispatchEvent(new Event('change', { bubbles: true })))
  expect(container.querySelector('[role="alert"]')?.textContent).toContain('PNG, JPEG, or WebP')
  expect(current.mapImage).toBeUndefined()
  Object.defineProperty(upload, 'files', { configurable: true, value: [new File([image], 'map.png', { type: 'image/png' })] })
  await act(async () => upload.dispatchEvent(new Event('change', { bubbles: true })))
  expect(current.mapImage?.type).toBe('image/png')
  expect(bitmap.close).toHaveBeenCalled()
  expect(container.querySelector<HTMLImageElement>('.encounter-map-image')?.src).toBe('blob:map')
  vi.spyOn(window, 'confirm').mockReturnValue(false)
  await act(async () => button('Remove map image').click())
  expect(current.mapImage).toBeDefined()
  vi.mocked(window.confirm).mockReturnValue(true)
  await act(async () => button('Remove map image').click())
  expect(current.mapImage).toBeUndefined()
  expect(revokeUrl).toHaveBeenCalledWith('blob:map')
})

it('coalesces pointer movement once per frame and skips unchanged-square renders', async () => {
  const frames = new Map<number, FrameRequestCallback>()
  let frameId = 0
  const schedule = vi.fn((callback: FrameRequestCallback) => { frames.set(++frameId, callback); return frameId })
  vi.stubGlobal('requestAnimationFrame', schedule)
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id))
  const flush = async () => {
    const callbacks = [...frames.values()]
    frames.clear()
    await act(async () => callbacks.forEach(callback => callback(performance.now())))
  }
  const commits = vi.fn()
  await act(async () => root.render(<Profiler id="encounter" onRender={commits}>
    <EncounterEditor encounter={initial()} characters={[]} onChange={async () => {}} />
  </Profiler>))
  await act(async () => container.querySelector<HTMLButtonElement>('.encounter-combatant-select')!.click())
  const board = container.querySelector<HTMLDivElement>('.encounter-board')!
  const bounds = vi.spyOn(board, 'getBoundingClientRect').mockReturnValue({
    left: 0, top: 0, width: 800, height: 640, right: 800, bottom: 640, x: 0, y: 0, toJSON: () => {},
  })
  commits.mockClear()
  for (let index = 0; index < 40; index++) {
    await act(async () => board.dispatchEvent(new MouseEvent('pointermove', { clientX: 5 + index / 2, clientY: 10, bubbles: true })))
  }
  expect(schedule).toHaveBeenCalledTimes(1)
  expect(bounds).not.toHaveBeenCalled()
  expect(commits).not.toHaveBeenCalled()
  await flush()
  expect(bounds).toHaveBeenCalledTimes(1)
  expect(commits).toHaveBeenCalledTimes(1)
  await act(async () => board.dispatchEvent(new MouseEvent('pointermove', { clientX: 30, clientY: 20, bubbles: true })))
  await flush()
  expect(bounds).toHaveBeenCalledTimes(2)
  expect(commits).toHaveBeenCalledTimes(1)
  for (const clientX of [50, 90, 130]) {
    await act(async () => board.dispatchEvent(new MouseEvent('pointermove', { clientX, clientY: 20, bubbles: true })))
  }
  await flush()
  expect(bounds).toHaveBeenCalledTimes(3)
  expect(commits).toHaveBeenCalledTimes(2)
  expect(container.querySelector('.encounter-grid-target')?.getAttribute('x')).toBe('120')
})

it('cancels pending hover frames when leaving the map or unmounting', async () => {
  const schedule = vi.fn().mockReturnValueOnce(1).mockReturnValueOnce(2)
  const cancel = vi.fn()
  vi.stubGlobal('requestAnimationFrame', schedule)
  vi.stubGlobal('cancelAnimationFrame', cancel)
  await renderEditor()
  await act(async () => container.querySelector<HTMLButtonElement>('.encounter-combatant-select')!.click())
  const board = container.querySelector<HTMLDivElement>('.encounter-board')!
  await act(async () => board.dispatchEvent(new MouseEvent('pointermove', { clientX: 10, clientY: 10, bubbles: true })))
  await act(async () => board.dispatchEvent(new MouseEvent('pointerout', { bubbles: true, relatedTarget: null })))
  expect(cancel).toHaveBeenCalledWith(1)
  await act(async () => board.dispatchEvent(new MouseEvent('pointermove', { clientX: 10, clientY: 10, bubbles: true })))
  await act(async () => root.render(<div />))
  expect(cancel).toHaveBeenCalledWith(2)
})

it('skips unchanged persisted records but still saves real damage', async () => {
  mocks.records = [initial()]
  mocks.get.mockResolvedValue(mocks.records[0])
  await act(async () => root.render(<EncounterManager characters={[]} />))
  await act(async () => button('Saved encounters').click())
  const select = container.querySelector<HTMLSelectElement>('.encounter-picker select')!
  await act(async () => { select.value = 'one'; select.dispatchEvent(new Event('change', { bubbles: true })) })
  await act(async () => container.querySelector<HTMLButtonElement>('.encounter-combatant-select')!.click())
  await act(async () => button('Heal').click())
  expect(mocks.put).not.toHaveBeenCalled()
  await act(async () => button('Damage').click())
  expect(mocks.put).toHaveBeenCalledOnce()
  expect(mocks.put.mock.calls[0][0].combatants[0]).toMatchObject({ hp: 20, temporaryHp: 4 })
})

it('opens adventures by default without inner tabs and retains saved encounter navigation', async () => {
  await act(async () => root.render(<EncounterManager characters={[]} />))
  expect(container.querySelector('h2')?.textContent).toBe('Adventures')
  expect(container.querySelector('.encounter-workspace-tabs')).toBeNull()
  expect(container.querySelector('[aria-label="Adventure library"]')).not.toBeNull()
  expect(container.querySelector('.adventure-library h2 + select')?.getAttribute('aria-label')).toBe('Adventure')
  expect(container.textContent).not.toContain('Adventure PDFs')
  await act(async () => button('Saved encounters').click())
  expect(container.querySelector('.encounter-picker')).not.toBeNull()
  await act(async () => button('Back to adventures').click())
  expect(container.querySelector('[aria-label="Adventure library"]')).not.toBeNull()
})
