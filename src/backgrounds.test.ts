import { expect, it } from 'vitest'
import { mapAonHits } from './aon'
import pf2eSnapshot from '../public/data/aon-pf2e.json?raw'
import sf2eSnapshot from '../public/data/aon-sf2e.json?raw'
import { backgroundLoreCount, characterDeityLores, normalizeAcolyte } from './backgrounds'
import { backgroundLoreChoiceOptions, backgroundLoreIncreaseSlots, backgroundLoreSlots, backgroundSkills, backgroundSkillSlots, backgroundVariants, boostSlots, computeAbilities, featChoiceOptions, plannedSlots, ranksAt, skillRankBudget, skillTokenPurchase } from './builder'
import { getSettings, updateSettings } from './settings'
import type { Character } from './types'

const compile = (name: string, markdown: string, skill: string[] = [], feat: string[] = []) => mapAonHits([{
  _id: `background-${name}`, _source: { name, category: 'background', markdown, skill, feat },
}], 'pf2e')
const skill = (name: string) => `[${name}](/Skills.aspx?ID=1)`
const feat = (name: string) => `[${name}](/Feats.aspx?ID=1)`
const base: Character = {
  id: 'background-test', name: 'Test', systems: ['pf2e'], level: 1,
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], lores: [], equipment: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}

it('allows two free boosts for Student of Apotheosis and restores official boosts when disabled', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => hit._source?.name === 'Student of Apotheosis'
    && hit._source?.category === 'background'), 'pf2e')
  const backgrounds = entries.filter(entry => entry.name === 'Student of Apotheosis'
    || entry.data.background_base === 'Student of Apotheosis')
  expect(backgrounds.length).toBeGreaterThan(1)
  const previous = getSettings().studentOfApotheosisStrengthWisdom
  try {
    updateSettings({ studentOfApotheosisStrengthWisdom: true })
    for (const background of backgrounds) {
      const c: Character = { ...base, background: background.name, boosts: { 'background:0': 'str', 'background:1': 'cha' } }
      expect(boostSlots(c, entries).find(slot => slot.key === 'background:0')?.options).toBeUndefined()
      expect(boostSlots(c, entries).find(slot => slot.key === 'background:1')?.options).toBeUndefined()
      expect(computeAbilities(c, entries)).toMatchObject({ str: 12, cha: 12 })
      expect(computeAbilities({ ...c, boosts: { 'background:0': 'wis' } }, entries).wis).toBe(12)
    }
    updateSettings({ studentOfApotheosisStrengthWisdom: false })
    const c: Character = { ...base, background: backgrounds[0].name, boosts: { 'background:0': 'int' } }
    expect(boostSlots(c, entries).find(slot => slot.key === 'background:0')?.options).toEqual(['int', 'cha'])
    expect(computeAbilities(c, entries).int).toBe(12)
  } finally { updateSettings({ studentOfApotheosisStrengthWisdom: previous }) }
})

it('allows two free Icon boosts and restores official restrictions when disabled', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => hit._source?.name === 'Icon'
    && hit._source?.category === 'background'), 'sf2e')
  expect(entries).toHaveLength(1)
  const previous = getSettings().iconFreeBoosts
  const c: Character = { ...base, systems: ['sf2e'], background: 'Icon',
    boosts: { 'background:0': 'str', 'background:1': 'wis' } }
  try {
    updateSettings({ iconFreeBoosts: true })
    expect(boostSlots(c, entries).find(slot => slot.key === 'background:0')?.options).toBeUndefined()
    expect(boostSlots(c, entries).find(slot => slot.key === 'background:1')?.options).toBeUndefined()
    expect(computeAbilities(c, entries)).toMatchObject({ str: 12, wis: 12 })
    updateSettings({ iconFreeBoosts: false })
    expect(boostSlots(c, entries).find(slot => slot.key === 'background:0')?.options).toEqual(['con', 'cha'])
  } finally { updateSettings({ iconFreeBoosts: previous }) }
})

it('keeps academic backgrounds on their named Lore without unrelated picker variants', () => {
  const expected: Record<string, string> = {
    'Academic Scion': 'Academia Lore', 'Convocation Scout': 'Politics Lore', Ghostwriter: 'Scribing Lore',
    'Library Dweller': 'Library Lore', 'Party Scholar': 'Alcohol Lore', 'Respected Mentor': 'Academia Lore',
    'School Medic': 'Academia Lore', 'Star Athlete': 'Games Lore', 'Working Student': 'Labor Lore',
  }
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => Object.hasOwn(expected, String(hit._source?.name))
    && hit._source?.category === 'background'), 'pf2e')
  expect(entries).toHaveLength(Object.keys(expected).length)
  for (const entry of entries) {
    expect(backgroundVariants([entry], ['Abadar Lore']).map(option => option.value)).toEqual([entry.name])
    expect(backgroundSkills(entry)).toContain(expected[entry.name])
    expect(backgroundLoreCount(entry)).toBe(0)
    expect(ranksAt({ ...base, background: entry.name, backgroundLores: { [entry.name]: ['Abadar Lore'] } }, entries))
      .toMatchObject({ [expected[entry.name]]: 1 })
  }
})

it('does not offer deity Lore for unrelated open Lore backgrounds', () => {
  const entries = compile('Animal Wrangler', `You're trained in ${skill('Nature')} and a ${skill('Lore')} skill related to an animal.`,
    ['Nature', 'Lore related to an animal'])
  expect(backgroundVariants(entries, ['Abadar Lore']).map(option => option.value)).toEqual(['Animal Wrangler'])
  const c = { ...base, background: 'Animal Wrangler', backgroundLores: { 'Animal Wrangler': ['Equine Lore'] } }
  expect(ranksAt(c, entries)).toMatchObject({ Nature: 1, 'Equine Lore': 1 })
})

it('keeps explicitly selected Lore alternatives from adding another open Lore slot', () => {
  const pfHits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const sfHits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
  for (const [hits, system, name, skills] of [
    [pfHits, 'pf2e', 'Guard', ['Legal Lore', 'Warfare Lore']],
    [pfHits, 'pf2e', 'Elementally Infused', ['Plane of Air Lore', 'Plane of Fire Lore']],
    [sfHits, 'sf2e', 'Wayfinder', ['Life Science Lore', 'Physical Science Lore']],
  ] as const) {
    const entries = mapAonHits(hits.filter(hit => hit._source?.name === name && hit._source?.category === 'background'), system)
    for (const lore of skills) {
      const selected = entries.find(entry => entry.name === `${name} (${lore})`)!
      expect(selected).toBeDefined()
      expect(backgroundLoreCount(selected)).toBe(0)
      expect(backgroundSkills(selected)).toContain(lore)
      expect(backgroundVariants([selected], ['Abadar Lore']).map(option => option.value)).toEqual([selected.name])
    }
  }
})

it('recovers fixed Lore skills from combined indexed fields', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => hit._source?.name === 'Hookclaw Digger'), 'pf2e')
  expect(backgroundSkills(entries[0])).toEqual(['Crafting', 'Mining Lore', 'Engineering Lore'])
  expect(backgroundLoreCount(entries[0])).toBe(0)
})

it.each([
  ['pf2e', 'Keys to Destiny', ['Art Lore', 'Engineering Lore', 'Farming Lore', 'Herbalism Lore', 'Labor Lore',
    'Mercantile Lore', 'Scribing Lore', 'Theater Lore', 'Warfare Lore']],
  ['sf2e', 'Lorespire Archivist', ['Academia Lore', 'Library Lore', 'Museum Lore']],
  ['sf2e', 'Skyrigger', ['Bretheda Lore', 'Liavara Lore', 'Mining Lore']],
] as const)('offers only explicitly listed Lore choices for %s %s', (system, name, lores) => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(system === 'pf2e' ? pf2eSnapshot : sf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => hit._source?.name === name && hit._source?.category === 'background'), system)
  expect(backgroundVariants(entries).map(option => option.value)).toEqual(lores.map(lore => `${name} (${lore})`))
  for (const lore of lores) {
    const selected = entries.find(entry => entry.name === `${name} (${lore})`)!
    expect(backgroundLoreCount(selected)).toBe(0)
    expect(backgroundSkills(selected).filter(skill => / Lore$/.test(skill))).toEqual([lore])
  }
})

it.each([
  ['Hitchhiker', ['Aballon Lore', 'Preluria Lore']],
  ['Escort', ['Art Lore', 'Corporate Lore', 'Legal Lore', 'Underworld Lore']],
] as const)('uses only named examples for %s without granting them all', (name, lores) => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => hit._source?.name === name && hit._source?.category === 'background'), 'sf2e')
  expect(backgroundVariants(entries).map(option => option.value)).toEqual(lores.map(lore => `${name} (${lore})`))
  const c = { ...base, systems: ['sf2e'] as const, background: name, backgroundLores: { [name]: [lores[0]] } }
  const ranks = ranksAt({ ...c, systems: [...c.systems] }, entries)
  for (const lore of lores) expect(ranks[lore] ?? 0).toBe(Number(lore === lores[0]))
})

it('offers only Street Urchin city variants while preserving skills, boosts, feat, and legacy choices', () => {
  const entries = mapAonHits([{ _id: 'street-urchin', _source: {
    name: 'Street Urchin', category: 'background', attribute: ['Dexterity', 'Constitution'], feat: ['Pickpocket'],
    skill: ['Thievery', 'Lore for the city you lived in as a street urchin (such as Absalom Lore or Magnimar Lore).'],
    markdown: `You're trained in the ${skill('Thievery')} skill, and a ${skill('Lore')} skill for the city you lived in as a street urchin (such as Absalom Lore or Magnimar Lore). You gain the ${feat('Pickpocket')} skill feat.`,
  } }], 'pf2e')
  const options = backgroundVariants(entries, ['Cooking Lore', 'Iomedae Lore'])
  expect(options.map(option => option.value)).toEqual(['Street Urchin (Absalom)', 'Street Urchin (Kenabres)', 'Street Urchin (Magnimar)'])
  for (const city of ['Absalom', 'Kenabres', 'Katapesh', 'Magnimar']) {
    const background = entries.find(entry => entry.name === `Street Urchin (${city})`)!
    const saved: Character = JSON.parse(JSON.stringify({ ...base, background: background.name }))
    expect(ranksAt(saved, entries)).toMatchObject({ Thievery: 1, [`${city} Lore`]: 1 })
    expect(ranksAt({ ...saved, level: 20 }, entries)[`${city} Lore`]).toBe(1)
    expect(backgroundLoreSlots(saved, entries)).toEqual([])
    expect(background.data.feat).toBe('Pickpocket')
    expect(boostSlots(saved, entries).find(slot => slot.key === 'background:0')?.options).toEqual(['dex', 'con'])
  }
  const legacy: Character = { ...base, background: 'Street Urchin', backgroundLores: { 'Street Urchin': ['Old City Lore'] } }
  expect(ranksAt(legacy, entries)).toMatchObject({ Thievery: 1, 'Old City Lore': 1 })
})

it('offers Grifter Lore variants and preserves saved training', () => {
  const entries = compile('Grifter', `You're trained in ${skill('Deception')} and a ${skill('Lore')} skill related to a profession or subject you fake expertise in.
You gain the ${feat('Charming Liar')} skill feat.`, ['Deception', 'Lore related to a profession or subject you fake expertise in'], ['Charming Liar'])
  const variants = backgroundVariants(entries, ['Abadar Lore', 'Zon-Shelyn Lore', 'Forest Lore', 'Accounting Lore'])
  expect(variants.map(option => option.value)).toEqual(expect.arrayContaining([
    'Grifter (Accounting Lore)', 'Grifter (Physical Science Lore)', 'Grifter (First Ones Lore)',
  ]))
  expect(variants.map(option => option.value)).not.toContain('Grifter (Forest Lore)')
  for (const lore of ['Accounting Lore', 'Physical Science Lore', 'First Ones Lore']) {
    const c: Character = { ...base, background: 'Grifter', backgroundLores: { Grifter: [lore] } }
    expect(ranksAt(c, entries)).toMatchObject({ Deception: 1, [lore]: 1 })
  }
  expect(entries[0].data.feat).toBe('Charming Liar')
})

it('shares selected deities across characters without duplicates or deleted characters', () => {
  const characters: Character[] = [
    { ...base, deity: '  Zon-Shelyn ' }, { ...base, deity: 'zon-shelyn' }, { ...base, deity: 'Abadar' },
    { ...base, deity: 'Deleted deity', deleted: true }, { ...base, deity: '  ' },
    { ...base, background: 'Acolyte (Sarenrae Lore)' },
    { ...base, feats: [{ name: 'Free Heart', type: 'Ancestry Feat', level: 1, choice: 'Acolyte (Meyel Lore)' }] },
  ]
  expect(characterDeityLores(characters)).toEqual(['Abadar Lore', 'Meyel Lore', 'Sarenrae Lore', 'Zon-Shelyn Lore'])
})

it('uses only Acolyte and restores its actual benefits for legacy deity Lore variants', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const official = mapAonHits(hits.filter(hit => hit._source?.name === 'Acolyte' && hit._source?.category === 'background'), 'pf2e')
  expect(backgroundVariants(official).map(option => option.value)).toEqual(['Acolyte'])
  const catalog = compile('Acolyte', `You're trained in ${skill('Religion')} and ${skill('Scribing Lore')}.
You gain the ${feat('Student of the Canon')} skill feat.`, ['Religion', 'Scribing Lore'], ['Student of the Canon'])
  expect(backgroundVariants(catalog, ['Zon-Shelyn Lore']).map(option => option.value)).toEqual(['Acolyte'])
  expect(backgroundSkills(catalog[0])).toEqual(['Religion', 'Scribing Lore'])
  const saved: Character = JSON.parse(JSON.stringify({ ...base, background: 'Acolyte (Zon-Shelyn Lore)' }))
  const restored = normalizeAcolyte(saved)
  expect(restored.background).toBe('Acolyte')
  expect(ranksAt(restored, catalog)).toMatchObject({ Religion: 1, 'Scribing Lore': 1 })
  expect(ranksAt(restored, catalog)['Zon-Shelyn Lore'] ?? 0).toBe(0)
  expect(catalog[0].data.feat).toBe('Student of the Canon')
  const freeHeart = normalizeAcolyte({ ...base, feats: [{ name: 'Free Heart', type: 'Ancestry Feat', level: 1, choice: 'Acolyte (Meyel Lore)' }] })
  expect(freeHeart.feats[0].choice).toBe('Acolyte')
  expect(normalizeAcolyte(base)).toBe(base)
})

it('lists only deity variants for Disciple, including Zon-Shelyn, with matching grants and boosts', () => {
  const entries = mapAonHits([
    { _id: 'disciple', _source: { name: 'Disciple', category: 'background', markdown:
      `You're trained in a skill listed in your deity's divine skill entry and one Lore skill related to your deity. You gain the ${feat('Religious Talisman')} skill feat.` } },
    { _id: 'abadar', _source: { name: 'Abadar', category: 'deity', skill: ['Society'], attribute: ['Constitution', 'Intelligence'] } },
    { _id: 'zon-shelyn', _source: { name: 'Zon-Shelyn', category: 'deity', skill: ['Crafting'], attribute: ['Constitution', 'Charisma'] } },
    { _id: 'atheism', _source: { name: 'Atheism', category: 'deity' } },
  ], 'sf2e')
  const backgrounds = entries.filter(entry => entry.kind === 'background')
  expect(backgroundVariants(backgrounds, ['Cooking Lore']).map(option => option.value))
    .toEqual(['Disciple (Abadar)', 'Disciple (Zon-Shelyn)'])
  const c: Character = { ...base, systems: ['sf2e'], background: 'Disciple (Abadar)' }
  expect(ranksAt(c, entries)).toMatchObject({ Society: 1, 'Abadar Lore': 1 })
  expect(backgroundLoreCount(backgrounds.find(entry => entry.name === c.background))).toBe(0)
  expect(backgrounds.find(entry => entry.name === c.background)?.data.feat).toBe('Religious Talisman')
  expect(boostSlots(c, entries).find(slot => slot.key === 'background:0')?.options).toEqual(['con', 'int'])
  const zon: Character = { ...c, background: 'Disciple (Zon-Shelyn)' }
  expect(boostSlots(zon, entries).find(slot => slot.key === 'background:0')?.options).toEqual(['con', 'cha'])
  expect(backgroundSkillSlots(zon, entries)).toMatchObject([{ options: ['Crafting', 'Intimidation'], value: '' }])
  for (const choice of ['Crafting', 'Intimidation', 'Society']) {
    const saved: Character = JSON.parse(JSON.stringify({ ...zon, backgroundSkillChoices: { [zon.background!]: choice } }))
    const ranks = ranksAt(saved, entries)
    expect(ranks['Zon-Shelyn Lore']).toBe(1)
    expect(ranks.Crafting ?? 0).toBe(Number(choice === 'Crafting'))
    expect(ranks.Intimidation ?? 0).toBe(Number(choice === 'Intimidation'))
    expect(ranks.Society ?? 0).toBe(0)
    expect(ranksAt({ ...saved, background: undefined }, entries)[choice] ?? 0).toBe(0)
  }
})

it('gives Martial Disciple exactly two variants with the matching skill feat', () => {
  const entries = compile('Martial Disciple', `You're trained in your choice of ${skill('Acrobatics')} or ${skill('Athletics')},
and ${skill('Warfare Lore')}. You gain ${feat('Cat Fall')} if you chose Acrobatics or ${feat('Quick Jump')} if you chose Athletics.`,
  ['Acrobatics', 'Athletics', 'Warfare Lore'])
  expect(backgroundVariants(entries).map(option => option.value)).toEqual([
    'Martial Disciple (Acrobatics)', 'Martial Disciple (Athletics)',
  ])
  for (const [chosen, other, granted] of [['Acrobatics', 'Athletics', 'Cat Fall'], ['Athletics', 'Acrobatics', 'Quick Jump']]) {
    const entry = entries.find(entry => entry.name === `Martial Disciple (${chosen})`)!
    expect(entry.data.feat).toBe(granted)
    const ranks = ranksAt({ ...base, background: entry.name }, entries)
    expect(ranks[chosen]).toBe(1)
    expect(ranks['Warfare Lore']).toBe(1)
    expect(ranks[other] ?? 0).toBe(0)
  }
  expect(backgroundSkills(entries[0])).toEqual(['Warfare Lore'])
})

it('restricts Scholar Assurance to the selected Scholar variant', () => {
  const entries = compile('Scholar', `You're trained in ${skill('Arcana')}, ${skill('Nature')}, ${skill('Occultism')}, or ${skill('Religion')},
and ${skill('Academia Lore')}. You gain the ${feat('Assurance')} skill feat.`,
  ['Arcana', 'Nature', 'Occultism', 'Religion', 'Academia Lore'], ['Assurance'])
  const c = { ...base, background: 'Scholar (Nature)' }
  const slot = plannedSlots(c, entries).find(slot => slot.grantedFeat === 'Assurance')!
  expect(slot.grantedBy).toBe(c.background)
  expect(featChoiceOptions('Assurance', c, entries, slot.key)).toEqual(['Nature'])
  expect(backgroundVariants(entries)).toHaveLength(4)
})

it('keeps independent Lore choices and conditional feat choices paired', () => {
  const entries = compile('Conservator', `You're trained in either the ${skill('Crafting')} skill or the ${skill('Thievery')} skill,
and you're trained in either the ${skill('Accounting Lore')} or the ${skill('Underworld Lore')} skill.
If you selected Crafting, you gain the ${feat('Quick Repair')} skill feat.
If you chose Thievery, you gain the ${feat('Assurance (Thievery)')} skill feat.`)
  const variants = backgroundVariants(entries)
  expect(variants).toHaveLength(4)
  for (const { background } of variants) {
    expect(backgroundSkills(background)).toHaveLength(2)
    expect(background.data.feat).toBe(background.name.includes('(Crafting,') ? 'Quick Repair' : 'Assurance')
    if (background.data.feat === 'Assurance') expect(background.data.background_choice_Assurance).toBe('Thievery')
  }
})

it.each([
  ['Driving Lore or Piloting Lore', ['Driving Lore', 'Piloting Lore']],
  ['Augmentation or Life Science Lore Lore', ['Augmentation Lore', 'Life Science Lore']],
  ['Darklands, Desert, or Jungle Lore', ['Darklands Lore', 'Desert Lore', 'Jungle Lore']],
])('splits shared Lore suffixes and malformed indexed alternatives: %s', (label, choices) => {
  const entries = compile('Driver', `You're trained in ${skill('Acrobatics')} and the ${skill(label)} skill.
You gain the ${feat('Assurance')} skill feat with the chosen lore.`, ['Acrobatics', label], ['Assurance'])
  const variants = backgroundVariants(entries)
  expect(variants.map(variant => variant.background.data.background_choice_Assurance)).toEqual(choices)
  for (const { background } of variants) expect(backgroundSkills(background)).toEqual([
    'Acrobatics', background.data.background_choice_Assurance,
  ])
})

it('includes an unlinked Lore alternative without granting both', () => {
  const entries = compile('Driver', `You're trained in ${skill('Acrobatics')} and the ${skill('Driving Lore Lore')} skill or Piloting Lore.
You gain the ${feat('Assurance')} skill feat with the chosen lore.`,
  ['Acrobatics', 'Driving Lore Lore or Piloting Lore'])
  expect(backgroundVariants(entries).map(option => option.value)).toEqual(['Driver (Driving Lore)', 'Driver (Piloting Lore)'])
  expect(entries[1].data.feat).toBe('Assurance')
})

it('keeps named lineage packages separate and recovers unlinked fixed Lore', () => {
  const entries = compile('Brevic Noble', `Choose one lineage.

**Garess**: You're trained in ${skill('Crafting')} and the Architecture Lore skill. You gain the ${feat('Specialty Crafting')} skill feat.

**Lebeda**: You're trained in ${skill('Society')} and the Mercantile Lore skill. You gain the ${feat('Multilingual')} skill feat.`)
  expect(backgroundSkills(entries[0])).toEqual([])
  expect(backgroundVariants(entries).map(option => [option.value, option.background.data.skill, option.background.data.feat])).toEqual([
    ['Brevic Noble (Garess)', 'Crafting, Architecture Lore', 'Specialty Crafting'],
    ['Brevic Noble (Lebeda)', 'Society, Mercantile Lore', 'Multilingual'],
  ])
})

it('uses only named Lore examples for each skill variant', () => {
  const entries = compile('Animal Wrangler', `You're trained in ${skill('Athletics')} or ${skill('Nature')},
and a ${skill('Lore')} skill related to an animal (such as ${skill('Equine Lore')} or ${skill('Feline Lore')}).
You gain ${feat('Titan Wrestler')} if you chose Athletics or ${feat('Train Animal')} if you chose Nature.`,
  ['Athletics', 'Nature', 'Lore related to an animal (such as Equine Lore or Feline Lore)'])
  expect(backgroundVariants(entries).map(option => option.value)).toEqual([
    'Animal Wrangler (Athletics) (Equine Lore)', 'Animal Wrangler (Athletics) (Feline Lore)',
    'Animal Wrangler (Nature) (Equine Lore)', 'Animal Wrangler (Nature) (Feline Lore)',
  ])
  expect(backgroundLoreCount(entries[1])).toBe(1)
  expect(backgroundSkills(entries[1])).toEqual(['Athletics'])
})

it.each(['Scout', 'Nomad'])('keeps saved terrain choices for %s', name => {
  const entries = compile(name, `You're trained in ${skill('Survival')} and a ${skill('Lore')} skill related to one terrain.`,
    ['Survival', 'Lore related to one terrain'])
  if (name === 'Scout') expect(backgroundVariants(entries).map(option => option.value)).toEqual([name])
  const c = { ...base, background: name, backgroundTerrainLore: { [name]: 'Forest' } }
  expect(backgroundSkills(entries[0], JSON.parse(JSON.stringify(c)))).toEqual(['Survival', 'Forest Lore'])
  expect(backgroundLoreSlots(c, entries).map(slot => slot.value)).toEqual(['Forest Lore'])
})

it('offers the nine Nomad terrain variants and grants selected Lore', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const nomad = mapAonHits(hits.filter(hit => hit._source?.name === 'Nomad'
    && hit._source?.category === 'background'), 'pf2e')[0]
  const terrains = ['Aquatic', 'Arctic', 'Desert', 'Forest', 'Mountain', 'Plains', 'Sky', 'Swamp', 'Underground']
  const variants = backgroundVariants([nomad])
  expect(variants.map(option => option.value)).toEqual(terrains.map(terrain => `Nomad (${terrain})`))
  expect(backgroundLoreChoiceOptions(nomad)).toEqual(terrains.map(terrain => `${terrain} Lore`))
  for (const option of variants) {
    const c = { ...base, background: 'Nomad', backgroundLores: { Nomad: [option.lore!] } }
    expect(backgroundSkills(nomad, c)).toEqual(['Survival', option.lore])
    expect(backgroundLoreSlots(c, [nomad]).map(slot => slot.value)).toEqual([option.lore])
  }
  // Previously selected terrain remains intact even when no longer offered.
  const c = { ...base, background: 'Nomad', backgroundLores: { Nomad: ['Volcanic Lore'] } }
  expect(backgroundSkills(nomad, c)).toEqual(['Survival', 'Volcanic Lore'])
  expect(backgroundLoreSlots(c, [nomad]).map(slot => slot.value)).toEqual(['Volcanic Lore'])
})

it('offers relevant Lore options for open background choices', () => {
  const grifter = compile('Grifter', "You're trained in a Lore skill related to a profession.",
    ['Deception', 'Lore related to a profession'])[0]
  const terrain = compile('Scout', "You're trained in a Lore skill related to one terrain.",
    ['Survival', 'Lore related to one terrain'])[0]
  const cultist = compile('Cultist', "You're trained in a Lore skill related to your deity or cult.",
    ['Occultism', 'Lore related to your deity or cult'])[0]
  expect(backgroundLoreChoiceOptions(grifter)).toContain('Accounting Lore')
  expect(backgroundLoreChoiceOptions(grifter)).not.toContain('Forest Lore')
  expect(backgroundLoreChoiceOptions(terrain)).toContain('Forest Lore')
  expect(backgroundLoreChoiceOptions(terrain)).not.toContain('Accounting Lore')
  expect(backgroundLoreChoiceOptions(cultist, ['Abadar Lore'], 'Iomedae')).toEqual(['Abadar Lore', 'Iomedae Lore'])
})

it('offers Cultist variants for identified deity Lores while preserving saved open Lore', () => {
  const entries = compile('Cultist', `You're trained in ${skill('Occultism')} and a ${skill('Lore')} skill related to your deity or cult.`,
    ['Occultism', 'Lore related to your deity or cult.'])
  expect(backgroundVariants(entries).map(option => option.value)).toEqual(['Cultist'])
  const variants = backgroundVariants(entries, ['Abadar Lore', 'Iomedae Lore'])
  expect(variants.map(option => option.value)).toEqual(['Cultist (Abadar Lore)', 'Cultist (Iomedae Lore)'])
  const c = { ...base, background: 'Cultist', backgroundLores: { Cultist: ['Iomedae Lore'] } }
  expect(backgroundSkills(entries[0], JSON.parse(JSON.stringify(c)))).toEqual(['Occultism', 'Iomedae Lore'])
  expect(skillRankBudget(c, entries).trained).toBe(skillRankBudget({ ...c, backgroundLores: undefined }, entries).trained)
  expect(ranksAt(c, entries)['Iomedae Lore']).toBe(1)
  expect(ranksAt({ ...c, background: undefined }, entries)['Iomedae Lore']).toBeUndefined()
  expect(backgroundSkills(entries[0], { ...c, backgroundLores: { Cultist: ['Arcana', 'Extra Lore'] } })).toEqual(['Occultism'])
})

it('offers Cultist variants for catalog deities without requiring a selected deity', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const catalog = mapAonHits(hits.filter(hit => hit._source?.name === 'Cultist' && hit._source?.category === 'background'
    || ['Abadar', 'Sarenrae'].includes(String(hit._source?.name)) && hit._source?.category === 'deity'), 'pf2e')
  const background = catalog.find(entry => entry.kind === 'background' && entry.name === 'Cultist')!
  const deities = catalog.filter(entry => entry.kind === 'deity')
  const sarenrae = deities.find(entry => entry.name === 'Sarenrae')!
  expect(sarenrae).toBeDefined()
  const otherSystem = { ...sarenrae, id: 'other-system', name: 'Other System', systems: ['sf2e'] as const }
  const deleted = { ...sarenrae, id: 'deleted', name: 'Deleted', deleted: true }
  const all = [...deities, { ...otherSystem, systems: [...otherSystem.systems] }, deleted]
  const variants = backgroundVariants([background], ['sarenrae Lore'], all)
  expect(variants.map(option => option.value)).toContain('Cultist (Abadar Lore)')
  expect(variants.filter(option => option.value.toLowerCase() === 'cultist (sarenrae lore)')).toHaveLength(1)
  expect(variants.map(option => option.value)).not.toContain('Cultist (Other System Lore)')
  expect(variants.map(option => option.value)).not.toContain('Cultist (Deleted Lore)')
  const character = { ...base, background: 'Cultist', backgroundLores: { Cultist: ['Sarenrae Lore'] } }
  expect(ranksAt(character, catalog)).toMatchObject({ Occultism: 1, 'Sarenrae Lore': 1 })
  expect(background.data.feat).toBe('Schooled in Secrets')
  expect(backgroundLoreChoiceOptions(background, [], undefined, all)).toContain('Sarenrae Lore')
})

it('enforces multiple Lore slots, uniqueness, and Lore-only grants without Additional Lore scaling', () => {
  const entries = compile('Time Traveler', `You are trained in three ${skill('Lore')} skills of your choice.`)
  const previous = { autoLores: getSettings().autoLores, skillTokenConversion: getSettings().skillTokenConversion }
  try {
    updateSettings({ autoLores: false, skillTokenConversion: true })
    const c = { ...base, level: 20, background: 'Time Traveler',
      backgroundLores: { 'Time Traveler': ['Ancient History Lore', 'ancient history Lore', 'Arcana', 'Extra Lore'] } }
    expect(backgroundLoreSlots(c, entries)).toHaveLength(3)
    expect(backgroundSkills(entries[0], c)).toEqual(['Ancient History Lore'])
    expect(ranksAt(c, entries)['Ancient History Lore']).toBe(1)
    expect(ranksAt(c, entries)['Extra Lore']).toBeUndefined()
  } finally { updateSettings(previous) }
})

it('restricts Reborn Soul bonus increases to its two chosen Lore skills', () => {
  const entries = compile('Reborn Soul', `You become trained in two ${skill('Lore')} skills.
At 3rd level, 7th level, and 15th level, you receive skill increases, which you can apply only to these Lore skills.`)
  const previous = { autoLores: getSettings().autoLores, skillTokenConversion: getSettings().skillTokenConversion }
  try {
    updateSettings({ autoLores: false, skillTokenConversion: true })
    const c = { ...base, level: 7, background: 'Reborn Soul',
      backgroundLores: { 'Reborn Soul': ['Ancient History Lore', 'Farming Lore'] }, skillPicks: ['Athletics'] }
    const slots = backgroundLoreIncreaseSlots(c, entries)
    expect(slots.map(slot => slot.level)).toEqual([3, 7])
    const spent = { ...c, skillIncreases: Object.fromEntries(slots.map(slot => [slot.key, 'Ancient History Lore'])) }
    expect(ranksAt(spent, entries)['Ancient History Lore']).toBe(3)
    expect(ranksAt(spent, entries, 7)['Ancient History Lore']).toBe(2)
    expect(ranksAt({ ...spent, background: undefined }, entries)['Ancient History Lore']).toBeUndefined()
    const invalid = { ...c, skillIncreases: { [slots[0].key]: 'Athletics' } }
    expect(ranksAt(invalid, entries).Athletics).toBe(1)
    expect(skillRankBudget(invalid, entries)).toEqual(skillRankBudget(c, entries))
    expect(skillTokenPurchase({ ...c, skillIncreases: { 3: 'Crafting', 5: 'Crafting', 7: 'Crafting' } },
      entries, 'Athletics', 2)).toBeUndefined()
    expect(skillTokenPurchase({ ...c, skillIncreases: { 3: 'Crafting', 5: 'Crafting', 7: 'Crafting' } },
      entries, 'Ancient History Lore', 2)).toBeDefined()
  } finally { updateSettings(previous) }
})

it('offers a Kyonin variant for Refugee', () => {
  const entries = compile('Refugee', `You're trained in ${skill('Society')} and a ${skill('Lore')} skill related to the settlement you came from.
You gain the ${feat('Streetwise')} skill feat.`, ['Society', 'Lore related to the settlement you came from.'], ['Streetwise'])
  expect(backgroundVariants(entries, []).map(option => option.value)).toContain('Refugee (Kyonin)')
})
