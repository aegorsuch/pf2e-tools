import { activeFeatsNamed, featPrerequisiteChecker, ranksAt, statDefs } from './builder'
import { contentAccessGranted, featRarity } from './featAccess'
import { automaticFeatChoiceKey } from './featSpells'
import type { Character, ContentEntry } from './types'

export function ritualChoiceSlots(c: Character) {
  if (!c.systems.includes('pf2e') || !activeFeatsNamed(c, 'Thaumaturgic Ritualist').length) return []
  return Array.from({ length: 1 + Math.floor(c.level / 4) }, (_, index) => ({
    key: automaticFeatChoiceKey('Thaumaturgic Ritualist', `Ritual ${index + 1}`),
    label: `Thaumaturgic Ritualist ritual ${index + 1}`,
    maxRank: Math.floor(c.level / 2),
  }))
}

export function ritualChoiceOptions(c: Character, entries: ContentEntry[]) {
  if (!ritualChoiceSlots(c).length) return []
  const ranks = ranksAt(c, entries)
  const skills = [...statDefs(c).filter(stat => stat.kind === 'skill').map(stat => stat.name), ...c.lores.map(lore => lore.name)]
  const prerequisites = featPrerequisiteChecker(c, entries)
  return entries.filter(entry => {
    if (entry.kind !== 'ritual' || entry.deleted || !entry.systems.includes('pf2e')
      || entry.level > Math.floor(c.level / 2) || featRarity(entry) !== 'Uncommon'
      || !contentAccessGranted(c, entry) || prerequisites(entry).missing.length) return false
    const primary = String(entry.data.primary_check ?? '')
    const required = ['untrained', 'trained', 'expert', 'master', 'legendary'].indexOf(
      primary.match(/\b(trained|expert|master|legendary)\b/i)?.[1].toLowerCase() ?? 'untrained')
    return !required || skills.some(skill => primary.toLowerCase().includes(skill.toLowerCase()) && (ranks[skill] ?? 0) >= required)
  }).sort((a, b) => a.name.localeCompare(b.name))
}
