import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { automaticFeatGrants, featPrerequisiteChecker, resistances, speed } from './builder'
import { FeatSlots } from './FeatSlots'
import { grantedWardenSpells, wardenSpellOptions } from './featChoices'
import { rangerHomebrewFeats, rangerHomebrewSpells } from './rangerHomebrew'
import { SpellsSection } from './SpellsSection'
import { StatusesContent } from './StatusesSection'
import { homebrewCharacterOptions } from './supplemental'
import type { Character, ContentEntry } from './types'

const base: Character = {
  id: 'ranger', systems: ['pf2e'], name: 'Ranger', level: 10, className: 'Ranger',
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}

it('provides all requested Ranger feats and removes Primal Nimbleness', () => {
  const expected = [
    'Patch and Set', 'Frostbound Resolve', 'Dread Mark', 'Protect Me!', 'Cross-Range Rhythm', 'Icebound Quarry',
    'Wilderness Aptitude', 'Terrain Tactician', 'Expose the Hidden', 'Shifting Pursuit', 'Relentless Hunter',
    'Thrown Pursuit', 'Victorious Momentum', 'Toppling Execution', "Companion's Follow-Through", 'Press or Withdraw',
    'Felling Strike', 'Patient Ambusher', 'Opening Sprint', 'Skyfall Strike', 'Sweeping Pursuit',
    'Coordinated Volley', 'Anatomical Exploit', 'Intercepting Strike', 'Isolated Quarry', 'Bloodtrail Assault',
  ]
  const entries = homebrewCharacterOptions([])
  expect(entries.filter(entry => expected.includes(entry.name)).map(entry => entry.name)).toEqual(expected)
  expect(entries.some(entry => entry.name === 'Primal Nimbleness')).toBe(false)
  expect(rangerHomebrewFeats.every(feat => feat.traits.includes('Ranger'))).toBe(true)
  expect(rangerHomebrewFeats.find(feat => feat.name === 'Sweeping Pursuit')?.data.actions).toBe('Three Actions')
  expect(rangerHomebrewFeats.find(feat => feat.name === 'Frostbound Resolve')?.data.actions).toBe('Free Action')
  expect(rangerHomebrewFeats.find(feat => feat.name === 'Relentless Hunter')?.data.actions).toBe('Free Action')
  expect(rangerHomebrewFeats.find(feat => feat.name === 'Protect Me!')?.data.actions).toBe('Reaction')
  expect(rangerHomebrewFeats.find(feat => feat.name === 'Patch and Set')?.data.actions).toBeUndefined()
  expect(rangerHomebrewSpells.find(spell => spell.name === 'Shardburst')?.data.actions).toBe('Two Actions')
  expect(rangerHomebrewSpells.find(spell => spell.name === 'Apex Instinct')?.data.actions).toBe('Single Action')
})

it('offers the new focus spells through Warden feat variants', () => {
  const tiers = [
    ['Initiate Warden', ['Shardburst']],
    ['Advanced Warden', ['Echo Strike']],
    ['Masterful Warden', ['Verdant Bulwark']],
    ['Peerless Warden', ['Apex Instinct', 'Quarry without Limit']],
  ] as const
  for (const [feat, names] of tiers) {
    expect(wardenSpellOptions({ name: feat }, rangerHomebrewSpells).map(spell => spell.name)).toEqual(names)
    for (const name of names) {
      const character = { ...base, feats: [{ name: feat, type: 'Class Feat', level: 1, choice: name }] }
      expect(grantedWardenSpells(character, rangerHomebrewSpells).map(spell => spell.name)).toEqual([name])
    }
  }
})

it('enforces animal companion and Survival prerequisites', () => {
  const companion = rangerHomebrewFeats.find(feat => feat.name === 'Protect Me!')!
  const terrain = rangerHomebrewFeats.find(feat => feat.name === 'Terrain Tactician')!
  expect(featPrerequisiteChecker(base, rangerHomebrewFeats)(companion).missing).toContain('animal companion')
  expect(featPrerequisiteChecker(base, rangerHomebrewFeats)(terrain).missing).toContain('expert in Survival')
  const eligible = { ...base, companions: [{ id: 'bear', type: 'Bear', name: '' }],
    skillPicks: ['Survival'], skillIncreases: { 3: 'Survival' } }
  expect(featPrerequisiteChecker(eligible, rangerHomebrewFeats)(companion).missing).toEqual([])
  expect(featPrerequisiteChecker(eligible, rangerHomebrewFeats)(terrain).missing).toEqual([])
})

it('grants modified Battle Medicine without presenting Medicine as its requirement', () => {
  const battle: ContentEntry = {
    id: 'battle', name: 'Battle Medicine', kind: 'feat', source: 'official', systems: ['pf2e'], level: 1,
    traits: ['General', 'Skill'], description: 'Prerequisites trained in Medicine. Attempt a Medicine check.',
    data: { prerequisite: 'trained in Medicine' }, effects: [], updatedAt: 1,
  }
  const character = { ...base, feats: [{ name: 'Patch and Set', type: 'Class Feat', level: 1 }] }
  expect(automaticFeatGrants(character, [battle])).toContainEqual({ name: 'Battle Medicine', source: 'Patch and Set', level: 1 })
  const html = renderToStaticMarkup(<FeatSlots c={character} entries={[battle, ...rangerHomebrewFeats]} categories={['skill']} save={() => {}} />)
  expect(html).toContain('trained in Survival')
  expect(html).toContain('Survival check')
  expect(html).toContain('twice your level')
  expect(html).not.toContain('trained in Medicine')
  const both = { ...character, feats: [...character.feats, { name: 'Battle Medicine', type: 'Skill Feat', level: 1 }] }
  expect(renderToStaticMarkup(<FeatSlots c={both} entries={[battle, ...rangerHomebrewFeats]} categories={['skill']} save={() => {}} />))
    .toContain('Survival check')
})

it('applies Opening Sprint as a non-stacking status bonus, doubled when the first round is active', () => {
  const character = { ...base, feats: [{ name: 'Opening Sprint', type: 'Class Feat', level: 10 }] }
  expect(speed(character, [])).toBe(30)
  expect(speed({ ...character, activeFeatEffects: ['Opening Sprint'] }, [])).toBe(35)
  const tailwind = { ...character, spells: [{ name: 'Tailwind', rank: 2, cantrip: false }], activeSpells: ['Tailwind'] }
  expect(speed(tailwind, [])).toBe(35)
  expect(renderToStaticMarkup(<StatusesContent c={character} entries={rangerHomebrewFeats} save={() => {}} />))
    .toContain('aria-label="Opening Sprint first round"')
  expect(speed({ ...character, level: 9 }, [])).toBe(25)
})

it('tracks Verdant Bulwark and scales physical resistance at focus spell ranks 3, 5 and 7', () => {
  const character = { ...base, feats: [{ name: 'Masterful Warden', type: 'Class Feat', level: 6, choice: 'Verdant Bulwark' }] }
  expect(renderToStaticMarkup(<SpellsSection c={character} entries={rangerHomebrewSpells} save={() => {}} />))
    .toContain('aria-label="Verdant Bulwark active"')
  for (const [level, value] of [[6, 5], [10, 10], [14, 15]]) {
    const active = { ...character, level, activeSpells: ['Verdant Bulwark'] }
    expect(resistances(active, rangerHomebrewSpells)).toContainEqual({ damage: 'Physical', value, source: 'Verdant Bulwark' })
    expect(resistances({ ...active, activeSpells: [] }, rangerHomebrewSpells)).not.toContainEqual(
      expect.objectContaining({ source: 'Verdant Bulwark' }))
  }
})
