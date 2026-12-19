import { addAdventureBookmark, adventurePage, captureAdventureScenePrompt, type Adventure } from './adventures'
import { GM_BODY_LIMIT, validateAdventureGmRequest, type AdventureGmRequest } from './adventureGmProtocol'

export interface AdventureJournalEntry { id: string; kind: 'player' | 'gm' | 'note' | 'roll'; page: number; text: string; createdAt: number }
export interface AdventureSession {
  startedAt: number
  partyIds: string[]
  completedLocations: string[]
  journal: AdventureJournalEntry[]
  gmConsent: boolean
  source?: { page: number; text: string }
  pending?: AdventureGmRequest
  activeLocationId?: string
}

export function beginAdventureSession(adventure: Adventure, now = Date.now()): Adventure {
  return { ...adventure, status: 'in-progress', session: adventure.session ?? {
    startedAt: now, partyIds: [], completedLocations: [], journal: [], gmConsent: false,
  } }
}
export function requireAdventureSession(adventure: Adventure) {
  if (!adventure.session) throw new Error('Start an adventure session first.')
  return adventure.session
}
export function setAdventureLocationCompleted(adventure: Adventure, id: string, completed: boolean): Adventure {
  const session = requireAdventureSession(adventure)
  if (!adventure.bookmarks.some(bookmark => bookmark.id === id)) throw new Error('Location is no longer available.')
  return { ...adventure, session: { ...session, completedLocations: completed
    ? [...new Set([...session.completedLocations, id])]
    : session.completedLocations.filter(location => location !== id) } }
}
export function activeAdventureScene(adventure: Adventure) {
  return adventure.bookmarks.find(bookmark => bookmark.id === adventure.session?.activeLocationId && bookmark.page === adventure.currentPage)
    ?? adventure.bookmarks.find(bookmark => bookmark.page === adventure.currentPage)
}
export function adventureSceneNeighbors(adventure: Adventure) {
  const scenes = adventure.bookmarks.slice().sort((a, b) => a.page - b.page)
  const id = activeAdventureScene(adventure)?.id
  const index = scenes.findIndex(scene => scene.id === id)
  return { previous: index > 0 ? scenes[index - 1] : undefined,
    next: index >= 0 ? scenes[index + 1] : undefined }
}
export function moveAdventureScene(adventure: Adventure, id: string, direction: 'previous' | 'next'): Adventure {
  if (activeAdventureScene(adventure)?.id !== id) throw new Error('Current scene changed. Try navigating again.')
  const target = adventureSceneNeighbors(adventure)[direction]
  if (!target) throw new Error(`No ${direction} saved scene.`)
  return selectAdventureScene(adventure, target.id)
}
export function selectAdventureScene(adventure: Adventure, id: string): Adventure {
  const session = requireAdventureSession(adventure)
  const scene = adventure.bookmarks.find(bookmark => bookmark.id === id)
  if (!scene) throw new Error('Scene is no longer available.')
  return { ...adventurePage(adventure, scene.page), session: { ...session, activeLocationId: id } }
}
export function startAdventureScene(adventure: Adventure, id: string, page: number, label: string, text: string): Adventure {
  const bookmarked = addAdventureBookmark(adventure, { id, page, label: label.trim() || `Page ${page}`, notes: '' })
  const captured = captureAdventureScenePrompt(bookmarked, id, page, text)
  return selectAdventureScene(beginAdventureSession(captured), id)
}
export function takeAdventureChoice(adventure: Adventure, sceneId: string, choiceId: string, entryId: string): Adventure {
  const session = requireAdventureSession(adventure)
  if (session.journal.some(entry => entry.id === entryId)) return adventure
  const scene = activeAdventureScene(adventure)
  if (scene?.id !== sceneId) throw new Error('Current scene changed. Choose an action for the current scene.')
  const choice = scene.choices?.find(item => item.id === choiceId)
  if (!choice) throw new Error('Choice is no longer available.')
  if (choice.nextBookmarkId && !adventure.bookmarks.some(bookmark => bookmark.id === choice.nextBookmarkId))
    throw new Error('Next scene is no longer available. Edit the choice.')
  const now = Date.now()
  let next = addAdventureJournal(adventure, { id: entryId, kind: 'player', page: scene.page, text: choice.label, createdAt: now })
  if (choice.response) next = addAdventureJournal(next, { id: `${entryId}:response`, kind: 'note', page: scene.page,
    text: choice.response, createdAt: now })
  return selectAdventureScene(next, choice.nextBookmarkId ?? scene.id)
}
export function addAdventureJournal(adventure: Adventure, entry: AdventureJournalEntry): Adventure {
  const session = requireAdventureSession(adventure)
  adventurePage(adventure, entry.page)
  if (!entry.text.trim() || entry.text.length > (entry.kind === 'gm' ? 8000 : 2000)) throw new Error('Journal entry is empty or too long.')
  if (session.journal.some(item => item.id === entry.id)) return adventure
  if (session.journal.length >= 1000) throw new Error('Journal has reached 1,000 entries. Download it before starting a new adventure.')
  return { ...adventure, session: { ...session, journal: [...session.journal, { ...entry, text: entry.text.trim() }] } }
}
export function setAdventureSource(adventure: Adventure, page: number, text: string): Adventure {
  const session = requireAdventureSession(adventure)
  adventurePage(adventure, page)
  if (!adventure.canCopy) throw new Error('This PDF restricts copying. AI source text is disabled.')
  if (!text.trim() || text.length > 8000) throw new Error('Choose source text of 8,000 characters or fewer. Scanned pages need OCR.')
  return { ...adventure, session: { ...session, source: { page, text: text.trim() } } }
}
export function buildAdventureGmRequest(adventure: Adventure, requestId: string, action: string,
  party: AdventureGmRequest['party']): AdventureGmRequest {
  const session = requireAdventureSession(adventure)
  if (!adventure.canCopy || !session.gmConsent) throw new Error('Allow AI sharing before requesting a GM turn.')
  if (!session.source || session.source.page !== adventure.currentPage) throw new Error('Choose GM source text for the current PDF page.')
  if (session.pending) throw new Error('Finish or discard the pending GM turn first.')
  const request = validateAdventureGmRequest({ requestId, adventure: adventure.title, page: adventure.currentPage,
    source: session.source.text, action, party, history: [] })
  for (const entry of session.journal.slice(-10).reverse()) {
    const history: AdventureGmRequest['history'] = [
      { role: entry.kind === 'gm' ? 'assistant' : 'user', content: entry.text }, ...request.history,
    ]
    if (new TextEncoder().encode(JSON.stringify({ ...request, history })).length > GM_BODY_LIMIT) break
    request.history = history
  }
  return request
}
export function queueAdventureGmTurn(adventure: Adventure, request: AdventureGmRequest): Adventure {
  const session = requireAdventureSession(adventure)
  if (session.pending) throw new Error('A GM turn is already pending.')
  if (!session.gmConsent || !adventure.canCopy) throw new Error('AI sharing is disabled.')
  if (request.page !== adventure.currentPage || request.source !== session.source?.text) throw new Error('GM source changed. Try again.')
  const next = addAdventureJournal(adventure, { id: request.requestId, kind: 'player', text: request.action,
    page: request.page, createdAt: Date.now() })
  return { ...next, session: { ...requireAdventureSession(next), pending: request } }
}
export function finishAdventureGmTurn(adventure: Adventure, requestId: string, reply: string): Adventure {
  const session = requireAdventureSession(adventure)
  const responseId = `${requestId}:gm`
  if (session.journal.some(entry => entry.id === responseId)) return adventure
  if (session.pending?.requestId !== requestId) throw new Error('This GM turn is no longer pending.')
  const next = addAdventureJournal(adventure, { id: responseId, kind: 'gm', page: session.pending.page,
    text: reply, createdAt: Date.now() })
  const updated = { ...requireAdventureSession(next) }
  delete updated.pending
  return { ...next, session: updated }
}
export function adventureIdFromHistory(state: unknown): string | undefined {
  if (!state || typeof state !== 'object' || !('pfAdventureId' in state)) return undefined
  return typeof state.pfAdventureId === 'string' && state.pfAdventureId.length <= 100 ? state.pfAdventureId || undefined : undefined
}
