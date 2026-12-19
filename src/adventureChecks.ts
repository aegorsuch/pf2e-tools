export const ADVENTURE_DEGREES = ['critical-failure', 'failure', 'success', 'critical-success'] as const
export type AdventureDegree = typeof ADVENTURE_DEGREES[number]
export const ADVENTURE_DEGREE_LABELS: Record<AdventureDegree, string> = {
  'critical-failure': 'Critical failure', failure: 'Failure', success: 'Success', 'critical-success': 'Critical success',
}
export interface AdventureOutcome { response: string; nextBookmarkId?: string; completeObjectiveIds?: string[] }
export interface AdventureCheck {
  statistic: string
  dc: number
  secret?: boolean
  outcomes?: Partial<Record<AdventureDegree, AdventureOutcome>>
}
export interface AdventureCheckResult {
  statistic: string
  die: number
  modifier: number
  total: number
  dc: number
  degree: AdventureDegree
}

export function validateAdventureCheck(check: AdventureCheck) {
  if (check.secret !== undefined && typeof check.secret !== 'boolean') throw new Error('Secret check must be true or false.')
  if (typeof check.statistic !== 'string' || !check.statistic.trim() || check.statistic.length > 100)
    throw new Error('Check statistic must contain 1 to 100 characters.')
  if (!Number.isInteger(check.dc) || check.dc < 1 || check.dc > 100)
    throw new Error('Check DC must be an integer between 1 and 100.')
  for (const key of Object.keys(check.outcomes ?? {}))
    if (!ADVENTURE_DEGREES.some(degree => degree === key)) throw new Error('Unknown check outcome.')
  for (const outcome of Object.values(check.outcomes ?? {}))
    if (outcome && (typeof outcome.response !== 'string' || outcome.response.length > 2000))
      throw new Error('Written check response must be 2,000 characters or fewer.')
}

export function resolveAdventureCheck(check: AdventureCheck, die: number, modifier: number): AdventureCheckResult {
  validateAdventureCheck(check)
  if (!Number.isInteger(die) || die < 1 || die > 20) throw new Error('Check roll must be an integer between 1 and 20.')
  if (!Number.isInteger(modifier) || modifier < -100 || modifier > 100)
    throw new Error('Check modifier must be an integer between -100 and 100.')
  const total = die + modifier
  const base = total >= check.dc + 10 ? 3 : total >= check.dc ? 2 : total <= check.dc - 10 ? 0 : 1
  const index = Math.max(0, Math.min(3, base + (die === 20 ? 1 : die === 1 ? -1 : 0)))
  const degree = ADVENTURE_DEGREES[index]
  if (!degree) throw new Error('Invalid check result.')
  return { statistic: check.statistic.trim(), die, modifier, total, dc: check.dc, degree }
}
