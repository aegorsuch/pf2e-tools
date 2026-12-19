export interface AdventureGmRequest {
  requestId: string
  adventure: string
  page: number
  source: string
  action: string
  history: { role: 'user' | 'assistant'; content: string }[]
  party: { name: string; level: number }[]
}
export const GM_BODY_LIMIT = 64_000

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
function text(value: unknown, maximum: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maximum
}
export function validateAdventureGmRequest(value: unknown): AdventureGmRequest {
  if (!record(value) || !text(value.requestId, 36)
    || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value.requestId)
    || !text(value.adventure, 300) || typeof value.page !== 'number' || !Number.isInteger(value.page) || value.page < 1
    || !text(value.source, 8000) || !text(value.action, 2000)
    || !Array.isArray(value.history) || value.history.length > 10
    || !Array.isArray(value.party) || value.party.length > 12)
    throw new Error('Invalid GM turn. Use a source excerpt of 8,000 characters or fewer and an action of 2,000 characters or fewer.')
  const history = value.history.map((item): AdventureGmRequest['history'][number] => {
    if (!record(item) || (item.role !== 'user' && item.role !== 'assistant') || !text(item.content, 8000))
      throw new Error('Invalid session history.')
    return { role: item.role, content: item.content }
  })
  const party = value.party.map(item => {
    if (!record(item) || !text(item.name, 100) || typeof item.level !== 'number'
      || !Number.isInteger(item.level) || item.level < 1 || item.level > 25) throw new Error('Invalid party member.')
    return { name: item.name, level: item.level }
  })
  const request: AdventureGmRequest = { requestId: value.requestId, adventure: value.adventure, page: value.page,
    source: value.source, action: value.action, history, party }
  if (new TextEncoder().encode(JSON.stringify(request)).length > GM_BODY_LIMIT)
    throw new Error('GM context is too large. Select a shorter source excerpt or start with fewer recent journal entries.')
  return request
}
