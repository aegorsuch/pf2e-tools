import { createGmHandler } from './handler.ts'

const url = Deno.env.get('SUPABASE_URL')
const anon = Deno.env.get('SUPABASE_ANON_KEY')
const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
if (!url || !anon || !service) throw new Error('Supabase runtime credentials are missing.')
const root = url
const admin = { apikey: service, Authorization: `Bearer ${service}`, 'Content-Type': 'application/json' }
async function rest(path: string, options?: RequestInit) {
  const headers = new Headers(options?.headers)
  for (const [name, value] of Object.entries(admin)) headers.set(name, value)
  const response = await fetch(`${root}/rest/v1/${path}`, { ...options, headers, signal: AbortSignal.timeout(10_000) })
  if (!response.ok) {
    const payload: unknown = await response.json()
    const message = payload && typeof payload === 'object' && 'message' in payload && typeof payload.message === 'string'
      ? payload.message : 'Could not persist GM turn.'
    throw new Error(message)
  }
  return response.status === 204 ? null : await response.json() as unknown
}
Deno.serve(createGmHandler({
  apiKey: Deno.env.get('OPENAI_API_KEY'), model: Deno.env.get('OPENAI_MODEL') ?? 'gpt-4.1-mini', fetch,
  authenticate: async authorization => {
    const response = await fetch(`${root}/auth/v1/user`, { headers: { apikey: anon, Authorization: authorization },
      signal: AbortSignal.timeout(10_000) })
    if (response.status === 401 || response.status === 403) return null
    if (!response.ok) throw new Error('Could not check sign-in.')
    const user: unknown = await response.json()
    return user && typeof user === 'object' && 'id' in user && typeof user.id === 'string' ? user.id : null
  },
  lookup: async (user, request) => {
    const rows = await rest(`adventure_gm_turns?user_id=eq.${encodeURIComponent(user)}&request_id=eq.${encodeURIComponent(request)}&select=reply`)
    const row: unknown = Array.isArray(rows) ? rows[0] : null
    if (!row) return null
    if (typeof row !== 'object' || !('reply' in row) || (row.reply !== null && typeof row.reply !== 'string'))
      throw new Error('Invalid saved GM turn.')
    return { reply: row.reply }
  },
  reserve: async (user, request) => {
    const result = await rest('rpc/reserve_adventure_gm_turn', { method: 'POST', body: JSON.stringify({ p_user_id: user, p_request_id: request }) })
    if (typeof result !== 'boolean') throw new Error('Invalid GM reservation.')
    return result
  },
  complete: async (user, request, reply) => {
    const rows = await rest(`adventure_gm_turns?user_id=eq.${encodeURIComponent(user)}&request_id=eq.${encodeURIComponent(request)}`,
      { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ reply }) })
    if (!Array.isArray(rows) || rows.length !== 1) throw new Error('Could not persist generated GM reply.')
  },
  discard: async (user, request) => {
    await rest(`adventure_gm_turns?user_id=eq.${encodeURIComponent(user)}&request_id=eq.${encodeURIComponent(request)}`, { method: 'DELETE' })
  },
}))
