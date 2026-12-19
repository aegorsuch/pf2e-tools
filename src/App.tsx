import { useLiveQuery } from 'dexie-react-hooks'
import { watchNativeDialogs } from './backLayers'
import { Suspense, lazy, memo, useCallback, useEffect, useMemo, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { db, ensureSupplementalContent, newId, removeEntry, saveEntry } from './db'
import { characterDeityLores } from './backgrounds'
import { CharacterFilters, filterCharacters, type CharacterFilterValues } from './CharacterFilters'
import { AddIcon, DeleteIcon, EditIcon } from './Icons'
import { confirmRemoval } from './confirmRemoval'
import { readCatalog, readFeatCatalog } from './catalogReading'
import { onAuthChange, signInWithGitHub, signOut, startAutoSync, supabase } from './sync'
import type { Character, ContentEntry, EntryKind, GameSystem } from './types'
import { useSettings } from './settings'
import { refreshApp } from './refresh'
import type { GearSystem } from './gearSystem'
import { GearSystemFilter } from './GearSystemFilter'
import './App.css'

const loadCharacterBuilder = () => import('./CharacterBuilder').then(m => ({ default: m.CharacterBuilder }))
// Memoized so sync status and unrelated App state never re-render the open character.
const CharacterBuilder = memo(lazy(loadCharacterBuilder))
const loadEffectsEditor = () => import('./EffectsEditor').then(m => ({ default: m.EffectsEditor }))
const EffectsEditor = lazy(loadEffectsEditor)
const loadHomebrewList = () => import('./HomebrewList').then(m => ({ default: m.HomebrewList }))
const HomebrewList = lazy(loadHomebrewList)
const EncounterManager = lazy(() => import('./EncounterManager').then(m => ({ default: m.EncounterManager })))
type CharacterListHelpers = Pick<typeof import('./builder'), 'characterSummary' | 'hasRemainingFeatSelections' | 'selectedClassArchetype'>
const KINDS: EntryKind[] = ['feat', 'weapon', 'armor', 'spell', 'ritual', 'item', 'ancestry', 'class', 'armorGroup', 'weaponGroup', 'background', 'heritage', 'deity', 'companion', 'familiar', 'subclass']
const SYSTEMS: { id: GameSystem; label: string }[] = [
  { id: 'pf2e', label: 'Pathfinder 2e' },
  { id: 'sf2e', label: 'Starfinder 2e' },
]

const toggle = (list: GameSystem[], s: GameSystem) =>
  list.includes(s) ? list.filter((x) => x !== s) : [...list, s]

const ALL_SYSTEMS = SYSTEMS.map((s) => s.id)
const NO_ENTRIES: ContentEntry[] = []
const OPEN_CHARACTER_KEY = 'pf2e-tools:open-character'
const HOME_SECTIONS_KEY = 'pf2e-tools:home-sections'
type HomeSections = { characters: boolean; homebrew: boolean }

const blank = (systems: GameSystem[]): ContentEntry => ({
  id: newId(), systems, kind: 'feat', source: 'homebrew', name: '', level: 1,
  traits: [], description: '', data: {}, effects: [], updatedAt: 0,
})


function GearIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
  </svg>
}

function AccountIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
  </svg>
}


export default function App() {
  const enabled = ALL_SYSTEMS
  const settings = useSettings()
  const [restoredSections] = useState(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(HOME_SECTIONS_KEY) ?? '{}') ?? {}
      return { sections: { characters: saved.characters !== false, homebrew: saved.homebrew !== false }, error: '' }
    } catch (error) {
      return { sections: { characters: true, homebrew: true },
        error: `Could not restore section state: ${error instanceof Error ? error.message : String(error)}` }
    }
  })
  const [homeSections, setHomeSections] = useState<HomeSections>(restoredSections.sections)
  const [sectionError, setSectionError] = useState(restoredSections.error)
  const setHomeSection = (section: keyof HomeSections, open: boolean) => {
    const next = { ...homeSections, [section]: open }
    setHomeSections(next)
    try {
      window.localStorage.setItem(HOME_SECTIONS_KEY, JSON.stringify(next))
      setSectionError('')
    } catch (error) {
      setSectionError(`Could not save section state: ${error instanceof Error ? error.message : String(error)}`)
    }
  }
  const [rulesOpen, setRulesOpen] = useState(false)
  const [workspace, setWorkspace] = useState<'adventures' | 'characters' | 'homebrew'>(() =>
    window.history.state?.pfEncounter ? 'adventures' : window.history.state?.pfWorkspace === 'homebrew' ? 'homebrew' : 'characters')
  const encountersOpen = workspace === 'adventures'
  const [showAccount, setShowAccount] = useState(false)
  const [draft, setDraft] = useState<ContentEntry | null>(null)
  const [restoredCharacter] = useState(() => {
    try {
      return { id: window.sessionStorage.getItem(OPEN_CHARACTER_KEY), error: '' }
    } catch (error) {
      return { id: null, error: `Could not restore the open character: ${error instanceof Error ? error.message : String(error)}` }
    }
  })
  const [editingId, setEditingId] = useState<string | null>(restoredCharacter.id)
  const [navigationError, setNavigationError] = useState(restoredCharacter.error)
  const applyCharacter = useCallback((id: string | null) => {
    setEditingId(id)
    try {
      if (id) window.sessionStorage.setItem(OPEN_CHARACTER_KEY, id)
      else window.sessionStorage.removeItem(OPEN_CHARACTER_KEY)
      setNavigationError('')
      return true
    } catch (error) {
      setNavigationError(`Could not save the open character for refresh: ${error instanceof Error ? error.message : String(error)}`)
      return false
    }
  }, [])
  const openCharacter = useCallback((id: string | null) => {
    setWorkspace('characters')
    if (id && !window.history.state?.pfChar) window.history.pushState({ pfChar: true }, '')
    else if (!id && window.history.state?.pfChar) { window.history.back() }
    return applyCharacter(id)
  }, [applyCharacter])
  const closeCharacter = useCallback(() => openCharacter(null), [openCharacter])
  const openDraft = useCallback((entry: ContentEntry) => {
    setWorkspace('homebrew')
    if (!window.history.state?.pfDraft) window.history.pushState({ pfDraft: true, pfWorkspace: 'homebrew' }, '')
    setDraft(entry)
  }, [])
  const closeDraft = useCallback(() => {
    if (window.history.state?.pfDraft) window.history.back()
    setDraft(null)
  }, [])
  useEffect(() => {
    const onPop = () => {
      if (!window.history.state?.pfChar) applyCharacter(null)
      if (!window.history.state?.pfDraft) setDraft(null)
      setWorkspace(window.history.state?.pfEncounter ? 'adventures'
        : window.history.state?.pfWorkspace === 'homebrew' ? 'homebrew' : 'characters')
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [applyCharacter])
  useEffect(() => watchNativeDialogs(), [])
  const [status, setStatus] = useState('')
  const [user, setUser] = useState<User | null>(null)
  const [authError, setAuthError] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [refreshError, setRefreshError] = useState('')
  const [homebrewSearch, setHomebrewSearch] = useState('')
  const [characterFilters, setCharacterFilters] = useState<CharacterFilterValues>({ ancestry: '', className: '' })
  const [characterSystem, setCharacterSystem] = useState<GearSystem>('both')
  const [homebrewSystem, setHomebrewSystem] = useState<GearSystem>('both')
  const [characterListHelpers, setCharacterListHelpers] = useState<CharacterListHelpers | null>(null)
  const [catalogReady, setCatalogReady] = useState('')
  const [catalogFailure, setCatalogFailure] = useState<{ key: string; message: string }>()
  const [catalogRetry, setCatalogRetry] = useState(0)
  const userId = user?.id
  useEffect(() => {
    void ensureSupplementalContent().catch((err: unknown) => {
      setStatus(`Could not load supplemental content (${err instanceof Error ? err.message : err})`)
    })
  }, [])
  useEffect(() => onAuthChange(setUser, setAuthError), [])
  // Start backups only once signed in; the first run also pulls data from other devices
  useEffect(() => (userId ? startAutoSync(setStatus) : undefined), [userId])
  // While editing, only the open character is watched; reading every saved character on each edit is costly on phones.
  const listing = !editingId
  const homeListing = listing && workspace === 'characters'
  const needsCharacters = listing && workspace !== 'homebrew'
  const characters = useLiveQuery(() => (needsCharacters ? db.characters.filter((c) => !c.deleted).toArray() : undefined) as Promise<import('./types').Character[] | undefined>, [needsCharacters])
  const editingLoad = useLiveQuery(() => (editingId ? db.characters.get(editingId).then(record => ({ id: editingId, record })) : undefined) as Promise<{ id: string; record?: import('./types').Character } | undefined>, [editingId])
  const loadedEditing = editingLoad?.id === editingId ? editingLoad : undefined
  const editingCharacter = loadedEditing?.record && !loadedEditing.record.deleted ? loadedEditing.record : undefined
  const deityLores = useMemo(() => characterDeityLores(editingCharacter ? [editingCharacter] : characters ?? []),
    [characters, editingCharacter])
  useEffect(() => {
    let live = true
    if (!characters?.length || !homeListing) return () => { live = false }
    void import('./builder').then(({ characterSummary, hasRemainingFeatSelections, selectedClassArchetype }) => {
      if (live) setCharacterListHelpers({ characterSummary, hasRemainingFeatSelections, selectedClassArchetype })
    }).catch((error: unknown) => {
      if (live) setStatus(`Could not load character summaries (${error instanceof Error ? error.message : String(error)})`)
    })
    return () => { live = false }
  }, [characters?.length, homeListing])
  useEffect(() => {
    if (editingId && editingId === restoredCharacter.id && loadedEditing && !editingCharacter) {
      if (openCharacter(null)) setNavigationError('The previously opened character is no longer available.')
    }
  }, [loadedEditing, editingCharacter, editingId, openCharacter, restoredCharacter.id])
  const neededSystems = editingCharacter?.systems ?? draft?.systems
  const neededKey = neededSystems?.slice().sort().join(',') ?? ''
  const requestKey = neededKey ? `${editingId ?? 'draft'}:${neededKey}:${catalogRetry}` : ''
  const fullCatalog = !!editingId || !!draft
  const catalogError = catalogFailure?.key === requestKey ? catalogFailure.message : ''

  useEffect(() => {
    let live = true
    if (!neededKey) return () => { live = false }
    void import('./catalogLoading').then(({ loadRequiredCatalogs }) =>
      loadRequiredCatalogs(neededKey.split(',') as GameSystem[], setStatus, () => live))
      .then(ready => { if (live && ready) setCatalogReady(requestKey) })
      .catch((error: unknown) => {
        if (live) setCatalogFailure({ key: requestKey, message: error instanceof Error ? error.message : String(error) })
      })
    return () => { live = false }
  }, [neededKey, requestKey])
  // Warm the catalog while the list is showing so opening a character doesn't wait on the database.
  useEffect(() => {
    if (!homeListing || !characters?.length) return
    const timer = setTimeout(() => void readCatalog(true, enabled, '', '').catch(() => undefined), 1500)
    return () => clearTimeout(timer)
  }, [homeListing, characters?.length, enabled])
  const catalog = useLiveQuery(
    () => encountersOpen ? undefined : readCatalog(fullCatalog, enabled, catalogReady, requestKey),
    [enabled, catalogReady, requestKey, fullCatalog, encountersOpen],
  )
  const entries = catalog?.entries

  const homebrew = useMemo(() => entries?.filter((e) => e.source === 'homebrew') ?? [], [entries])
  const hasRemainingFeatSelections = characterListHelpers?.hasRemainingFeatSelections
  const basicRemaining = useMemo(() => new Set((homeListing ? characters ?? [] : [])
    .filter(character => hasRemainingFeatSelections?.(character))
    .map(character => character.id)), [characters, settings, homeListing, hasRemainingFeatSelections])
  const needsFeatCatalog = !!hasRemainingFeatSelections && homeListing
    && (characters ?? []).some(character => !basicRemaining.has(character.id))
  const featCatalog = useLiveQuery(async () => needsFeatCatalog ? await readFeatCatalog(enabled) : undefined, [needsFeatCatalog, enabled])
  const remainingFeats = useMemo(() => {
    const remaining = new Set(basicRemaining)
    if (homeListing && featCatalog && hasRemainingFeatSelections) for (const character of characters ?? []) {
      if (!remaining.has(character.id) && hasRemainingFeatSelections(character, featCatalog)) remaining.add(character.id)
    }
    return remaining
  }, [basicRemaining, characters, featCatalog, hasRemainingFeatSelections, settings, homeListing])
  const classArchetypeName = useMemo(() => characterListHelpers && ((character: Character) => {
    const archetype = characterListHelpers.selectedClassArchetype(character, entries ?? NO_ENTRIES)
    return archetype ? `${archetype.className} (${archetype.name})` : undefined
  }), [characterListHelpers, entries])
  const sortedCharacters = useMemo(() => filterCharacters(homeListing ? characters ?? [] : [], characterFilters, classArchetypeName ?? undefined)
    .filter(character => characterSystem === 'both' || character.systems.includes(characterSystem))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })),
  [characters, characterFilters, characterSystem, homeListing, classArchetypeName])

  const newCharacter = async () => {
    const name = window.prompt('Character name?')?.trim()
    if (!name) return
    const id = newId()
    await db.characters.put({
      id, systems: enabled, name, level: 1,
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      boosts: {}, feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [],
      updatedAt: Date.now(),
    })
    setCatalogRetry(value => value + 1)
    openCharacter(id)
  }

  const openWorkspace = (next: 'adventures' | 'characters' | 'homebrew') => {
    try {
      if (window.history.state?.pfWorkspace !== next || window.history.state?.pfChar || window.history.state?.pfDraft)
        window.history.pushState({ pfWorkspace: next, ...(next === 'adventures' ? { pfEncounter: true } : {}) }, '')
      applyCharacter(null)
      setDraft(null)
      setWorkspace(next)
    } catch (error) { setNavigationError(`Could not open workspace: ${error instanceof Error ? error.message : String(error)}`) }
  }
  return (
    <main>
      <header className="top-bar">
        <h1>PF2E Tools</h1>
        <div className="top-actions">
          <nav className="workspace-tabs" aria-label="Workspaces">
            {(['adventures', 'characters', 'homebrew'] as const).map(next => <button key={next} type="button"
              aria-pressed={workspace === next} onClick={() => openWorkspace(next)}>
              {next === 'adventures' ? 'Adventures' : next === 'characters' ? 'Characters' : 'Homebrew'}</button>)}
          </nav>
          <button type="button" disabled={refreshing} title="Refresh app and check for updates" onClick={async () => {
            setRefreshing(true)
            setRefreshError('')
            try {
              await refreshApp()
            } catch (error) {
              setRefreshError(`Refresh failed: ${error instanceof Error ? error.message : String(error)}`)
              setRefreshing(false)
            }
          }}>{refreshing ? 'Refreshing...' : 'Refresh'}</button>
          <button type="button" className="gear-button" title="House rules" aria-label="Rules" aria-controls="homebrew-rules"
            aria-expanded={workspace === 'homebrew' && !editingId && rulesOpen} onClick={() => {
              openWorkspace('homebrew')
              setHomebrewSearch('')
              setHomeSection('homebrew', true)
              setRulesOpen(true)
              requestAnimationFrame(() => document.getElementById('homebrew-rules')?.scrollIntoView({ block: 'start' }))
            }}><GearIcon /></button>
          {supabase && (
            <div className="account">
              <button type="button" className="gear-button" title={user ? `Account (${user.email ?? user.id})` : 'Sign in'} aria-label="Account"
                aria-expanded={showAccount} onClick={() => setShowAccount((v) => !v)}><AccountIcon /></button>
              {showAccount && (
                <div className="account-menu col" role="menu">
                  {user
                    ? (
                      <>
                        <small>{user.email ?? user.id}</small>
                        <button onClick={async () => {
                          setShowAccount(false)
                          try { await signOut(); setAuthError('') } catch (e) { setAuthError(String(e)) }
                        }}>Sign out</button>
                      </>
                    )
                    : (
                      <>
                        <button onClick={async () => {
                          setShowAccount(false); setAuthError('')
                          try { await signInWithGitHub() } catch (e) { setAuthError(String(e)) }
                        }}>Sign in with GitHub</button>
                      </>
                    )}
                </div>
              )}
            </div>
          )}
        </div>
      </header>
      {authError && <p role="alert">Sign-in error: {authError}</p>}
      {refreshError && <p role="alert">{refreshError}</p>}
      {navigationError && <p role="alert">{navigationError}</p>}
      {sectionError && <p role="alert">{sectionError}</p>}
      {(status || !supabase) && <small>{status || 'Set VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY to enable sync'}</small>}
      {draft && catalogError && <p role="alert">{catalogError} <button type="button" onClick={() => setCatalogRetry(value => value + 1)}>Retry</button></p>}
      {encountersOpen && <Suspense fallback={<p role="status">Loading adventures...</p>}>
        <EncounterManager characters={characters ?? []} onClose={() => openWorkspace('characters')} />
      </Suspense>}

      {draft && (
        <form className="col" onSubmit={async (e) => { e.preventDefault(); await saveEntry(draft); closeDraft() }}>
          <div className="row">
            {SYSTEMS.map((s) => (
              <label key={s.id}>
                <input type="checkbox" checked={draft.systems.includes(s.id)}
                  onChange={() => setDraft({ ...draft, systems: toggle(draft.systems, s.id) })} />
                {s.label}
              </label>
            ))}
          </div>
          <select value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as EntryKind })}>
            {[...KINDS].sort((a, b) => a.localeCompare(b)).map((k) => <option key={k}>{k}</option>)}
          </select>
          <input required placeholder="Name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          <input type="number" min={0} max={20} value={draft.level} onChange={(e) => setDraft({ ...draft, level: +e.target.value })} />
          <input placeholder="Traits (comma separated)" value={draft.traits.join(', ')}
            onChange={(e) => setDraft({ ...draft, traits: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })} />
          <textarea placeholder="Description" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
          {draft.kind === 'feat' && <label>
            <input type="checkbox" checked={draft.data.repeatable === true}
              onChange={(e) => setDraft({ ...draft, data: { ...draft.data, repeatable: e.target.checked } })} /> Repeatable feat
          </label>}
          <Suspense fallback={null}><EffectsEditor effects={draft.effects} onChange={(effects) => setDraft({ ...draft, effects })} /></Suspense>
          {(draft.kind === 'armor' || draft.kind === 'weapon') && (
            <select value={String(draft.data[draft.kind === 'weapon' ? 'weapon_group' : 'armor_group']
              ?? entries?.find(group => group.id === draft.data.group)?.name ?? '')}
              onChange={(e) => {
                const data = { ...draft.data }
                delete data.group
                data[draft.kind === 'weapon' ? 'weapon_group' : 'armor_group'] = e.target.value
                setDraft({ ...draft, data })
              }}>
              <option value="">No {draft.kind} group</option>
              {entries?.filter((g) => g.kind === `${draft.kind}Group`).sort((a, b) => a.name.localeCompare(b.name)).map((g) => <option key={g.id} value={g.name}>{g.name}</option>)}
            </select>
          )}
          <div className="row">
            <button disabled={!draft.systems.length}>Save</button>
            <button type="button" onClick={closeDraft}>Cancel</button>
          </div>
        </form>
      )}

      {editingCharacter && ((!neededKey || catalogReady === requestKey) && catalog?.key === catalogReady && catalog.full
        ? <Suspense fallback={null}><CharacterBuilder character={editingCharacter} catalog={entries ?? NO_ENTRIES} deityLores={deityLores} onClose={closeCharacter} /></Suspense>
        : <div role="status">
          {catalogError ? <><p>{catalogError}</p><button type="button" onClick={() => setCatalogRetry(value => value + 1)}>Retry</button></>
            : <p>Loading character content...</p>}
          <button type="button" onClick={() => openCharacter(null)}>Back to characters</button>
        </div>)}
      {editingId && !loadedEditing && <p role="status">Loading character...</p>}

      {!editingId && workspace === 'characters' && <>
      <div className="home-section-heading">
        <h2><button type="button" className="home-section-toggle" aria-expanded={homeSections.characters}
          aria-controls="home-characters" onClick={() => setHomeSection('characters', !homeSections.characters)}>Characters</button></h2>
        <button type="button" className="icon-button" title="New character" aria-label="New character" onClick={newCharacter}>
          <AddIcon />
        </button>
        <div className="character-filter-controls">
          <GearSystemFilter label="Filter characters by system" allLabel="All Systems" value={characterSystem} onChange={setCharacterSystem} />
          <CharacterFilters characters={characters ?? []} entries={entries ?? NO_ENTRIES} filters={characterFilters}
            classArchetypeName={classArchetypeName ?? undefined} onChange={setCharacterFilters} />
        </div>
      </div>
      <div id="home-characters" hidden={!homeSections.characters}>
      {characters && (characterFilters.ancestry || characterFilters.className || characterSystem !== 'both') && !sortedCharacters.length
        && <p role="status">No matching characters.</p>}
      <ul className="character-list">
        {sortedCharacters.map((c) => (
          <li className="character-row" key={c.id}>
              <span><b>{c.name}{remainingFeats.has(c.id) && <span title="Feat selections remaining" aria-label="Feat selections remaining"> *</span>}</b>
                {characterListHelpers && <> - {characterListHelpers.characterSummary(c, entries ?? [])}</>}</span>
            <span className="character-actions">
              <button type="button" className="icon-button" title="Edit character" aria-label={`Edit ${c.name}`}
                onPointerEnter={() => void loadCharacterBuilder()} onFocus={() => void loadCharacterBuilder()}
                onClick={() => { setCatalogRetry(value => value + 1); openCharacter(c.id) }}><EditIcon /></button>
              <button type="button" className="icon-button" title="Delete character" aria-label={`Delete ${c.name}`}
                onClick={() => confirmRemoval(`character "${c.name}" and all its saved options`, () => {
                  void db.characters.put({ ...c, deleted: true, updatedAt: Date.now() }).catch((error: unknown) =>
                    setStatus(`Could not delete character: ${error instanceof Error ? error.message : String(error)}`))
                })}><DeleteIcon /></button>
            </span>
          </li>
        ))}
      </ul>
      </div>
      </>}
      {!editingId && !draft && workspace === 'homebrew' && <>
      <div className="home-section-heading">
        <h2><button type="button" className="home-section-toggle" aria-expanded={homeSections.homebrew}
          aria-controls="home-homebrew" onClick={() => setHomeSection('homebrew', !homeSections.homebrew)}>Homebrew Content ({homebrew.length})</button></h2>
        <button type="button" onClick={() => { setCatalogRetry(value => value + 1); openDraft(blank(enabled)) }}>Add homebrew</button>
        <GearSystemFilter label="Filter homebrew by system" allLabel="All Systems" value={homebrewSystem} onChange={setHomebrewSystem} />
      </div>
      <div id="home-homebrew" hidden={!homeSections.homebrew}>
      <label className="homebrew-search">Search homebrew
        <input type="search" value={homebrewSearch} onChange={event => setHomebrewSearch(event.target.value)} />
      </label>
      <Suspense fallback={null}><HomebrewList entries={entries ?? NO_ENTRIES} search={homebrewSearch} system={homebrewSystem} rulesOpen={rulesOpen} onRulesToggle={setRulesOpen}
        onEdit={entry => { setCatalogRetry(value => value + 1); openDraft(entry) }} onDelete={(id) => {
        void removeEntry(id).catch((error: unknown) =>
          setStatus(`Could not delete homebrew: ${error instanceof Error ? error.message : String(error)}`))
      }} /></Suspense>
      </div>
      </>}
    </main>
  )
}
