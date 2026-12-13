// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import snapshot from '../public/data/aon-sf2e.json?raw'
import pfSnapshot from '../public/data/aon-pf2e.json?raw'
import { mapAonHits } from './aon'
import { bulkLimits, eligibleFeats, featChoiceOptions, hasParryWeapon, ownedWeapons, plannedSlots, resistances, weaponAttack } from './builder'
import { CREATIVE_COMBAT_CHOICES } from './corpsefolk'
import { grantedFeatSpells } from './featSpells'
import { DHAMPIR_FANGS, FIST, homebrewCharacterOptions } from './supplemental'
import { FeatSlots, SearchableFeatSlots } from './FeatSlots'
import { WeaponList } from './GearSection'
import { SkillsSection } from './SkillsSection'
import { characterSize } from './heritages'
import type { Character } from './types'

const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
const names = ['Biting Corpsefolk', 'Partial Corpsefolk', 'Shambling Corpsefolk', 'A Life for a Life',
  'Creative Combat', 'Forbidding Ward', 'Stabilize', 'Bone Shards', 'Coagulation', "Death's Indifference", 'Hulking Corpsefolk']
const entries = mapAonHits(hits.filter(hit => names.includes(String(hit._source?.name))
  && ['feat', 'spell'].includes(String(hit._source?.category))), 'sf2e')
const base: Character = {
  id: 'corpsefolk', name: 'Test', systems: ['sf2e'], level: 5, ancestry: 'Corpsefolk',
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const feat = (name: string, choice: string, slot: string) => ({
  name, choice, slot, type: 'Ancestry Feat', level: 1,
})

it('applies Hulking Corpsefolk size and melee reach only while the feat is active', () => {
  const c: Character = { ...base, level: 5, feats: [
    feat('Biting Corpsefolk', 'Claws', 'ancestry:1:0'),
    { ...feat('Hulking Corpsefolk', '', 'ancestry:5:0'), level: 5 },
  ] }
  const claw = ownedWeapons(c, entries).find(weapon => weapon.name === 'Claw')!
  expect(entries.some(entry => entry.kind === 'feat' && entry.name === 'Hulking Corpsefolk')).toBe(true)
  expect(characterSize(c, entries)).toBe('Large')
  expect(bulkLimits(c, entries).size).toBe('Large')
  expect(weaponAttack(c, entries, claw).reach).toBe(10)
  expect(weaponAttack({ ...c, level: 4 }, entries, claw).reach).toBe(5)
  expect(characterSize({ ...c, level: 4 }, entries)).toBe('Medium')
  expect(characterSize({ ...c, feats: c.feats.slice(0, 1) }, entries)).toBe('Medium')
  expect(characterSize({ ...c, systems: ['pf2e'] }, entries)).toBe('Medium')
  expect(renderToStaticMarkup(<SkillsSection c={c} entries={entries} save={() => {}} part="defense" />))
    .toContain('<small>Size</small><b>Large</b>')

  const weapon = (name: string) => ({ id: name, name, potency: 0, striking: 0, runes: [] })
  const reachWeapon = { ...entries[0], id: 'reach-weapon', name: 'Reach Weapon', kind: 'weapon' as const,
    traits: ['Reach'], data: { weapon_type: 'Melee', weapon_category: 'Martial', damage: '1d8 piercing' } }
  const rangedWeapon = { ...reachWeapon, id: 'ranged-weapon', name: 'Ranged Weapon',
    traits: [], data: { weapon_type: 'Ranged', weapon_category: 'Martial', damage: '1d8 piercing', range: 60 } }
  expect(weaponAttack(c, [...entries, reachWeapon], weapon(reachWeapon.name)).reach).toBe(15)
  expect(weaponAttack(c, [...entries, rangedWeapon], weapon(rangedWeapon.name)).reach).toBe(0)
})

it('adds active Coagulation and lineage-specific Death’s Indifference resistances', () => {
  for (const [lineage, damage] of [['Biting Corpsefolk', 'Slashing'], ['Partial Corpsefolk', 'Piercing'],
    ['Shambling Corpsefolk', 'Bludgeoning']]) {
    const c = { ...base, level: 13, feats: [feat(lineage, '', 'ancestry:1:0'),
      feat('Coagulation', '', 'ancestry:9:0'), feat("Death's Indifference", '', 'ancestry:13:0')] }
    expect(resistances(c, entries).filter(r => ['Coagulation', "Death's Indifference"].includes(r.source))).toEqual([
      { damage: 'Bleed', value: 13, source: 'Coagulation' },
      { damage: 'Precision', value: 13, source: 'Coagulation' },
      { damage, value: 6, source: "Death's Indifference" },
    ])
    expect(resistances({ ...c, level: 8 }, entries).filter(r => ['Coagulation', "Death's Indifference"].includes(r.source))).toEqual([])
    expect(resistances({ ...c, feats: c.feats.slice(1) }, entries).filter(r => r.source === "Death's Indifference")).toEqual([])
  }
})

it('renders Bone Shards area and critical damage in both weapon views', () => {
  const c = { ...base, level: 13, feats: [feat('Bone Shards', '', 'ancestry:13:0')] }
  const attack = entries.find(entry => entry.kind === 'weapon' && entry.data.granted_by_feat === 'Bone Shards')!
  expect(attack).toMatchObject({ traits: expect.arrayContaining(['Area (cone)']), data: { range: 15 } })
  expect(ownedWeapons(c, entries).some(w => w.name === 'Bone Shards')).toBe(true)
  for (const displayOnly of [false, true]) {
    const html = renderToStaticMarkup(<WeaponList c={c} entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(html).toContain('>Area (Cone 15)</button>')
    expect(html).toContain('Ranged (Cone 15) Attack')
    expect(html).toContain('Ranged (Cone 15) Damage 1d8 Piercing')
    expect(html).toContain('aria-label="Roll Bone Shards: Crit Damage"')
    expect(html).toContain('Crit Damage 2d8 Piercing')
    expect(html).toContain('Crit Effects:<br/>Brawling: Fortitude save against your class DC or slowed 1 until the end of your next turn.')
  }
})

it('upgrades handwraps Decaying to Greater at level 15 for Bone Shards crit damage', () => {
  const pf = mapAonHits(JSON.parse(pfSnapshot).filter((hit: { _source?: { name?: string } }) =>
    ['Decaying', 'Decaying (Greater)'].includes(String(hit._source?.name))), 'pf2e')
  const all = [...entries, ...pf]
  const c = { ...base, level: 15, feats: [feat('Bone Shards', '', 'ancestry:13:0')],
    handwraps: { potency: 3, striking: 3, runes: ['Decaying'] } }
  const weapons = ownedWeapons(c, all).filter(w => w.name === 'Bone Shards')
  const html = renderToStaticMarkup(<WeaponList c={{ ...c, weapons }} entries={all} save={() => {}} />)
  expect(html).toContain('Crit Damage: 4d4 Persistent Void.')
  expect(html).not.toContain('Decaying: 2d4 persistent void damage')
})

it('offers distinct repeat choices and enforces lineage exclusivity including the biting exception', () => {
  const first = { key: 'ancestry:1:0', category: 'ancestry' as const, level: 1 }
  const later = { key: 'ancestry:5:0', category: 'ancestry' as const, level: 5 }
  const biting = { ...base, feats: [feat('Biting Corpsefolk', 'Claws', first.key)] }
  expect(entries.filter(entry => ['Biting Corpsefolk', 'Partial Corpsefolk', 'Shambling Corpsefolk'].includes(entry.name))
    .every(entry => entry.traits.includes('Lineage'))).toBe(true)
  expect(featChoiceOptions('Biting Corpsefolk', biting, entries, later.key)).toEqual(['Teeth'])
  expect(featChoiceOptions('Biting Corpsefolk', biting, entries, first.key)).toEqual(['Claws', 'Teeth'])
  expect(featChoiceOptions('Biting Corpsefolk',
    { ...biting, feats: [feat('Biting Corpsefolk', 'Claw', first.key)] }, entries, later.key)).toEqual(['Teeth'])
  expect(eligibleFeats(entries, biting, later).map(entry => entry.name)).toContain('Biting Corpsefolk')
  expect(eligibleFeats(entries, biting, first).map(entry => entry.name)).toContain('Biting Corpsefolk')
  const twice = { ...biting, feats: [...biting.feats, feat('Biting Corpsefolk', 'Teeth', later.key)] }
  expect(eligibleFeats(entries, twice, { ...later, key: 'ancestry:9:0', level: 9 }).map(entry => entry.name))
    .not.toContain('Biting Corpsefolk')
  for (const lineage of ['Partial Corpsefolk', 'Shambling Corpsefolk']) {
    const c = { ...base, feats: [feat(lineage, '', 'ancestry:1:other')] }
    expect(eligibleFeats(entries, c, first).map(entry => entry.name)).not.toContain('Biting Corpsefolk')
    expect(eligibleFeats(entries, biting, { ...first, key: 'ancestry:1:other' }).map(entry => entry.name)).not.toContain(lineage)
  }
  const life = { ...base, feats: [feat('A Life for a Life', 'Stabilize', first.key)] }
  expect(featChoiceOptions('A Life for a Life', life, entries, later.key)).toEqual(['Forbidding Ward'])
  expect(eligibleFeats(entries, life, later).map(entry => entry.name)).toContain('A Life for a Life')
  expect(eligibleFeats(entries, { ...life, feats: [...life.feats, feat('A Life for a Life', 'Forbidding Ward', later.key)] },
    { ...later, key: 'ancestry:9:0', level: 9 }).map(entry => entry.name)).not.toContain('A Life for a Life')
})

it('grants Corpsefolk Scion a distinct first-level lineage feat at level 5', () => {
  const scion = homebrewCharacterOptions([]).find(entry => entry.name === 'Corpsefolk Scion')!
  const allEntries = [...entries, scion]
  const c = { ...base, level: 5, feats: [feat('Biting Corpsefolk', 'Claws', 'ancestry:1:0'),
    { name: scion.name, type: 'Ancestry Feat', level: 5, slot: 'ancestry:5:0' }] }
  const slot = plannedSlots(c, allEntries).find(item => item.grantedBy === scion.name)!
  expect(scion).toMatchObject({ systems: ['sf2e'], level: 5, traits: ['Corpsefolk'] })
  expect(slot).toMatchObject({ key: 'ancestry:1:corpsefolk-scion:ancestry:5:0', level: 5, category: 'ancestry' })
  expect(eligibleFeats(allEntries, c, slot).map(entry => entry.name)).toEqual([
    'Partial Corpsefolk', 'Shambling Corpsefolk',
  ])
  expect(plannedSlots({ ...c, level: 4 }, allEntries).some(item => item.grantedBy === scion.name)).toBe(false)
})

it('grants each chosen divine innate cantrip at its heightened rank only when active', () => {
  const c = { ...base, feats: [feat('A Life for a Life', 'Stabilize', 'ancestry:1:0'),
    feat('A Life for a Life', 'Forbidding Ward', 'ancestry:5:0')] }
  const grants = grantedFeatSpells(c, entries).filter(grant => grant.source === 'A Life for a Life')
  expect(grants.map(grant => grant.entry.name).sort()).toEqual(['Forbidding Ward', 'Stabilize'])
  expect(grants.every(grant => grant.rank === 3 && grant.rule.tradition === 'divine'
    && grant.rule.frequency === 'at will' && grant.rule.heightened)).toBe(true)
  expect(grantedFeatSpells({ ...c, level: 1 }, entries).filter(grant => grant.source === 'A Life for a Life')
    .map(grant => grant.entry.name)).toEqual(['Stabilize'])
})

it('grants both selected attacks with level-gated critical specialization and removes stale attacks', () => {
  const c = { ...base, feats: [feat('Biting Corpsefolk', 'Claws', 'ancestry:1:0'),
    feat('Biting Corpsefolk', 'Teeth', 'ancestry:5:0')] }
  expect(ownedWeapons(c, entries).filter(weapon => weapon.name === 'Jaws')).toHaveLength(1)
  expect(ownedWeapons(c, entries).filter(weapon => weapon.name === 'Claw')).toHaveLength(1)
  const attacks = ownedWeapons(c, entries).filter(weapon => weapon.id.startsWith('sf2e:corpsefolk:'))
  expect(attacks).toHaveLength(2)
  const claw = attacks.find(weapon => weapon.name === 'Claw')!
  const jaws = attacks.find(weapon => weapon.name === 'Jaws')!
  const html = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: attacks }} entries={entries} save={() => {}} />)
  expect(html).toContain('aria-haspopup="dialog">Claws</button>')
  expect(html).toContain('aria-haspopup="dialog">Teeth</button>')
  expect(html.match(/Crit Effects:<br\/>Brawling: Fortitude save against your class DC or slowed 1 until the end of your next turn\./g)).toHaveLength(2)
  expect(weaponAttack(c, entries, claw)).toMatchObject({ damage: '1d6 slashing', criticalSpecialization: true,
    traits: expect.arrayContaining(['Agile', 'Finesse', 'Unarmed']), entry: { data: { weapon_group: 'Brawling' } } })
  expect(weaponAttack(c, entries, jaws)).toMatchObject({ damage: '1d6 piercing', criticalSpecialization: true,
    traits: expect.arrayContaining(['Grapple', 'Unarmed']) })
  expect(weaponAttack({ ...c, level: 4 }, entries, claw).criticalSpecialization).toBe(false)
  expect(renderToStaticMarkup(<WeaponList c={{ ...c, level: 4 }} entries={entries} save={() => {}} />))
    .not.toContain('Crit Effects:<br/>Brawling:')
  expect(ownedWeapons({ ...c, level: 4, weapons: [jaws] }, entries).some(weapon => weapon.id === jaws.id)).toBe(false)
  expect(ownedWeapons({ ...c, systems: ['pf2e'], weapons: attacks }, entries).some(weapon => weapon.id === claw.id)).toBe(false)
})

it('does not duplicate saved imported and supplemental Fangs attacks', () => {
  const pfHits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const catalog = mapAonHits(pfHits.filter(hit => hit._source?.name === 'Fangs' && hit._source?.category === 'feat'), 'pf2e')
  const imported = catalog.find(entry => entry.kind === 'weapon' && entry.data.granted_by_feat === 'Fangs')!
  expect(imported).toBeDefined()
  const saved = (id: string) => ({ id, name: 'Fangs', potency: 0, striking: 0, runes: [] })
  const c: Character = { ...base, systems: ['pf2e', 'sf2e'], heritage: 'Corpsefolk',
    feats: [feat('Fangs', '', 'ancestry:1:0')], weapons: [saved(imported.id), saved(DHAMPIR_FANGS.id)] }
  expect(ownedWeapons(c, catalog).filter(weapon => weapon.name === 'Fangs').map(weapon => weapon.id)).toEqual([imported.id])
  expect(ownedWeapons({ ...c, weapons: [saved(DHAMPIR_FANGS.id), saved(imported.id)] }, catalog)
    .filter(weapon => weapon.name === 'Fangs').map(weapon => weapon.id)).toEqual([DHAMPIR_FANGS.id])
  expect(ownedWeapons({ ...c, weapons: [saved(imported.id), saved('custom-fangs')] }, catalog)
    .filter(weapon => weapon.name === 'Fangs').map(weapon => weapon.id)).toEqual([imported.id, 'custom-fangs'])
  expect(ownedWeapons({ ...c, feats: [] }, catalog).filter(weapon => weapon.name === 'Fangs')).toEqual([])
  expect(ownedWeapons({ ...c, feats: [] }, []).filter(weapon => weapon.name === 'Fangs')).toEqual([])
  expect(ownedWeapons({ ...c, systems: ['sf2e'] }, catalog).filter(weapon => weapon.name === 'Fangs')).toEqual([])
  expect(ownedWeapons({ ...c, feats: [], weapons: [saved('custom-fangs')] }, catalog)
    .filter(weapon => weapon.name === 'Fangs').map(weapon => weapon.id)).toEqual(['custom-fangs'])
})

it('shows and rolls Consume Flesh healing at the current level', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const consume = mapAonHits(hits.filter(hit => hit._source?.name === 'Consume Flesh'
    && hit._source?.category === 'feat'), 'sf2e')
  const c: Character = { ...base, level: 20, feats: [{ ...feat('Consume Flesh', '', 'ancestry:5:0'), level: 5 }] }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<FeatSlots c={c} entries={consume} categories={['ancestry']} save={() => {}} />))
    const button = container.querySelector<HTMLButtonElement>('[aria-label="Roll Consume Flesh: Healing"]')!
    expect(button.textContent?.trim()).toBe('20d6')
    await act(async () => button.click())
    expect(button.textContent?.trim()).toMatch(/^\d+$/)
    expect(Number.parseInt(button.textContent!, 10)).toBeGreaterThanOrEqual(20)
    expect(Number.parseInt(button.textContent!, 10)).toBeLessThanOrEqual(120)
    expect(container.querySelector('[aria-label="Consume Flesh: Healing result"]')).toBeNull()
    await act(async () => button.click())
    expect(button.textContent?.trim()).toBe('20d6')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('adds exactly two selected Creative Combat traits to ancestral attacks, not ordinary fists', () => {
  expect(CREATIVE_COMBAT_CHOICES).toHaveLength(36)
  expect(featChoiceOptions('Creative Combat', base, entries, 'ancestry:1:0')).toEqual(CREATIVE_COMBAT_CHOICES)
  const c = { ...base, feats: [feat('Biting Corpsefolk', 'Claw', 'ancestry:1:0'),
    feat('Creative Combat', 'Parry, Trip', 'ancestry:1:1')] }
  const weapons = ownedWeapons(c, entries)
  const claw = weapons.find(weapon => weapon.id === 'sf2e:corpsefolk:claw')!
  expect(weaponAttack(c, entries, claw).traits).toEqual(expect.arrayContaining(['Parry', 'Trip']))
  expect(hasParryWeapon(c, entries)).toBe(true)
  const fist = { id: FIST.id, name: FIST.name, potency: 0, striking: 0, runes: [] }
  expect(weaponAttack(c, entries, fist).traits).not.toContain('Trip')
  const invalid = { ...c, feats: [c.feats[0], { ...c.feats[1], choice: 'Parry, Parry' }] }
  expect(weaponAttack(invalid, entries, claw).traits).not.toContain('Parry')
  expect(weaponAttack({ ...c, level: 0 }, entries, claw).traits).not.toContain('Trip')
})

it('saves a Creative Combat pair from the ancestry feat picker', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const save = vi.fn()
  try {
    await act(async () => root.render(<SearchableFeatSlots c={{ ...base, level: 1 }} entries={entries}
      categories={['ancestry']} save={save} />))
    await act(async () => {
      const section = container.querySelector('details')!
      section.open = true
      section.dispatchEvent(new Event('toggle'))
    })
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="L01 Ancestry feat"]')!.click())
    const group = [...document.querySelectorAll<HTMLDetailsElement>('.feat-variant-group')]
      .find(element => element.textContent?.includes('Creative Combat'))!
    await act(async () => { group.open = true; group.dispatchEvent(new Event('toggle')) })
    const choice = group.querySelector<HTMLButtonElement>('[aria-label="L01 Ancestry: Creative Combat (Parry, Trip)"]')!
    await act(async () => choice.click())
    expect(save).toHaveBeenCalledWith(expect.objectContaining({
      feats: [expect.objectContaining({ name: 'Creative Combat', choice: 'Parry, Trip', slot: 'ancestry:1:0' })],
    }))
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
