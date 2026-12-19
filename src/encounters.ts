export type EncounterSide = 'party' | 'enemy' | 'neutral'
export interface GridPosition { x: number; y: number }
export interface EncounterCombatant {
  id: string
  characterId?: string
  name: string
  side: EncounterSide
  initiative: number | null
  initiativeModifier: number
  hp: number
  maxHp: number
  temporaryHp: number
  ac: number
  speed: number
  conditions: string
  position: GridPosition | null
}
export interface Encounter {
  id: string
  name: string
  columns: number
  rows: number
  combatants: EncounterCombatant[]
  started: boolean
  round: number
  activeId: string | null
  mapImage?: Blob
  adventure?: { id: string; page: number; location: string }
  updatedAt: number
}

export function createEncounter(id: string, name: string): Encounter {
  if (!name.trim()) throw new Error('Enter an encounter name.')
  return { id, name: name.trim(), columns: 20, rows: 16, combatants: [],
    started: false, round: 1, activeId: null, updatedAt: Date.now() }
}

export function initiativeOrder(encounter: Pick<Encounter, 'combatants'>) {
  return encounter.combatants.slice().sort((a, b) => {
    if (a.initiative === null) return b.initiative === null ? 0 : 1
    if (b.initiative === null) return -1
    return b.initiative - a.initiative
      || Number(b.side !== 'party') - Number(a.side !== 'party')
  })
}

export function startEncounter(encounter: Encounter): Encounter {
  if (!encounter.combatants.length) throw new Error('Add a combatant before starting.')
  if (encounter.combatants.some(combatant => combatant.initiative === null))
    throw new Error('Set or roll initiative for every combatant.')
  return { ...encounter, started: true, round: 1, activeId: initiativeOrder(encounter)[0].id }
}

export function nextEncounterTurn(encounter: Encounter): Encounter {
  if (!encounter.started) throw new Error('Start the encounter first.')
  if (encounter.combatants.some(combatant => combatant.initiative === null))
    throw new Error('Set or roll initiative for every combatant.')
  const order = initiativeOrder(encounter)
  const index = order.findIndex(combatant => combatant.id === encounter.activeId)
  if (index < 0) throw new Error('The active combatant is missing.')
  const next = (index + 1) % order.length
  return { ...encounter, activeId: order[next].id, round: encounter.round + Number(next === 0) }
}

export function removeEncounterCombatant(encounter: Encounter, id: string): Encounter {
  const combatants = encounter.combatants.filter(combatant => combatant.id !== id)
  if (!combatants.length) return { ...encounter, combatants, started: false, activeId: null, round: 1 }
  const advanced = encounter.started && encounter.activeId === id ? nextEncounterTurn(encounter) : encounter
  return { ...advanced, combatants }
}

export function updateEncounterCombatant(encounter: Encounter, id: string,
  change: Partial<Omit<EncounterCombatant, 'id' | 'characterId'>>): Encounter {
  const index = encounter.combatants.findIndex(combatant => combatant.id === id)
  if (index < 0)
    throw new Error('The combatant is no longer available.')
  const combatant = encounter.combatants[index]
  const next = { ...combatant, ...change }
  if (!next.name.trim()) throw new Error('Enter a combatant name.')
  for (const key of ['maxHp', 'temporaryHp', 'ac', 'speed'] as const) {
    if (!Number.isInteger(next[key]) || next[key] < (key === 'maxHp' ? 1 : 0))
      throw new Error(`${key === 'maxHp' ? 'Maximum HP' : key} must be a valid non-negative whole number.`)
  }
  if (!Number.isInteger(next.hp) || next.hp < 0 || next.hp > next.maxHp)
    throw new Error('HP must be between zero and maximum HP.')
  if (!Number.isInteger(next.initiativeModifier)
    || next.initiative !== null && !Number.isInteger(next.initiative))
    throw new Error('Initiative must be a whole number.')
  const unchanged = (['name', 'side', 'initiative', 'initiativeModifier', 'hp', 'maxHp', 'temporaryHp',
    'ac', 'speed', 'conditions'] as const).every(key => next[key] === combatant[key])
    && next.position?.x === combatant.position?.x && next.position?.y === combatant.position?.y
  if (unchanged) return encounter
  const combatants = encounter.combatants.slice()
  combatants[index] = next
  return { ...encounter, combatants }
}

export function applyEncounterDamage(encounter: Encounter, id: string, amount: number): Encounter {
  if (!Number.isInteger(amount) || amount <= 0) throw new Error('Enter a positive whole number.')
  const combatant = encounter.combatants.find(candidate => candidate.id === id)
  if (!combatant) throw new Error('The combatant is no longer available.')
  const absorbed = Math.min(combatant.temporaryHp, amount)
  return updateEncounterCombatant(encounter, id, {
    temporaryHp: combatant.temporaryHp - absorbed,
    hp: Math.max(0, combatant.hp - (amount - absorbed)),
  })
}

export function healEncounterCombatant(encounter: Encounter, id: string, amount: number): Encounter {
  if (!Number.isInteger(amount) || amount <= 0) throw new Error('Enter a positive whole number.')
  const combatant = encounter.combatants.find(candidate => candidate.id === id)
  if (!combatant) throw new Error('The combatant is no longer available.')
  return updateEncounterCombatant(encounter, id, { hp: Math.min(combatant.maxHp, combatant.hp + amount) })
}

export function gridDistance(from: GridPosition, to: GridPosition) {
  const dx = Math.abs(to.x - from.x)
  const dy = Math.abs(to.y - from.y)
  return (Math.max(dx, dy) + Math.floor(Math.min(dx, dy) / 2)) * 5
}

export function moveEncounterToken(encounter: Encounter, id: string, position: GridPosition): Encounter {
  if (!Number.isInteger(position.x) || !Number.isInteger(position.y)
    || position.x < 0 || position.x >= encounter.columns || position.y < 0 || position.y >= encounter.rows)
    throw new Error('Choose a square inside the map.')
  if (encounter.combatants.some(combatant => combatant.id !== id
    && combatant.position?.x === position.x && combatant.position?.y === position.y))
    throw new Error('That square already has a token.')
  return updateEncounterCombatant(encounter, id, { position })
}

export function resizeEncounterMap(encounter: Encounter, columns: number, rows: number): Encounter {
  if (![columns, rows].every(value => Number.isInteger(value) && value >= 5 && value <= 60))
    throw new Error('Map dimensions must be between 5 and 60 squares.')
  if (encounter.combatants.some(combatant => combatant.position
    && (combatant.position.x >= columns || combatant.position.y >= rows)))
    throw new Error('Move or unplace tokens outside the new map dimensions first.')
  return columns === encounter.columns && rows === encounter.rows ? encounter : { ...encounter, columns, rows }
}
