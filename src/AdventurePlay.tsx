import { useEffect, useMemo, useState } from 'react'
import { newId } from './db'
import { confirmRemoval } from './confirmRemoval'
import type { Adventure, AdventureChoice } from './adventures'
import type { Character } from './types'
import type { Encounter } from './encounters'
import {
  addAdventureJournal, beginAdventureSession, buildAdventureGmRequest, finishAdventureGmTurn,
  queueAdventureGmTurn, requireAdventureSession, setAdventureSource, setAdventureLocationCompleted,
  activeAdventureScene, selectAdventureScene, takeAdventureChoice,
  adventureSceneNeighbors, moveAdventureScene,
  orderedAdventureScenes,
  setAdventureObjectiveCompleted,
} from './adventureSession'
import type { AdventureGmRequest } from './adventureGmProtocol'

type Change = (transform: (adventure: Adventure) => Adventure) => Promise<boolean>
export function AdventurePlay({ adventure, characters, sourceText, onChange, onPage, encounters, onOpenEncounter }: {
  adventure: Adventure; characters: Pick<Character, 'id' | 'name' | 'level'>[]; sourceText: string; onChange: Change; onPage: (page: number) => void
  encounters: Encounter[]; onOpenEncounter: (id: string) => void
}) {
  const session = adventure.session
  const hasSession = Boolean(session)
  const [action, setAction] = useState('')
  const [kind, setKind] = useState<'player' | 'note'>('player')
  const [partyId, setPartyId] = useState('')
  const [modifier, setModifier] = useState('0')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [gmAvailable, setGmAvailable] = useState(false)
  const [gmStatus, setGmStatus] = useState('')
  const [check, setCheck] = useState(0)
  const [visibleEntries, setVisibleEntries] = useState(50)
  const [aiOpen, setAiOpen] = useState(false)
  const [choosing, setChoosing] = useState(false)
  const [pendingCheck, setPendingCheck] = useState<{
    id: string; sceneId: string; choiceId: string; statistic: string; die: number; modifier: number; choice: AdventureChoice
  }>()
  const scene = activeAdventureScene(adventure)
  const neighbors = useMemo(() => adventureSceneNeighbors(adventure), [adventure])
  const orderedScenes = useMemo(() => orderedAdventureScenes(adventure.bookmarks), [adventure.bookmarks])
  const pageScenes = adventure.bookmarks.filter(bookmark => bookmark.page === adventure.currentPage)
  useEffect(() => {
    if (!hasSession || !aiOpen) return
    let live = true
    void import('./adventureGm').then(module => module.adventureGmStatus()).then(available => {
      if (live) {
        setGmAvailable(available)
        setGmStatus(available ? 'AI GM ready' : 'AI GM unavailable: server-side OpenAI key is not configured.')
      }
    }).catch(error => {
      if (live) { setGmAvailable(false); setGmStatus(error instanceof Error ? error.message : String(error)) }
    })
    return () => { live = false }
  }, [hasSession, aiOpen, check])
  const generate = async (request: AdventureGmRequest) => {
    if (!session?.gmConsent) { setError('Allow AI sharing before requesting a GM turn.'); return }
    setBusy(true)
    setError('')
    try {
      const { requestAdventureGmTurn } = await import('./adventureGm')
      const reply = await requestAdventureGmTurn(request)
      await onChange(value => finishAdventureGmTurn(value, request.requestId, reply))
    } catch (error) { setError(`GM turn failed: ${error instanceof Error ? error.message : String(error)}. Pending turn remains saved.`) }
    finally { setBusy(false) }
  }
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
            disabled={!neighbors[direction] || busy || choosing || Boolean(pendingCheck)} onClick={async () => {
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
            {bookmark.choices.map(choice => <button key={choice.id} type="button"
              disabled={busy || choosing || Boolean(pendingCheck && (pendingCheck.sceneId !== bookmark.id || pendingCheck.choiceId !== choice.id))}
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
              }}>{choice.check ? `${pendingCheck?.choiceId === choice.id ? 'Retry' : 'Roll'} ${choice.check.statistic} (DC ${choice.check.dc})`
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
            <p role="status">Unsaved {pendingCheck.statistic} roll: d20 [{pendingCheck.die}]
              {' '}{pendingCheck.modifier < 0 ? '-' : '+'} {Math.abs(pendingCheck.modifier)}. Retry the choice to save this roll.</p>
            <button type="button" disabled={choosing} onClick={() => confirmRemoval('the unsaved check roll', () => setPendingCheck(undefined))}>
              Discard unsaved roll</button>
          </div>}
          <ol className="adventure-journal">
            {session.journal.slice(-visibleEntries).map(entry => <li key={entry.id}>
              <div><strong>{{ player: 'Player', gm: 'GM', note: 'Note', roll: 'Roll' }[entry.kind]}</strong>
                <button type="button" onClick={() => onPage(entry.page)}>PDF page {entry.page}</button>
                <time dateTime={new Date(entry.createdAt).toISOString()}>{new Date(entry.createdAt).toLocaleTimeString()}</time>
              </div>
              <p>{entry.text}</p>
            </li>)}
          </ol>
          {session.journal.length > visibleEntries && <button type="button" onClick={() => setVisibleEntries(value => value + 50)}>Show older entries</button>}
          <div className="adventure-play-actions" aria-label="Adventure question and action prompts">
            {[
              ['Look around', 'I look around.'],
              ['Investigate', 'I investigate the current location.'],
              ['Ask about this place', 'What can you tell me about this place?'],
              ['Ask about dangers', 'What dangers should we know about?'],
            ].map(([label, prompt]) => <button key={label} type="button" disabled={busy || choosing} onClick={() => {
              const text = action.trim() ? `${action}\n${prompt}` : prompt
              if (text.length > 2000) { setError('Action must be 2,000 characters or fewer.'); return }
              setError('')
              setKind('player')
              setAction(text)
            }}>{label}</button>)}
          </div>
          <form onSubmit={async event => {
            event.preventDefault()
            const text = action, id = newId()
            if (await onChange(value => addAdventureJournal(value, { id, kind, text, page: adventure.currentPage, createdAt: Date.now() })))
              setAction(current => current === text ? '' : current)
          }}>
            <label>Entry type<select value={kind} onChange={event => setKind(event.target.value === 'note' ? 'note' : 'player')}>
              <option value="player">Player action</option><option value="note">GM / session note</option>
            </select></label>
            <label>Adventure action or note<textarea required maxLength={2000} value={action} onChange={event => setAction(event.target.value)} /></label>
            <div className="adventure-play-actions">
              <button disabled={busy}>Record entry</button>
              {aiOpen && <button type="button" disabled={busy || !gmAvailable || !session.gmConsent || Boolean(session.pending) || !action.trim()}
                onClick={async () => {
                  setError('')
                  try {
                    const request = buildAdventureGmRequest(adventure, newId(), action, characters.filter(character => session.partyIds.includes(character.id))
                      .map(character => ({ name: character.name, level: character.level })))
                    if (await onChange(value => queueAdventureGmTurn(value, request))) {
                      setAction(current => current === request.action ? '' : current)
                      await generate(request)
                    }
                  } catch (error) { setError(error instanceof Error ? error.message : String(error)) }
                }}>{busy ? 'GM thinking...' : 'Ask AI GM'}</button>}
            </div>
          </form>
          {session.pending && <div className="adventure-pending">
            <p role="status">GM turn pending for PDF page {session.pending.page}. The player action is saved.</p>
            <button type="button" disabled={busy || !gmAvailable || !session.gmConsent}
              onClick={() => { if (session.pending) void generate(session.pending) }}>Retry pending turn</button>
            <button type="button" disabled={busy} onClick={() => confirmRemoval('the pending GM turn (the player journal entry will remain)', () =>
              void onChange(value => {
                const next = { ...requireAdventureSession(value) }
                delete next.pending
                return { ...value, session: next }
              }))}>Discard pending turn</button>
          </div>}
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
              {objective.sceneId && <button type="button" disabled={busy || choosing || Boolean(pendingCheck)}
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
          <ol className="adventure-route" aria-label="Adventure scene overview">
          {orderedScenes.map(bookmark => <li key={bookmark.id}>
            <button type="button" disabled={busy || choosing || Boolean(pendingCheck)} aria-current={scene?.id === bookmark.id ? 'step' : undefined}
              onClick={() => void onChange(value => selectAdventureScene(value, bookmark.id))}>{bookmark.label} (p. {bookmark.page})</button>
            <label className="adventure-play-location">
            <input type="checkbox" checked={session.completedLocations.includes(bookmark.id)} onChange={event => {
              const completed = event.target.checked
              void onChange(value => setAdventureLocationCompleted(value, bookmark.id, completed))
            }} />Complete {bookmark.label}
          </label></li>)}
          </ol>
          <h4>Roll check</h4>
          <label>Check modifier<input type="number" min={-100} max={100} step={1} value={modifier} onChange={event => setModifier(event.target.value)} /></label>
          <button type="button" onClick={() => {
            const bonus = Number(modifier), roll = Math.floor(Math.random() * 20) + 1
            void onChange(value => {
              if (!Number.isInteger(bonus) || bonus < -100 || bonus > 100) throw new Error('Check modifier must be an integer between -100 and 100.')
              return addAdventureJournal(value, { id: newId(), kind: 'roll', page: adventure.currentPage, createdAt: Date.now(),
                text: `d20 [${roll}] ${bonus < 0 ? '-' : '+'} ${Math.abs(bonus)} = ${roll + bonus}` })
            })
          }}>Roll d20</button>
          <details className="adventure-ai" open={aiOpen} onToggle={event => setAiOpen(event.currentTarget.open)}>
          <summary>AI GM (optional)</summary>
          <p role="status">{gmStatus || 'Checking AI GM...'}</p>
          <button type="button" onClick={() => setCheck(value => value + 1)}>Check AI GM</button>
          <label className="adventure-ai-consent"><input type="checkbox" checked={session.gmConsent} onChange={event => {
            const gmConsent = event.target.checked
            void onChange(value => ({ ...value, session: { ...requireAdventureSession(value), gmConsent } }))
          }} />Allow chosen excerpt, party names/levels, and recent journal to be sent to Supabase/OpenAI for AI turns. GM replies are cached privately on Supabase.</label>
          <button type="button" disabled={!adventure.canCopy || !sourceText.trim()} onClick={() =>
            void onChange(value => setAdventureSource(value, adventure.currentPage, sourceText))}>Use selected / current page text for GM</button>
          {session.source && <p>GM source: PDF page {session.source.page}, {session.source.text.length} characters</p>}
          </details>
        </aside>
      </div>
    </>}
  </details>
}
