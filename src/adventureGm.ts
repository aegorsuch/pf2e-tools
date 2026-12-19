import { supabase } from './sync'
import { validateAdventureGmRequest, type AdventureGmRequest } from './adventureGmProtocol'

async function invoke(body?: AdventureGmRequest): Promise<unknown> {
  if (!supabase) throw new Error('AI GM backend is not configured.')
  const { data: auth, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`Sign-in check failed: ${authError.message}`)
  if (!auth.user) throw new Error('Sign in through Account to use AI GM.')
  const { data, error } = await supabase.functions.invoke('adventure-gm', body ? { body } : { method: 'GET' })
  if (error) {
    if ('context' in error && error.context instanceof Response) {
      const details: unknown = await error.context.json()
      if (details && typeof details === 'object' && 'error' in details && typeof details.error === 'string')
        throw new Error(details.error)
    }
    throw new Error(`AI GM request failed: ${error.message}`)
  }
  return data
}
export async function adventureGmStatus() {
  const result = await invoke()
  if (!result || typeof result !== 'object' || !('configured' in result) || typeof result.configured !== 'boolean')
    throw new Error('AI GM returned an invalid availability response.')
  return result.configured
}
export async function requestAdventureGmTurn(request: AdventureGmRequest) {
  const result = await invoke(validateAdventureGmRequest(request))
  if (!result || typeof result !== 'object' || !('reply' in result) || typeof result.reply !== 'string'
    || !result.reply.trim() || result.reply.length > 8000) throw new Error('AI GM returned an invalid reply.')
  return result.reply
}
