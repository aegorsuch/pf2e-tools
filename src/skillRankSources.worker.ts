import { normalizeConditionalSkillChoices, normalizeGrantedSkillSpending, normalizeLongevitySkills,
  normalizePathfinderAgentSkills, skillRankGrantSources } from './builder'
import { updateSettings, type Settings } from './settings'
import type { Character, ContentEntry } from './types'

type Request = { type: 'catalog'; entries: ContentEntry[] }
  | { type: 'calculate'; character: Character; settings: Settings }

let entries: ContentEntry[] | undefined
let settingsKey: string | undefined
self.onmessage = (event: MessageEvent<Request>) => {
  if (event.data.type === 'catalog') {
    entries = event.data.entries
    return
  }
  if (!entries) throw new Error('Skill proficiency catalog has not been initialized')
  const { character, settings } = event.data
  const nextSettingsKey = JSON.stringify(settings)
  if (settingsKey !== nextSettingsKey) {
    updateSettings(settings)
    settingsKey = nextSettingsKey
  }
  const normalized = normalizeGrantedSkillSpending(
    normalizeConditionalSkillChoices(normalizePathfinderAgentSkills(normalizeLongevitySkills(character), entries), entries), entries)
  self.postMessage(skillRankGrantSources(normalized, entries))
}
