import { useMemo, useRef, useState } from 'react'
import { newId } from './db'
import { confirmRemoval } from './confirmRemoval'
import type { Adventure, AdventureChoice } from './adventures'
import type { Character } from './types'
import type { Encounter } from './encounters'
import {
  addAdventureJournal, beginAdventureSession,
  requireAdventureSession, setAdventureLocationCompleted,
  activeAdventureScene, selectAdventureScene, takeAdventureChoice,
  adventureSceneNeighbors, moveAdventureScene,
  orderedAdventureScenes,
  setAdventureObjectiveCompleted,
  adventureChoiceAvailable,
} from './adventureSession'

type Change = (transform: (adventure: Adventure) => Adventure) => Promise<boolean>
type JournalDraft = { text: string; kind: 'player' | 'note' }
function AdventureJournalComposer({ sceneId, page, disabled, onChange }: {
  sceneId?: string; page: number; disabled: boolean; onChange: Change
}) {
  const [drafts, setDrafts] = useState<Record<string, JournalDraft>>({})
  const [recording, setRecording] = useState(false)
  const [error, setError] = useState('')
  const saving = useRef(false)
  const key = sceneId ? `scene:${sceneId}` : `page:${page}`
  const draft = drafts[key] ?? { text: '', kind: 'player' }
  const updateDraft = (change: Partial<JournalDraft>) => setDrafts(current => ({
    ...current, [key]: { ...(current[key] ?? { text: '', kind: 'player' }), ...change },
  }))
  return <>
    <div className="adventure-play-actions" aria-label="Adventure question and action prompts">
      {[
        ['Look around', 'I look around.'],
        ['Investigate', 'I investigate the current location.'],
        ['Ask about this place', 'What can you tell me about this place?'],
        ['Ask about dangers', 'What dangers should we know about?'],
      ].map(([label, prompt]) => <button key={label} type="button" disabled={disabled} onClick={() => {
        const text = draft.text.trim() ? `${draft.text}\n${prompt}` : prompt
        if (text.length > 2000) { setError('Action must be 2,000 characters or fewer.'); return }
        setError('')
        updateDraft({ text, kind: 'player' })
      }}>{label}</button>)}
    </div>
    <form aria-busy={recording} onSubmit={async event => {
      event.preventDefault()
      if (disabled || saving.current) return
      const { text, kind } = draft
      const id = newId()
      saving.current = true
      setRecording(true)
      setError('')
      try {
        if (await onChange(value => addAdventureJournal(value, { id, kind, text, page, createdAt: Date.now(),
          ...(sceneId ? { sceneId } : {}) })))
          setDrafts(current => current[key]?.text === text && current[key]?.kind === kind
            ? { ...current, [key]: { text: '', kind } } : current)
      } finally {
        saving.current = false
        setRecording(false)
      }
    }}>
      <label>Entry type<select value={draft.kind} onChange={event =>
        updateDraft({ kind: event.target.value === 'note' ? 'note' : 'player' })}>
        <option value="player">Player action</option><option value="note">GM / session note</option>
      </select></label>
      <label>Adventure action or note<textarea required maxLength={2000} value={draft.text}
        onChange={event => updateDraft({ text: event.target.value })} /></label>
      <div className="adventure-play-actions">
        <button disabled={disabled || recording || !draft.text.trim()}>Record entry</button>
      </div>
    </form>
    {error && <p role="alert">{error}</p>}
  </>
}
export function AdventurePlay({ adventure, characters, onChange, onPage, encounters, onOpenEncounter }: {
  adventure: Adventure; characters: Pick<Character, 'id' | 'name' | 'level'>[]; onChange: Change; onPage: (page: number) => void
  encounters: Encounter[]; onOpenEncounter: (id: string) => void
}) {
  const session = adventure.session
  const hasSession = Boolean(session)
  const [partyId, setPartyId] = useState('')
  const [modifier, setModifier] = useState('0')
  const [error, setError] = useState('')
  const [visibleEntries, setVisibleEntries] = useState(50)
  const [locationSearch, setLocationSearch] = useState('')
  const [visibleLocations, setVisibleLocations] = useState(50)
  const [choosing, setChoosing] = useState(false)
  const [pendingCheck, setPendingCheck] = useState<{
    id: string; sceneId: string; choiceId: string; statistic: string; die: number; modifier: number; choice: AdventureChoice
  }>()
  const scene = activeAdventureScene(adventure)
  const neighbors = useMemo(() => adventureSceneNeighbors(adventure), [adventure])
  const orderedScenes = useMemo(() => orderedAdventureScenes(adventure.bookmarks), [adventure.bookmarks])
  const scenesById = useMemo(() => new Map(adventure.bookmarks.map(bookmark => [bookmark.id, bookmark])), [adventure.bookmarks])
  const matchingScenes = useMemo(() => {
    const search = locationSearch.trim().toLocaleLowerCase()
    return search ? orderedScenes.filter(scene => scene.label.toLocaleLowerCase().includes(search)) : orderedScenes
  }, [orderedScenes, locationSearch])
  const pageScenes = adventure.bookmarks.filter(bookmark => bookmark.page === adventure.currentPage)
  return <details className="adventure-play" open={hasSession}>
    <summary>Play adventure{session ? ` - ${session.journal.length} journal entries` : ''}</summary>
    {!session ? <button type="button" onClick={() => void onChange(beginAdventureSession)}>Start saved adventure session</button> : <>
      <div className="adventure-play-heading">
        <strong>{adventure.status === 'completed' ? 'Adventure completed' : 'Adventure in progress'}</strong>
        <span>{session.completedLocations.length} / {adventure.bookmarks.length} locations completed</span>
        <button type="button" onClick={() => void onChange(value => ({ ...value,
          status: value.status === 'completed' ? 'in-progress' : 'completed' }))}>
          {adventure.status === 'completed' ? 'Resume adventure' : 'Finish adventure'}
        </button>
        <button type="button" onClick={() => {
          setError('')
          try {
            const text = [`${adventure.title} - adventure journal`, ...session.journal.map(entry =>
              `${new Date(entry.createdAt).toLocaleString()} | ${entry.kind} | PDF page ${entry.page}\n${entry.text}`)].join('\n\n')
            const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
            const link = document.createElement('a')
            link.href = url; link.download = 'adventure-journal.txt'; link.click()
            setTimeout(() => URL.revokeObjectURL(url), 1000)
          } catch (error) { setError(`Could not download journal: ${error instanceof Error ? error.message : String(error)}`) }
        }}>Download journal</button>
      </div>
      {scene && <section
        className="adventure-scenes" aria-label="Current adventure scenes">
        {pageScenes.length > 1 && <label>Current scene<select value={scene.id} disabled={choosing || Boolean(pendingCheck)} onChange={event => {
          const id = event.target.value
          void onChange(value => selectAdventureScene(value, id))
        }}>{pageScenes.map(bookmark => <option key={bookmark.id} value={bookmark.id}>{bookmark.label}</option>)}</select></label>}
        <div className="adventure-play-actions" aria-label="Saved scene navigation">
          {(['previous', 'next'] as const).map(direction => <button key={direction} type="button"
            disabled={!neighbors[direction] || choosing || Boolean(pendingCheck)} onClick={async () => {
              const id = scene.id
              setChoosing(true)
              try { await onChange(value => moveAdventureScene(value, id, direction)) }
              finally { setChoosing(false) }
            }}>{direction === 'previous' ? 'Previous saved scene' : 'Next saved scene'}</button>)}
        </div>
        {[scene].map(bookmark => <article key={bookmark.id}>
          <h4>{bookmark.label}</h4>
          {bookmark.prompt && <p className="adventure-scene-prompt">{bookmark.prompt}</p>}
          {bookmark.notes && <details><summary>GM notes for {bookmark.label}</summary><p>{bookmark.notes}</p></details>}
          {!!bookmark.choices?.length && <div className="adventure-play-actions" aria-label={`Choices for ${bookmark.label}`}>
            {bookmark.choices.filter(choice => adventureChoiceAvailable(adventure, choice)).map(choice => <button key={choice.id} type="button"
              disabled={choosing || Boolean(pendingCheck && (pendingCheck.sceneId !== bookmark.id || pendingCheck.choiceId !== choice.id))}
              onClick={async () => {
                const bonus = Number(modifier)
                if (choice.check && !pendingCheck && (!Number.isInteger(bonus) || bonus < -100 || bonus > 100)) {
                  setError('Check modifier must be an integer between -100 and 100.'); return
                }
                setError('')
                const pending = choice.check ? pendingCheck ?? { id: newId(), sceneId: bookmark.id, choiceId: choice.id,
                  statistic: choice.check.statistic, die: Math.floor(Math.random() * 20) + 1, modifier: bonus, choice } : undefined
                const id = pending?.id ?? newId()
                const roll = pending ? { die: pending.die, modifier: pending.modifier } : undefined
                if (pending) setPendingCheck(pending)
                setChoosing(true)
                try {
                  if (await onChange(value => takeAdventureChoice(value, bookmark.id, choice.id, id, roll, pending?.choice)))
                    setPendingCheck(current => current?.id === id ? undefined : current)
                }
                finally { setChoosing(false) }
              }}>{choice.check ? `${pendingCheck?.choiceId === choice.id ? 'Retry' : 'Roll'} ${choice.check.secret ? 'secret ' : ''}${choice.check.statistic}${choice.check.secret ? '' : ` (DC ${choice.check.dc})`}`
                : choice.kind === 'question' ? 'Ask' : 'Do'}: {choice.label}</button>)}
          </div>}
          <label className="adventure-play-location"><input type="checkbox"
            checked={session.completedLocations.includes(bookmark.id)}
            onChange={event => {
              const completed = event.target.checked
              void onChange(value => setAdventureLocationCompleted(value, bookmark.id, completed))
            }} />Complete {bookmark.label}</label>
        </article>)}
        {encounters.filter(encounter => encounter.adventure?.page === adventure.currentPage).map(encounter =>
          <button key={encounter.id} type="button" onClick={() => onOpenEncounter(encounter.id)}>Open {encounter.name}</button>)}
      </section>}
      <div className="adventure-play-layout">
        <section aria-label="Adventure session journal">
          {pendingCheck && <div className="adventure-pending">
            {pendingCheck.choice.check?.secret ? <details><summary>Unsaved secret roll (GM)</summary>
              <p>d20 [{pendingCheck.die}] {pendingCheck.modifier < 0 ? '-' : '+'} {Math.abs(pendingCheck.modifier)}</p>
            </details> : <p role="status">Unsaved {pendingCheck.statistic} roll: d20 [{pendingCheck.die}]
              {' '}{pendingCheck.modifier < 0 ? '-' : '+'} {Math.abs(pendingCheck.modifier)}. Retry the choice to save this roll.</p>}
            <button type="button" disabled={choosing} onClick={() => confirmRemoval('the unsaved check roll', () => setPendingCheck(undefined))}>
              Discard unsaved roll</button>
          </div>}
          <ol className="adventure-journal">
            {session.journal.slice(-visibleEntries).map(entry => {
              const source = scenesById.get(entry.sceneId ?? entry.check?.sceneId ?? '')
              return <li key={entry.id}>
                <div><strong>{{ player: 'Player', gm: 'GM', note: 'Note', roll: 'Roll' }[entry.kind]}</strong>
                  <button type="button" disabled={choosing || Boolean(pendingCheck)}
                    aria-label={source ? `Return to ${source.label} (PDF page ${source.page})` : undefined}
                    onClick={() => {
                      if (source) void onChange(value => selectAdventureScene(value, source.id))
                      else onPage(entry.page)
                    }}>{source ? `${source.label} - p. ${source.page}` : `PDF page ${entry.page}`}</button>
                  <time dateTime={new Date(entry.createdAt).toISOString()}>{new Date(entry.createdAt).toLocaleTimeString()}</time>
                </div>
                {entry.secret ? <details><summary>Secret check (GM)</summary><p>{entry.text}</p></details> : <p>{entry.text}</p>}
              </li>
            })}
          </ol>
          {session.journal.length > visibleEntries && <button type="button" onClick={() => setVisibleEntries(value => value + 50)}>Show older entries</button>}
          <AdventureJournalComposer sceneId={scene?.id} page={adventure.currentPage}
            disabled={choosing} onChange={onChange} />
          {error && <p role="alert">{error}</p>}
        </section>
        <aside className="adventure-play-tools" aria-label="Adventure play controls">
          {!!adventure.objectives?.length && <section aria-label="Adventure quest log" className="adventure-quest-log">
            <h4>Objectives</h4>
            <p>{adventure.objectives.filter(objective => session.completedObjectives?.includes(objective.id)).length}
              {' / '}{adventure.objectives.length} completed</p>
            <ul>{adventure.objectives.map(objective => <li key={objective.id}>
              <label className="adventure-play-location"><input type="checkbox"
                checked={session.completedObjectives?.includes(objective.id) ?? false}
                onChange={event => {
                  const completed = event.target.checked
                  void onChange(value => setAdventureObjectiveCompleted(value, objective.id, completed))
                }} />Complete objective {objective.title}</label>
              {objective.notes && <details><summary>Objective notes: {objective.title}</summary><p>{objective.notes}</p></details>}
              {objective.sceneId && <button type="button" disabled={choosing || Boolean(pendingCheck)}
                onClick={() => void onChange(value => selectAdventureScene(value, objective.sceneId ?? ''))}>Go to objective scene: {objective.title}</button>}
            </li>)}</ul>
          </section>}
          <h4>Party</h4>
          <label>Party character<select value={partyId} onChange={event => setPartyId(event.target.value)}>
            <option value="">Select character</option>
            {characters.filter(character => !session.partyIds.includes(character.id)).map(character =>
              <option key={character.id} value={character.id}>{character.name} - level {character.level}</option>)}
          </select></label>
          <button type="button" disabled={!partyId} onClick={async () => {
            if (await onChange(value => {
              const current = requireAdventureSession(value)
              if (current.partyIds.includes(partyId)) return value
              if (current.partyIds.length >= 12) throw new Error('Party is limited to 12 characters.')
              return { ...value, session: { ...current, partyIds: [...current.partyIds, partyId] } }
            })) setPartyId('')
          }}>Add to party</button>
          <ul>{session.partyIds.map(id => <li key={id}>
            <span>{characters.find(character => character.id === id)?.name ?? 'Unavailable character'}</span>
            <button type="button" onClick={() => confirmRemoval('this party member from the adventure', () =>
              void onChange(value => ({ ...value, session: { ...requireAdventureSession(value),
                partyIds: requireAdventureSession(value).partyIds.filter(partyId => partyId !== id) } })))}>Remove party member</button>
          </li>)}</ul>
          <h4>Locations</h4>
          <label>Search locations<input type="search" maxLength={200} value={locationSearch} onChange={event => {
            setLocationSearch(event.target.value); setVisibleLocations(50)
          }} /></label>
          <ol className="adventure-route" aria-label="Adventure scene overview">
          {matchingScenes.slice(0, visibleLocations).map(bookmark => <li key={bookmark.id}>
            <button type="button" disabled={choosing || Boolean(pendingCheck)} aria-current={scene?.id === bookmark.id ? 'step' : undefined}
              onClick={() => void onChange(value => selectAdventureScene(value, bookmark.id))}>{bookmark.label} (p. {bookmark.page})</button>
            <label className="adventure-play-location">
            <input type="checkbox" checked={session.completedLocations.includes(bookmark.id)} onChange={event => {
              const completed = event.target.checked
              void onChange(value => setAdventureLocationCompleted(value, bookmark.id, completed))
            }} />Complete {bookmark.label}
          </label></li>)}
          </ol>
          {matchingScenes.length > visibleLocations && <button type="button"
            onClick={() => setVisibleLocations(value => value + 50)}>Show more locations</button>}
          <h4>Roll check</h4>
          <label>Check modifier<input type="number" min={-100} max={100} step={1} value={modifier} onChange={event => setModifier(event.target.value)} /></label>
          <button type="button" onClick={() => {
            const bonus = Number(modifier), roll = Math.floor(Math.random() * 20) + 1
            void onChange(value => {
              if (!Number.isInteger(bonus) || bonus < -100 || bonus > 100) throw new Error('Check modifier must be an integer between -100 and 100.')
              return addAdventureJournal(value, { id: newId(), kind: 'roll', page: adventure.currentPage, createdAt: Date.now(),
                ...(scene ? { sceneId: scene.id } : {}),
                text: `d20 [${roll}] ${bonus < 0 ? '-' : '+'} ${Math.abs(bonus)} = ${roll + bonus}` })
            })
          }}>Roll d20</button>
        </aside>
      </div>
    </>}
  </details>
}
