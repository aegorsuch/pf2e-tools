import { expect, it, onTestFinished } from 'vitest'
import { featChoiceOptions, languageAllowance, ranksAt, senses, speed, trainedFeatLores } from './builder'
import { dailyInnateUses, grantedFeatSpells } from './featSpells'
import { getSettings, updateSettings } from './settings'
import type { Character, ContentEntry } from './types'

const base: Character = {
  id: 'corpsefolk', name: 'Corpsefolk', systems: ['sf2e'], level: 1, heritage: 'Corpsefolk',
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const feat = (name: string, level: number): Character['feats'][number] => ({ name, level, type: 'Ancestry Feat' })
const content = (name: string, kind: ContentEntry['kind'], level = 0): ContentEntry => ({
  id: name, name, kind, level, systems: ['sf2e'], source: 'official', traits: [], description: '',
  data: {}, effects: [], updatedAt: 0,
})

it('keeps repeat selections distinct for feats without saved slots', () => {
  const c = { ...base, feats: [{ ...feat('A Life for a Life', 1), choice: 'Stabilize' },
    { ...feat('A Life for a Life', 1), choice: 'Forbidding Ward' }] }
  expect(featChoiceOptions('A Life for a Life', c, [], '', 0)).toEqual(['Stabilize'])
  expect(featChoiceOptions('A Life for a Life', c, [], '', 1)).toEqual(['Forbidding Ward'])
})

it('grants Necril and scaling Undead Lore from Corpsefolk Lore', () => {
  const c = { ...base, feats: [feat('Corpsefolk Lore', 1)] }
  const entries = [content('Necril', 'language')]
  expect(languageAllowance(c, entries).locked).toContain('Necril')
  expect(trainedFeatLores(c, entries)).toContainEqual({ name: 'Undead Lore', source: 'Corpsefolk Lore' })
  expect(ranksAt(c, entries)['Undead Lore']).toBe(1)
  expect(ranksAt({ ...c, level: 5 }, entries)['Undead Lore']).toBe(2)
  expect(ranksAt({ ...c, level: 15 }, entries)['Undead Lore']).toBe(2)
  expect(ranksAt({ ...c, feats: [] }, entries)['Undead Lore'] ?? 0).toBe(0)
  expect(languageAllowance({ ...c, feats: [feat('Corpsefolk Lore', 5)] }, entries).locked).not.toContain('Necril')
})

it('adds nonstacking corpsefolk status speed and upgrades lifesense', () => {
  const c = { ...base, level: 5, feats: [feat('Twitching Muscles', 1), feat('Partial Corpsefolk', 1),
    feat('Undead Senses', 5), feat('Improved Undead Senses', 17)] }
  expect(speed(c, [])).toBe(30)
  expect(senses(c, [])).toContainEqual({ value: 'Lifesense (imprecise) 10 feet', source: 'Undead Senses' })
  const improved = senses({ ...c, level: 17 }, [])
  expect(improved).toContainEqual({ value: 'Lifesense (precise) 60 feet', source: 'Improved Undead Senses' })
  expect(improved.some(sense => sense.value === 'Lifesense (imprecise) 10 feet')).toBe(false)
  expect(speed({ ...c, feats: [...c.feats, feat('Opening Sprint', 1)] }, [])).toBe(30)
  expect(speed({ ...c, feats: [feat('Partial Corpsefolk', 1)] }, [])).toBe(30)
  expect(speed({ ...c, feats: [feat('Twitching Muscles', 1)] }, [])).toBe(30)
  expect(speed({ ...c, feats: [] }, [])).toBe(25)
})

it('grants Blood Feast as a fixed rank 7 once-daily divine innate spell', () => {
  const previous = getSettings().innateAutoHeighten
  onTestFinished(() => updateSettings({ innateAutoHeighten: previous }))
  updateSettings({ innateAutoHeighten: false })
  const spell = content('Vampiric Exsanguination', 'spell', 6)
  const c = { ...base, level: 17, feats: [feat('Blood Feast', 17)] }
  const grants = grantedFeatSpells(c, [spell])
  expect(grants).toEqual(expect.arrayContaining([expect.objectContaining({ entry: expect.objectContaining({ name: spell.name,
    data: expect.objectContaining({ actions: 'Single Action' }) }), source: 'Blood Feast', rank: 7,
    rule: expect.objectContaining({ kind: 'innate', tradition: 'divine', frequency: 'once per day', fixedRank: true,
      condition: expect.stringMatching(/last.*Strike/i) }) })]))
  expect(grantedFeatSpells({ ...c, level: 16 }, [spell])).toHaveLength(0)
  expect(dailyInnateUses(c, grants[0])).toMatchObject({ limit: 1, remaining: 1 })
  updateSettings({ innateAutoHeighten: true })
  expect(grantedFeatSpells(c, [spell])[0].rank).toBe(9)
})
