// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import type { Character } from './types'

const state = vi.hoisted(() => ({ characters: [] as Character[] }))
vi.mock('dexie-react-hooks', () => ({ useLiveQuery: (query: () => unknown) => {
  const result = query()
  return result instanceof Promise ? undefined : result
} }))
vi.mock('./db', () => ({
  db: {
    characters: {
      filter: () => ({ toArray: () => state.characters }),
      get: (id: string) => ({ then: (resolve: (value: Character | undefined) => unknown) => resolve(state.characters.find(c => c.id === id)) }),
      toArray: () => Promise.resolve(state.characters),
    },
    content: {
      where: () => ({
        equals: () => ({ toArray: () => [] }),
        anyOf: () => ({ distinct: () => ({ toArray: () => [] }) }),
      }),
      toArray: () => [],
    },
  },
  ensureSupplementalContent: vi.fn().mockResolvedValue(undefined),
  newId: () => 'new-character', removeEntry: vi.fn(), saveEntry: vi.fn(),
}))
vi.mock('./catalogLoading', () => ({ loadRequiredCatalogs: vi.fn().mockResolvedValue(true) }))
vi.mock('./catalogReading', () => ({
  readCatalog: (full: boolean, _enabled: unknown, key: string) => ({ entries: [], key, full }),
  readFeatCatalog: () => Promise.resolve([]),
}))
vi.mock('./sync', () => ({
  onAuthChange: () => () => {}, signInWithGitHub: vi.fn(), signOut: vi.fn(), startAutoSync: vi.fn(), supabase: null,
}))
vi.mock('./CharacterBuilder', () => ({
  CharacterBuilder: ({ character, onClose }: { character: Character; onClose: () => void }) =>
    <div><h2>{character.name} sheet</h2><button type="button" onClick={onClose}>Back to characters</button></div>,
}))
vi.mock('./EncounterManager', () => ({
  EncounterManager: () => <section aria-label="Adventure manager" />,
}))

import App from './App'
import * as builder from './builder'

it('separates Adventures, Characters and Homebrew workspaces and restores workspace navigation', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  window.sessionStorage.clear()
  window.history.replaceState(null, '')
  state.characters = []
  const container = document.createElement('div')
  document.body.append(container)
  let root = createRoot(container)
  const select = async (name: string) => act(async () =>
    [...container.querySelectorAll<HTMLButtonElement>('.workspace-tabs button')].find(button => button.textContent === name)!.click())
  try {
    await act(async () => root.render(<App />))
    expect([...container.querySelectorAll('.workspace-tabs button')].map(button => button.textContent))
      .toEqual(['Adventures', 'Characters', 'Homebrew'])
    expect(container.querySelector('#home-characters')).not.toBeNull()
    expect(container.querySelector('#home-homebrew')).toBeNull()
    await select('Homebrew')
    expect(container.querySelector('#home-characters')).toBeNull()
    expect(container.querySelector('#home-homebrew')).not.toBeNull()
    expect(container.querySelector('[aria-label="Adventure manager"]')).toBeNull()
    await act(async () => root.unmount())
    root = createRoot(container)
    await act(async () => root.render(<App />))
    expect(container.querySelector('#home-homebrew')).not.toBeNull()
    await select('Adventures')
    await vi.waitFor(() => expect(container.querySelector('[aria-label="Adventure manager"]')).not.toBeNull())
    expect(container.querySelector('#home-homebrew')).toBeNull()
    await act(async () => {
      window.history.replaceState({ pfWorkspace: 'homebrew' }, '')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    expect(container.querySelector('#home-homebrew')).not.toBeNull()
    expect(container.querySelector('[aria-label="Adventure manager"]')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    window.history.replaceState(null, '')
    vi.unstubAllGlobals()
  }
})

it('opens adventures from home and returns to the character list', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  window.sessionStorage.clear()
  window.history.replaceState(null, '')
  state.characters = []
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<App />))
    expect(container.querySelector('.top-bar [aria-label="Rules"]')).toBeNull()
    const open = [...container.querySelectorAll('button')].find(button => button.textContent === 'Adventures')!
    await act(async () => open.click())
    await vi.waitFor(() => expect(container.querySelector('[aria-label="Adventure manager"]')).not.toBeNull())
    expect(container.querySelector('#home-characters')).toBeNull()
    expect(window.history.state).toEqual({ pfEncounter: true, pfWorkspace: 'adventures' })
    expect(container.textContent).not.toContain('Back to characters')
    await act(async () => [...container.querySelectorAll<HTMLButtonElement>('.workspace-tabs button')].find(button => button.textContent === 'Characters')!.click())
    expect(container.querySelector('#home-characters')).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    window.history.replaceState(null, '')
    vi.unstubAllGlobals()
  }
})

it('suspends hidden character feat checks in encounters and resumes them on return', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  window.sessionStorage.clear()
  window.history.replaceState(null, '')
  state.characters = [{ id: 'one', name: 'Lini', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }]
  const checks = vi.spyOn(builder, 'hasRemainingFeatSelections')
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<App />))
    await vi.waitFor(() => expect(checks).toHaveBeenCalled())
    checks.mockClear()
    await act(async () => [...container.querySelectorAll('button')].find(button => button.textContent === 'Adventures')!.click())
    await vi.waitFor(() => expect(container.querySelector('[aria-label="Adventure manager"]')).not.toBeNull())
    state.characters = [{ ...state.characters[0], level: 2 }]
    await act(async () => root.render(<App />))
    expect(checks).not.toHaveBeenCalled()
    await act(async () => [...container.querySelectorAll<HTMLButtonElement>('.workspace-tabs button')].find(button => button.textContent === 'Characters')!.click())
    expect(checks).toHaveBeenCalled()
  } finally {
    await act(async () => root.unmount())
    checks.mockRestore()
    container.remove()
    window.history.replaceState(null, '')
    vi.unstubAllGlobals()
  }
})

it('defers character-list feat checks while editing and refreshes them on return', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  window.sessionStorage.clear()
  state.characters = [{ id: 'one', name: 'Lini', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }]
  const checks = vi.spyOn(builder, 'hasRemainingFeatSelections')
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<App />))
    expect(container.querySelector('[aria-label="Feat selections remaining"]')).not.toBeNull()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Edit Lini"]')!.click())
    await vi.waitFor(() => expect(container.textContent).toContain('Lini sheet'))
    checks.mockClear()
    const c = state.characters[0]
    state.characters = [{ ...c, feats: builder.plannedSlots(c).map(slot =>
      ({ name: 'Selected', type: 'Ancestry Feat', level: slot.level, slot: slot.key })) }]
    await act(async () => root.render(<App />))
    expect(checks).not.toHaveBeenCalled()
    const back = [...container.querySelectorAll('button')].find(button => button.textContent === 'Back to characters')!
    await act(async () => back.click())
    expect(checks).toHaveBeenCalled()
    expect(container.querySelector('[aria-label="Feat selections remaining"]')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    checks.mockRestore()
    container.remove()
    window.sessionStorage.clear()
    vi.unstubAllGlobals()
  }
})

it('restores the open character after refresh and clears it when returning home', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  window.sessionStorage.clear()
  state.characters = [{ id: 'one', name: 'Lini', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }]
  const container = document.createElement('div')
  document.body.append(container)
  let root = createRoot(container)
  try {
    await act(async () => root.render(<App />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Edit Lini"]')!.click())
    await vi.waitFor(() => expect(container.textContent).toContain('Lini sheet'))
    await act(async () => root.unmount())
    root = createRoot(container)
    await act(async () => root.render(<App />))
    await vi.waitFor(() => expect(container.textContent).toContain('Lini sheet'))
    expect(container.querySelector('[aria-label="Edit Lini"]')).toBeNull()
    const back = [...container.querySelectorAll('button')].find(button => button.textContent === 'Back to characters')!
    await act(async () => back.click())
    expect(container.querySelector('[aria-label="Edit Lini"]')).not.toBeNull()
    await act(async () => root.unmount())
    root = createRoot(container)
    await act(async () => root.render(<App />))
    expect(container.querySelector('[aria-label="Edit Lini"]')).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    window.sessionStorage.clear()
    vi.unstubAllGlobals()
  }
})

it('returns home if the restored character no longer exists', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  state.characters = []
  window.sessionStorage.setItem('pf2e-tools:open-character', 'missing')
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<App />))
    expect(container.textContent).toContain('The previously opened character is no longer available.')
    expect(container.textContent).toContain('Characters')
    expect(window.sessionStorage.getItem('pf2e-tools:open-character')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    window.sessionStorage.clear()
    vi.unstubAllGlobals()
  }
})

it('persists collapsible home sections and filters characters by system', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  window.sessionStorage.clear()
  window.localStorage.removeItem('pf2e-tools:home-sections')
  const character = (id: string, name: string, systems: Character['systems']): Character => ({
    id, name, systems, level: 1, abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  })
  state.characters = [character('pf', 'Pathfinder', ['pf2e']), character('sf', 'Starfinder', ['sf2e'])]
  const container = document.createElement('div')
  document.body.append(container)
  let root = createRoot(container)
  try {
    await act(async () => root.render(<App />))
    const filterGroup = container.querySelector('.character-filter-controls')!
    expect(Array.from(filterGroup.querySelectorAll(':scope > select, :scope > .searchable-select > .searchable-select-control > .feat-picker-button'))
      .map(control => control.getAttribute('aria-label')))
      .toEqual(['Filter characters by system', 'Filter characters by ancestry', 'Filter characters by class'])
    expect(container.querySelector<HTMLButtonElement>('[aria-label="New character"][title="New character"] svg path'))
      .not.toBeNull()
    const filter = container.querySelector<HTMLSelectElement>('[aria-label="Filter characters by system"]')!
    await act(async () => {
      filter.value = 'sf2e'
      filter.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(container.querySelector('[aria-label="Edit Pathfinder"]')).toBeNull()
    expect(container.querySelector('[aria-label="Edit Starfinder"]')).not.toBeNull()

    await act(async () => container.querySelector<HTMLButtonElement>('.home-section-toggle[aria-controls="home-characters"]')!.click())
    await act(async () => [...container.querySelectorAll<HTMLButtonElement>('.workspace-tabs button')].find(button => button.textContent === 'Homebrew')!.click())
    await act(async () => container.querySelector<HTMLButtonElement>('.home-section-toggle[aria-controls="home-homebrew"]')!.click())
    expect(JSON.parse(window.localStorage.getItem('pf2e-tools:home-sections')!))
      .toEqual({ characters: false, homebrew: false })
    await act(async () => root.unmount())
    root = createRoot(container)
    await act(async () => root.render(<App />))
    expect(container.querySelector<HTMLButtonElement>('.home-section-toggle[aria-controls="home-homebrew"]')?.getAttribute('aria-expanded'))
      .toBe('false')
    await act(async () => [...container.querySelectorAll<HTMLButtonElement>('.workspace-tabs button')].find(button => button.textContent === 'Characters')!.click())
    expect(container.querySelector<HTMLButtonElement>('.home-section-toggle[aria-controls="home-characters"]')?.getAttribute('aria-expanded'))
      .toBe('false')
    expect(container.querySelector('#home-homebrew')).toBeNull()
    expect(container.querySelector<HTMLSelectElement>('[aria-label="Filter characters by system"]')?.value).toBe('both')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    window.sessionStorage.clear()
    window.localStorage.removeItem('pf2e-tools:home-sections')
    window.history.replaceState(null, '')
    vi.unstubAllGlobals()
  }
})
