import { normalizeConditionalSkillChoices, normalizeGrantedSkillSpending, normalizeLongevitySkills,
  normalizePathfinderAgentSkills, skillRankGrantSources } from './builder'
import { updateSettings, type Settings } from './settings'
import type { Character, ContentEntry } from './types'

interface Request {
  character: Character
  entries: ContentEntry[]
  settings: Settings
}

self.onmessage = (event: MessageEvent<Request>) => {
  const { character, entries, settings } = event.data
  updateSettings(settings)
  const normalized = normalizeGrantedSkillSpending(
    normalizeConditionalSkillChoices(normalizePathfinderAgentSkills(normalizeLongevitySkills(character), entries), entries), entries)
  self.postMessage(skillRankGrantSources(normalized, entries))
}
