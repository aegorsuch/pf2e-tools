import { lazy, memo, Suspense, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, newId } from './db'
import { confirmRemoval } from './confirmRemoval'
import type { Character } from './types'
import {
  applyEncounterDamage, createEncounter, gridDistance, healEncounterCombatant, initiativeOrder,
  moveEncounterToken, nextEncounterTurn, removeEncounterCombatant, resizeEncounterMap,
  startEncounter, updateEncounterCombatant,
  type Encounter, type EncounterCombatant, type EncounterSide, type GridPosition,
} from './encounters'
import './EncounterManager.css'
import type { AdventureFocus } from './AdventureWorkspace'
import { adventureIdFromHistory } from './adventureSession'

const AdventureWorkspace = lazy(() => import('./AdventureWorkspace').then(module => ({ default: module.AdventureWorkspace })))

type ChangeEncounter = (change: (encounter: Encounter) => Encounter) => Promise<void>
type SaveEncounter = (change: (encounter: Encounter) => Encounter) => Promise<boolean>
const errorMessage = (error: unknown) => error instanceof Error ? error.message : String(error)

export function EncounterManager({ characters, onClose }: { characters: Character[]; onClose: () => void }) {
  const [selectedId, setSelectedId] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)
  const [adventureId, setAdventureId] = useState(() => adventureIdFromHistory(window.history.state))
  const [view, setView] = useState<'encounters' | 'adventures'>(adventureId ? 'adventures' : 'encounters')
  const [adventureFocus, setAdventureFocus] = useState<AdventureFocus>()
  const rememberAdventure = useCallback((id: string) => {
    try {
      window.history.replaceState({ ...window.history.state, pfAdventureId: id || undefined }, '')
      setAdventureId(id || undefined)
    } catch (error) { setError(`Could not save adventure navigation: ${errorMessage(error)}`) }
  }, [])
  const openEncounter = useCallback((id: string) => { rememberAdventure(''); setSelectedId(id); setView('encounters') }, [rememberAdventure])
  const openAdventure = useCallback((id: string, page: number) => {
    rememberAdventure(id); setAdventureFocus({ id, page }); setView('adventures')
  }, [rememberAdventure])
  const result = useLiveQuery(async () => {
    if (view !== 'encounters') return undefined
    try {
      return { encounters: await db.encounters.orderBy('updatedAt').reverse().toArray(), error: '' }
    } catch (error) {
      return { encounters: null, error: `Could not load encounters: ${errorMessage(error)}` }
    }
  }, [view])
  const encounters = result?.encounters
  const selected = encounters?.find(encounter => encounter.id === selectedId)
  const change: ChangeEncounter = useCallback(async transform => {
    setError('')
    await db.transaction('rw', db.encounters, async () => {
      const latest = await db.encounters.get(selectedId)
      if (!latest) throw new Error('The encounter is no longer available.')
      const next = transform(latest)
      if (next !== latest) await db.encounters.put({ ...next, updatedAt: Date.now() })
    })
  }, [selectedId])
  return <section className="encounter-manager" aria-label="Encounter manager">
    <div className="encounter-heading">
      <h2>Encounters</h2>
      <span>Saved on this device</span>
      <button type="button" onClick={onClose}>Back to characters</button>
    </div>
    <nav className="encounter-workspace-tabs" aria-label="Encounter workspace">
      <button type="button" aria-pressed={view === 'encounters'} onClick={() => { rememberAdventure(''); setView('encounters') }}>Encounter tracker</button>
      <button type="button" aria-pressed={view === 'adventures'} onClick={() => { setAdventureFocus(undefined); setView('adventures') }}>Adventures</button>
    </nav>
    {view === 'adventures' ? <Suspense fallback={<p role="status">Loading adventures...</p>}>
      {error && <p role="alert">{error}</p>}
      <AdventureWorkspace initialFocus={adventureFocus} initialId={adventureId} onSelectAdventure={rememberAdventure}
        characters={characters} onOpenEncounter={openEncounter} />
    </Suspense> : <>
    {(error || result?.error) && <p role="alert">{error || result?.error}</p>}
    {!result && <p role="status">Loading encounters...</p>}
    <div className="encounter-picker">
      <label>Encounter
        <select value={selected?.id ?? ''} onChange={event => { setSelectedId(event.target.value); setError('') }}>
          <option value="">Select encounter</option>
          {encounters?.map(encounter => <option key={encounter.id} value={encounter.id}>{encounter.name}</option>)}
        </select>
      </label>
      <form onSubmit={async event => {
        event.preventDefault()
        setError('')
        setCreating(true)
        try {
          const encounter = createEncounter(newId(), name)
          await db.encounters.add(encounter)
          setSelectedId(encounter.id)
          setName('')
        } catch (error) { setError(`Could not create encounter: ${errorMessage(error)}`) }
        finally { setCreating(false) }
      }}>
        <label>New encounter name<input required maxLength={100} value={name} onChange={event => setName(event.target.value)} /></label>
        <button disabled={creating || !encounters}>Create encounter</button>
      </form>
      {selected && <button type="button" onClick={() => confirmRemoval(`encounter "${selected.name}"`, () => {
        void db.encounters.delete(selected.id).then(() => { setSelectedId(''); setError('') })
          .catch(error => setError(`Could not remove encounter: ${errorMessage(error)}`))
      })}>Delete encounter</button>}
    </div>
    {encounters?.length === 0 && <p>No encounters yet.</p>}
    {selected && <EncounterEditor key={selected.id} encounter={selected} characters={characters} onChange={change} onOpenAdventure={openAdventure} />}
    </>}
  </section>
}

function NumberField({ label, value, min, max, onCommit }: {
  label: string; value: number | null; min?: number; max?: number; onCommit: (value: number | null) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const text = draft ?? (value === null ? '' : String(value))
  return <label>{label}<input type="number" min={min} max={max} step={1} value={text}
    onChange={event => setDraft(event.target.value)}
    onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }}
    onBlur={() => {
      if (text !== (value === null ? '' : String(value))) {
        onCommit(text === '' ? null : Number(text))
        setDraft(null)
      }
    }} /></label>
}

export const EncounterEditor = memo(function EncounterEditor({ encounter, characters, onChange, onOpenAdventure }: {
  encounter: Encounter; characters: Character[]; onChange: ChangeEncounter; onOpenAdventure?: (id: string, page: number) => void
}) {
  const [selectedId, setSelectedId] = useState('')
  const [characterId, setCharacterId] = useState('')
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState('')
  const [announcement, setAnnouncement] = useState('')
  const [combatantName, setCombatantName] = useState('')
  const [side, setSide] = useState<EncounterSide>('enemy')
  const [hp, setHp] = useState('10')
  const [ac, setAc] = useState('10')
  const [modifier, setModifier] = useState('0')
  const [speed, setSpeed] = useState('25')
  const selected = encounter.combatants.find(combatant => combatant.id === selectedId)
  const active = encounter.combatants.find(combatant => combatant.id === encounter.activeId)
  const adventure = encounter.adventure
  const order = useMemo(() => initiativeOrder({ combatants: encounter.combatants }), [encounter.combatants])
  const run: SaveEncounter = useCallback(async change => {
    setError('')
    try { await onChange(change); return true }
    catch (error) { setError(`Could not save encounter: ${errorMessage(error)}`); return false }
  }, [onChange])
  const add = (combatant: EncounterCombatant) => run(value => {
    const next = { ...value, combatants: [...value.combatants, combatant] }
    return updateEncounterCombatant(next, combatant.id, {})
  })
  return <>
    {error && <p role="alert">{error}</p>}
    <div className="encounter-turn-controls">
      <h3>{encounter.name}</h3>
      {adventure && onOpenAdventure && <button type="button" onClick={() => onOpenAdventure(adventure.id, adventure.page)}>
        Open adventure - {adventure.location} (p. {adventure.page})
      </button>}
      {encounter.started
        ? <><strong>Round {encounter.round} - {active?.name}</strong>
          <button type="button" onClick={() => void run(nextEncounterTurn)}>Next turn</button>
          <button type="button" onClick={() => void run(value => ({ ...value, started: false, activeId: null }))}>End encounter</button></>
        : <button type="button" disabled={!order.length} onClick={() => void run(startEncounter)}>Start encounter</button>}
    </div>
    <div className="encounter-layout">
      <div className="encounter-roster">
        <h3>Combatants</h3>
        <form className="encounter-character-import" onSubmit={async event => {
          event.preventDefault()
          setError('')
          setImporting(true)
          try {
            const character = characters.find(candidate => candidate.id === characterId)
            if (!character) throw new Error('Select a character.')
            const { loadRequiredCatalogs } = await import('./catalogLoading')
            if (!await loadRequiredCatalogs(character.systems, setAnnouncement, () => true))
              throw new Error('Character content did not finish loading. Try again.')
            const entries = await db.content.filter(entry => !entry.deleted
              && entry.systems.some(system => character.systems.includes(system))).toArray()
            const { defenseSummary, speed } = await import('./builder')
            const stats = defenseSummary(character, entries)
            if (!character.ancestry || !character.className || stats.hp < 1)
              throw new Error('Complete the character ancestry and class before importing.')
            const id = newId()
            const saved = await add({ id, characterId: character.id, name: character.name, side: 'party',
              initiative: null, initiativeModifier: stats.perception, hp: stats.hp, maxHp: stats.hp,
              temporaryHp: 0, ac: stats.ac, speed: speed(character, entries),
              conditions: Object.entries(character.conditions ?? {}).filter(([, value]) => !!value)
                .map(([name, value]) => `${name} ${value}`).join(', '), position: null })
            if (saved) setSelectedId(id)
          } catch (error) { setError(`Could not import character: ${errorMessage(error)}`) }
          finally { setImporting(false) }
        }}>
          <label>Character<select required value={characterId} onChange={event => setCharacterId(event.target.value)}>
            <option value="">Select character</option>
            {characters.map(character => <option key={character.id} value={character.id}>{character.name}</option>)}
          </select></label>
          <button disabled={importing || !characterId}>{importing ? 'Importing...' : 'Import character'}</button>
        </form>
        <details className="encounter-add">
          <summary>Add combatant</summary>
          <form onSubmit={async event => {
            event.preventDefault()
            const id = newId()
            const saved = await add({ id, name: combatantName.trim(), side, initiative: null,
              initiativeModifier: Number(modifier), hp: Number(hp), maxHp: Number(hp), ac: Number(ac),
              temporaryHp: 0, speed: Number(speed), conditions: '', position: null })
            if (saved) { setCombatantName(''); setSelectedId(id) }
          }}>
            <label>Name<input required maxLength={100} value={combatantName} onChange={event => setCombatantName(event.target.value)} /></label>
            <label>Side<select value={side} onChange={event => setSide(event.target.value as EncounterSide)}>
              <option value="enemy">Enemy</option><option value="party">Party</option><option value="neutral">Neutral</option>
            </select></label>
            <label>Maximum HP<input type="number" required min={1} value={hp} onChange={event => setHp(event.target.value)} /></label>
            <label>AC<input type="number" required min={0} value={ac} onChange={event => setAc(event.target.value)} /></label>
            <label>Initiative modifier<input type="number" required value={modifier} onChange={event => setModifier(event.target.value)} /></label>
            <label>Speed (ft)<input type="number" required min={0} value={speed} onChange={event => setSpeed(event.target.value)} /></label>
            <button>Add combatant</button>
          </form>
        </details>
        {!order.length && <p>No combatants yet.</p>}
        <ol className="encounter-order">
          {order.map(combatant => <li key={combatant.id} className={combatant.id === encounter.activeId ? 'encounter-active' : ''}>
            <button type="button" className="encounter-combatant-select" aria-pressed={combatant.id === selectedId}
              onClick={() => setSelectedId(combatant.id)}>
              <span className={`encounter-side encounter-side-${combatant.side}`}>{combatant.side}</span>
              <b>{combatant.name}</b>
              {combatant.id === encounter.activeId && <span>Current turn</span>}
              <span>HP {combatant.hp}/{combatant.maxHp}{combatant.temporaryHp > 0 && ` +${combatant.temporaryHp} temp`} / AC {combatant.ac}</span>
              {combatant.conditions && <span>{combatant.conditions}</span>}
            </button>
            <div className="encounter-initiative">
              <NumberField label={`Initiative for ${combatant.name}`} value={combatant.initiative}
                onCommit={initiative => void run(value => updateEncounterCombatant(value, combatant.id, { initiative }))} />
              <button type="button" aria-label={`Roll initiative for ${combatant.name}`} onClick={async () => {
                const die = Math.floor(Math.random() * 20) + 1
                if (await run(value => updateEncounterCombatant(value, combatant.id, { initiative: die + combatant.initiativeModifier })))
                  setAnnouncement(`${combatant.name}: ${die} + ${combatant.initiativeModifier} = ${die + combatant.initiativeModifier} initiative`)
              }}>Roll</button>
            </div>
          </li>)}
        </ol>
        {selected && <CombatantEditor key={selected.id} combatant={selected} onChange={change =>
          void run(value => updateEncounterCombatant(value, selected.id, change))}
          onDamage={amount => void run(value => applyEncounterDamage(value, selected.id, amount))}
          onHeal={amount => void run(value => healEncounterCombatant(value, selected.id, amount))}
          onRemove={() => confirmRemoval(`combatant "${selected.name}"`, () =>
            void run(value => removeEncounterCombatant(value, selected.id)))} />}
      </div>
      <BattleMap encounter={encounter} selected={selected} onSelect={setSelectedId}
        onChange={run} onMessage={setAnnouncement} />
    </div>
    <p className="encounter-announcement" role="status">{announcement}</p>
  </>
})

function CombatantEditor({ combatant, onChange, onDamage, onHeal, onRemove }: {
  combatant: EncounterCombatant
  onChange: (change: Partial<Omit<EncounterCombatant, 'id' | 'characterId'>>) => void
  onDamage: (amount: number) => void
  onHeal: (amount: number) => void
  onRemove: () => void
}) {
  const [amount, setAmount] = useState('1')
  const [nameDraft, setNameDraft] = useState<string | null>(null)
  const [conditionsDraft, setConditionsDraft] = useState<string | null>(null)
  const conditions = conditionsDraft ?? combatant.conditions
  return <fieldset className="encounter-combatant-editor">
    <legend>{combatant.name}</legend>
    <label>Combatant name<input maxLength={100} value={nameDraft ?? combatant.name} onChange={event => setNameDraft(event.target.value)}
      onBlur={() => { if (nameDraft !== null && nameDraft !== combatant.name) onChange({ name: nameDraft }); setNameDraft(null) }}
      onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }} /></label>
    <div className="encounter-fields">
      <NumberField label="Current HP" value={combatant.hp} min={0} max={combatant.maxHp}
        onCommit={hp => onChange({ hp: hp ?? NaN })} />
      <NumberField label="Maximum HP" value={combatant.maxHp} min={1}
        onCommit={maxHp => onChange({ maxHp: maxHp ?? NaN, hp: Math.min(combatant.hp, maxHp ?? NaN) })} />
      <NumberField label="Temporary HP" value={combatant.temporaryHp} min={0}
        onCommit={temporaryHp => onChange({ temporaryHp: temporaryHp ?? NaN })} />
      <NumberField label="AC" value={combatant.ac} min={0} onCommit={ac => onChange({ ac: ac ?? NaN })} />
      <NumberField label="Initiative modifier" value={combatant.initiativeModifier}
        onCommit={initiativeModifier => onChange({ initiativeModifier: initiativeModifier ?? NaN })} />
      <NumberField label="Speed (ft)" value={combatant.speed} min={0} onCommit={speed => onChange({ speed: speed ?? NaN })} />
    </div>
    <form className="encounter-health" onSubmit={event => { event.preventDefault(); onDamage(Number(amount)) }}>
      <label>Amount<input type="number" required min={1} value={amount} onChange={event => setAmount(event.target.value)} /></label>
      <button>Damage</button>
      <button type="button" onClick={() => onHeal(Number(amount))}>Heal</button>
    </form>
    <label>Conditions<input maxLength={500} value={conditions} onChange={event => setConditionsDraft(event.target.value)}
      onBlur={() => { if (conditions !== combatant.conditions) onChange({ conditions }); setConditionsDraft(null) }}
      onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }} /></label>
    <div className="encounter-controls">
      <button type="button" disabled={!combatant.position} onClick={() => onChange({ position: null })}>Unplace token</button>
      <button type="button" onClick={onRemove}>Remove combatant</button>
    </div>
  </fieldset>
}

function MapImage({ image }: { image: Blob }) {
  const imageRef = useRef<HTMLImageElement>(null)
  useLayoutEffect(() => {
    const url = URL.createObjectURL(image)
    if (imageRef.current) imageRef.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [image])
  return <img ref={imageRef} className="encounter-map-image" alt="Encounter map" />
}

function BattleMap({ encounter, selected, onSelect, onChange, onMessage }: {
  encounter: Encounter; selected?: EncounterCombatant; onSelect: (id: string) => void
  onChange: SaveEncounter; onMessage: (message: string) => void
}) {
  const [cellSize, setCellSize] = useState(40)
  const [columnsDraft, setColumnsDraft] = useState<string | null>(null)
  const [rowsDraft, setRowsDraft] = useState<string | null>(null)
  const columns = columnsDraft ?? String(encounter.columns)
  const rows = rowsDraft ?? String(encounter.rows)
  const [hover, setHover] = useState<GridPosition | null>(null)
  const [imageError, setImageError] = useState('')
  const board = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: string; x: number; y: number } | null>(null)
  const hoverFrame = useRef<number | null>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const hoverPosition = useRef<GridPosition | null>(null)
  const gridId = useId()
  useEffect(() => () => {
    if (hoverFrame.current !== null) cancelAnimationFrame(hoverFrame.current)
    hoverFrame.current = null
    pointer.current = null
  }, [encounter.columns, encounter.rows, selected?.id])
  const squareAt = useCallback((clientX: number, clientY: number): GridPosition | null => {
    const bounds = board.current?.getBoundingClientRect()
    if (!bounds || !bounds.width || !bounds.height) return null
    const x = Math.floor((clientX - bounds.left) / bounds.width * encounter.columns)
    const y = Math.floor((clientY - bounds.top) / bounds.height * encounter.rows)
    return x >= 0 && x < encounter.columns && y >= 0 && y < encounter.rows ? { x, y } : null
  }, [encounter.columns, encounter.rows])
  const move = useCallback(async (id: string, position: GridPosition) => {
    const combatant = encounter.combatants.find(combatant => combatant.id === id)
    if (!combatant) return
    const saved = await onChange(value => {
      const next = moveEncounterToken(value, id, position)
      return next
    })
    if (saved) onMessage(`${combatant.name}: ${combatant.position ? `${gridDistance(combatant.position, position)} ft to ` : 'placed at '}column ${position.x + 1}, row ${position.y + 1}`)
  }, [encounter.combatants, onChange, onMessage])
  const tokens = useMemo(() => encounter.combatants.filter(combatant => combatant.position).map(combatant => {
    const position = combatant.position!
    return <button key={combatant.id} type="button"
      className={`encounter-token encounter-token-${combatant.side}${combatant.id === encounter.activeId ? ' encounter-token-active' : ''}`}
      style={{ left: position.x * cellSize + 3, top: position.y * cellSize + 3, width: cellSize - 6, height: cellSize - 6 }}
      aria-label={`${combatant.name}, column ${position.x + 1}, row ${position.y + 1}`}
      aria-pressed={combatant.id === selected?.id} title={combatant.name}
      onClick={event => { event.stopPropagation(); onSelect(combatant.id) }}
      onPointerDown={event => {
        if (event.button !== 0) return
        event.stopPropagation()
        onSelect(combatant.id)
        drag.current = { id: combatant.id, x: event.clientX, y: event.clientY }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerUp={event => {
        const start = drag.current
        drag.current = null
        if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) < 5) return
        const next = squareAt(event.clientX, event.clientY)
        if (next) void move(start.id, next)
      }}
      onPointerCancel={() => { drag.current = null }}
      onKeyDown={event => {
        const steps: Record<string, GridPosition> = { ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
          ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 } }
        const step = steps[event.key]
        if (!step) return
        event.preventDefault()
        void move(combatant.id, { x: position.x + step.x, y: position.y + step.y })
      }}>
      {combatant.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()}
    </button>
  }), [encounter.combatants, encounter.activeId, cellSize, selected?.id, onSelect, move, squareAt])
  const distance = selected?.position && hover ? gridDistance(selected.position, hover) : null
  return <div className="encounter-map">
    <div className="encounter-map-heading"><h3>Battle map</h3><span>5 ft / square</span></div>
    <div className="encounter-map-toolbar">
      <form onSubmit={async event => {
        event.preventDefault()
        if (await onChange(value => resizeEncounterMap(value, Number(columns), Number(rows)))) {
          setColumnsDraft(null); setRowsDraft(null)
        }
      }}>
        <label>Columns<input type="number" required min={5} max={60} value={columns} onChange={event => setColumnsDraft(event.target.value)} /></label>
        <label>Rows<input type="number" required min={5} max={60} value={rows} onChange={event => setRowsDraft(event.target.value)} /></label>
        <button>Resize grid</button>
      </form>
      <label>Zoom<input type="range" min={28} max={72} value={cellSize} onChange={event => setCellSize(Number(event.target.value))} /></label>
      <label className="encounter-map-upload">Map image<input type="file" accept="image/png,image/jpeg,image/webp"
        onChange={async event => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (!file) return
          setImageError('')
          try {
            if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type))
              throw new Error('Choose a PNG, JPEG, or WebP image.')
            if (file.size > 8 * 1024 * 1024) throw new Error('Map images must be 8 MB or smaller.')
            const image = await createImageBitmap(file)
            image.close()
            await onChange(value => ({ ...value, mapImage: file }))
          } catch (error) { setImageError(`Could not load map image: ${errorMessage(error)}`) }
        }} /></label>
      {encounter.mapImage && <button type="button" onClick={() => confirmRemoval('map image', () =>
        void onChange(value => ({ ...value, mapImage: undefined })))}>Remove map image</button>}
    </div>
    {imageError && <p role="alert">{imageError}</p>}
    <div className="encounter-map-selection">
      <label>Token<select value={selected?.id ?? ''} onChange={event => onSelect(event.target.value)}>
        <option value="">Select token</option>
        {encounter.combatants.map(combatant => <option key={combatant.id} value={combatant.id}>{combatant.name}</option>)}
      </select></label>
      {selected && <span>{selected.name}{distance !== null && ` - ${distance} ft`}</span>}
    </div>
    <div className="encounter-map-scroll" tabIndex={0} aria-label="Scrollable battle map">
      <div ref={board} className="encounter-board" role="group" aria-label="5-foot battle grid"
        style={{ width: cellSize * encounter.columns, height: cellSize * encounter.rows }}
        onClick={event => {
          const position = squareAt(event.clientX, event.clientY)
          if (selected && position) move(selected.id, position)
        }}
        onPointerMove={event => {
          if (!selected) return
          pointer.current = { x: event.clientX, y: event.clientY }
          if (hoverFrame.current !== null) return
          hoverFrame.current = requestAnimationFrame(() => {
            hoverFrame.current = null
            const point = pointer.current
            if (!point) return
            const next = squareAt(point.x, point.y)
            if (next?.x === hoverPosition.current?.x && next?.y === hoverPosition.current?.y) return
            hoverPosition.current = next
            setHover(next)
          })
        }}
        onPointerLeave={() => {
          if (hoverFrame.current !== null) cancelAnimationFrame(hoverFrame.current)
          hoverFrame.current = null
          pointer.current = null
          if (hoverPosition.current !== null) { hoverPosition.current = null; setHover(null) }
        }}>
        {encounter.mapImage && <MapImage image={encounter.mapImage} />}
        <svg className="encounter-grid" width="100%" height="100%" aria-hidden="true">
          <defs><pattern id={gridId} width={cellSize} height={cellSize} patternUnits="userSpaceOnUse">
            <path d={`M ${cellSize} 0 L 0 0 0 ${cellSize}`} fill="none" stroke="currentColor" strokeWidth={1} />
          </pattern></defs>
          <rect width="100%" height="100%" fill={`url(#${gridId})`} />
          {selected && hover && <rect x={hover.x * cellSize} y={hover.y * cellSize}
            width={cellSize} height={cellSize} className="encounter-grid-target" />}
        </svg>
        {tokens}
      </div>
    </div>
    {selected && !selected.position && <div className="encounter-placement">
      <form onSubmit={event => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        move(selected.id, { x: Number(data.get('column')) - 1, y: Number(data.get('row')) - 1 })
      }}>
        <label>Column<input name="column" type="number" min={1} max={encounter.columns} defaultValue={1} required /></label>
        <label>Row<input name="row" type="number" min={1} max={encounter.rows} defaultValue={1} required /></label>
        <button>Place token</button>
      </form>
    </div>}
  </div>
}
