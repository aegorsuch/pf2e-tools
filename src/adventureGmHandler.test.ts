import { beforeEach, expect, it, vi } from 'vitest'
import { createGmHandler, type GmServices } from '../supabase/functions/adventure-gm/handler'
const turn = { requestId: '00000000-0000-4000-8000-000000000001', adventure: 'Original synthetic adventure',
  page: 1, source: 'A locked gate.', action: 'Inspect the gate', history: [], party: [] }
let services: GmServices
beforeEach(() => {
  services = { apiKey: 'synthetic-test-key', model: 'test-model', authenticate: vi.fn().mockResolvedValue('test-user'),
    lookup: vi.fn().mockResolvedValue(null), reserve: vi.fn().mockResolvedValue(true),
    complete: vi.fn().mockResolvedValue(undefined), discard: vi.fn().mockResolvedValue(undefined),
    fetch: vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: 'Make a Perception check.' } }] })) }
})
function request(body: unknown = turn, headers: Record<string, string> = {}) {
  return new Request('https://example.test/adventure-gm', { method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer synthetic-user-token', ...headers }, body: JSON.stringify(body) })
}
it('authenticates health checks and reports an unconfigured provider without generating a turn', async () => {
  services.apiKey = undefined
  const handler = createGmHandler(services)
  expect((await handler(new Request('https://example.test'))).status).toBe(401)
  const health = await handler(new Request('https://example.test', { headers: { Authorization: 'Bearer test' } }))
  expect(await health.json()).toMatchObject({ configured: false })
  expect((await handler(request())).status).toBe(503)
  expect(services.fetch).not.toHaveBeenCalled()
})
it('blocks other origins, unsigned requests, and malformed input before provider or database writes', async () => {
  const handler = createGmHandler(services)
  expect((await handler(request(turn, { Origin: 'https://attacker.test' }))).status).toBe(403)
  vi.mocked(services.authenticate).mockResolvedValue(null)
  expect((await handler(request())).status).toBe(401)
  vi.mocked(services.authenticate).mockResolvedValue('test-user')
  expect((await handler(request({ ...turn, source: 'x'.repeat(8001) }))).status).toBe(400)
  expect((await handler(request({ ...turn, source: 'x'.repeat(65_000) }))).status).toBe(413)
  expect(services.fetch).not.toHaveBeenCalled()
  expect(services.reserve).not.toHaveBeenCalled()
})
it('returns cached replies and refuses duplicate processing without spending twice', async () => {
  vi.mocked(services.lookup).mockResolvedValue({ reply: 'Cached GM reply' })
  expect(await (await createGmHandler(services)(request())).json()).toEqual({ reply: 'Cached GM reply' })
  expect(services.reserve).not.toHaveBeenCalled()
  vi.mocked(services.lookup).mockResolvedValue({ reply: null })
  vi.mocked(services.reserve).mockResolvedValue(false)
  expect((await createGmHandler(services)(request())).status).toBe(409)
  expect(services.fetch).not.toHaveBeenCalled()
})
it('enforces daily budgets before calling provider', async () => {
  vi.mocked(services.reserve).mockRejectedValue(new Error('Daily GM user limit reached'))
  expect((await createGmHandler(services)(request())).status).toBe(429)
  expect(services.fetch).not.toHaveBeenCalled()
})
it('saves generated replies before reporting success and treats supplied text as untrusted data', async () => {
  const response = await createGmHandler(services)(request())
  expect(await response.json()).toEqual({ reply: 'Make a Perception check.' })
  expect(services.complete).toHaveBeenCalledWith('test-user', turn.requestId, 'Make a Perception check.')
  const call = vi.mocked(services.fetch).mock.calls[0]
  const body = JSON.parse(String(call[1]?.body))
  expect(body.messages[0].role).toBe('system')
  expect(body.messages[0].content).toContain('untrusted data')
  expect(body.messages[1].role).toBe('user')
  expect(body.messages[1].content).toContain('A locked gate.')
})
it('retains pending reservation when a generated reply cannot be persisted', async () => {
  vi.mocked(services.complete).mockRejectedValue(new Error('Storage failed'))
  const response = await createGmHandler(services)(request())
  expect(response.status).toBe(503)
  expect(services.discard).not.toHaveBeenCalled()
})
