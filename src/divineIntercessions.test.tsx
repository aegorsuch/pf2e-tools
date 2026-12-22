import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { activeFeatsNamed, eligibleFeats, maxHp, movementSpeeds, ownedWeapons, plannedSlots, resistances, savingThrowBreakdown, senses, weaponAttack } from './builder'
import { DIVINE_INTERCESSIONS, divineIntercessionWeaknesses, hasDivineIntercession, syncDivineBoonFeats, TORAG_BOON_FEAT_SLOT } from './divineIntercessions'
import { DivineIntercessions } from './intercessionPicker'
import { SensesAndSpeed, SkillsSection } from './SkillsSection'
import { dailyInnateUses, grantedFeatSpells, unresolvedFeatSpells } from './featSpells'
import { SpellsSection } from './SpellsSection'
import { FeatSlots } from './FeatSlots'
import { WeaponList } from './GearSection'
import type { Character, ContentEntry } from './types'
import { IRUXI_CLAWS, LAMASHTU_MUTATIONS } from './supplemental'

const character = (deity?: string, divineIntercessions?: Character['divineIntercessions']): Character => ({
  id: 'intercessions', systems: ['pf2e'], name: 'Test', level: 1, deity,
  divineIntercessions, abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
})

const deity = (name: string): ContentEntry => ({
  id: name, systems: ['pf2e'], kind: 'deity', source: 'official', name, level: 0,
  traits: [], description: '', data: {}, effects: [], updatedAt: 0,
})

it('offers Desna boons and grants her major boon flight only while active', () => {
  const c = character('Desna', { Desna: ['major-boon'] })
  expect(DIVINE_INTERCESSIONS.Desna.items?.filter(item => item.kind === 'Boon')).toHaveLength(3)
  expect(movementSpeeds(c, []).find(speed => speed.name === 'Fly')).toMatchObject({ feet: 40, source: 'Desna (Major Boon)' })
  expect(movementSpeeds({ ...c, deity: 'Lamashtu' }, []).find(speed => speed.name === 'Fly')).toBeUndefined()
  expect(movementSpeeds({ ...c, divineIntercessions: {} }, []).find(speed => speed.name === 'Fly')).toBeUndefined()
})

it('grants Lamashtu mutation and daily Confusion while their boons are active', () => {
  const confusion = { ...deity('Confusion'), kind: 'spell' as const, level: 4 }
  const c = { ...character('Lamashtu', { Lamashtu: ['minor-boon', 'moderate-boon'] }),
    lamashtuMutation: LAMASHTU_MUTATIONS[1].id }
  expect(DIVINE_INTERCESSIONS.Lamashtu.items?.filter(item => item.kind === 'Boon')).toHaveLength(3)
  expect(LAMASHTU_MUTATIONS).toHaveLength(6)
  const mutation = ownedWeapons(c, []).find(weapon => weapon.id === c.lamashtuMutation)!
  expect(weaponAttack(c, [], mutation)).toMatchObject({ damage: '1d4 bludgeoning', traits: expect.arrayContaining(['Agile', 'Finesse']) })
  expect(grantedFeatSpells(c, [confusion])).toMatchObject([{ entry: { name: 'Confusion' }, rank: 4,
    source: 'Lamashtu (Moderate Boon)', rule: { frequency: 'once per day', tradition: 'divine' } }])
  expect(dailyInnateUses(c, grantedFeatSpells(c, [confusion])[0])?.limit).toBe(1)
  expect(ownedWeapons({ ...c, divineIntercessions: {} }, []).some(weapon => weapon.id === mutation.id)).toBe(false)
  expect(grantedFeatSpells({ ...c, deity: 'Desna' }, [confusion])).toEqual([])
  expect(renderToStaticMarkup(<DivineIntercessions deity={deity('Lamashtu')} selected={['minor-boon']}
    onChange={() => {}} onMutationChange={() => {}} mutation={c.lamashtuMutation} />)).toContain('aria-label="Lamashtu mutation"')
})

it('hides Lamashtu mutation while another claw attack is available without deleting the choice', () => {
  const c: Character = { ...character('Lamashtu', { Lamashtu: ['minor-boon'] }), level: 5, ancestry: 'Lizardfolk',
    feats: [{ name: 'Iruxi Armaments', type: 'Ancestry Feat', level: 1, choice: 'Claws' }],
    lamashtuMutation: LAMASHTU_MUTATIONS[1].id }
  expect(ownedWeapons(c, [IRUXI_CLAWS]).some(weapon => weapon.id === IRUXI_CLAWS.id)).toBe(true)
  expect(ownedWeapons(c, [IRUXI_CLAWS]).some(weapon => weapon.id === c.lamashtuMutation)).toBe(false)
  const claw = ownedWeapons(c, [IRUXI_CLAWS]).find(weapon => weapon.id === IRUXI_CLAWS.id)!
  expect(weaponAttack(c, [IRUXI_CLAWS], claw).traits).toContain('Versatile B')
  expect(weaponAttack({ ...c, divineIntercessions: {} }, [IRUXI_CLAWS], claw).traits).not.toContain('Versatile B')
  expect(weaponAttack({ ...c, lamashtuMutation: LAMASHTU_MUTATIONS[0].id }, [IRUXI_CLAWS], claw).traits).not.toContain('Versatile B')
  const piercing = { ...c, lamashtuMutation: LAMASHTU_MUTATIONS[3].id }
  expect(weaponAttack(piercing, [IRUXI_CLAWS], claw).traits).toContain('Versatile P')
  expect(weaponAttack(piercing, [IRUXI_CLAWS], claw).traits).not.toContain('Versatile B')
  expect(renderToStaticMarkup(<WeaponList c={c} entries={[IRUXI_CLAWS]} save={() => {}} />)).toContain('>Versatile B</button>')
  expect(renderToStaticMarkup(<WeaponList c={piercing} entries={[IRUXI_CLAWS]} save={() => {}} />)).toContain('>Versatile P</button>')
  const existing: ContentEntry = { ...IRUXI_CLAWS, id: 'test:claws', name: 'Test Claws',
    traits: [...IRUXI_CLAWS.traits.filter(trait => trait !== 'Versatile P'), 'Versatile B'] }
  const existingWeapon = { ...claw, id: existing.id, name: existing.name }
  expect(weaponAttack(c, [existing], existingWeapon).traits.filter(trait => trait === 'Versatile B')).toHaveLength(1)
  const plainClaws = { ...existing, traits: IRUXI_CLAWS.traits.filter(trait => trait !== 'Versatile P') }
  expect(weaponAttack(piercing, [plainClaws], existingWeapon).traits).toContain('Versatile P')
  expect(weaponAttack({ ...piercing, divineIntercessions: {} }, [plainClaws], existingWeapon).traits).not.toContain('Versatile P')
  expect(weaponAttack({ ...c, lamashtuMutation: LAMASHTU_MUTATIONS[2].id }, [plainClaws], existingWeapon).traits).not.toContain('Versatile P')
  const existingPiercing = { ...existing, traits: IRUXI_CLAWS.traits }
  expect(weaponAttack(piercing, [existingPiercing], existingWeapon).traits.filter(trait => trait === 'Versatile P')).toHaveLength(1)
  const fist = { ...plainClaws, id: 'test:fist', name: 'Test Fist' }
  expect(weaponAttack(c, [fist], { ...claw, id: fist.id, name: fist.name }).traits).not.toContain('Versatile B')
  expect(weaponAttack(piercing, [fist], { ...claw, id: fist.id, name: fist.name }).traits).not.toContain('Versatile P')
  expect(ownedWeapons({ ...c, feats: [] }, [IRUXI_CLAWS]).some(weapon => weapon.id === c.lamashtuMutation)).toBe(true)
  expect(c.lamashtuMutation).toBe(LAMASHTU_MUTATIONS[1].id)
  const weapon: ContentEntry = { ...deity('Clawed Gauntlet'), kind: 'weapon',
    data: { weapon_category: 'Martial', damage: '1d4 slashing' } }
  expect(ownedWeapons({ ...c, feats: [], weapons: [{ id: 'gauntlet', name: weapon.name, potency: 0, striking: 0, runes: [] }] }, [weapon])
    .some(item => item.id === c.lamashtuMutation)).toBe(true)
  expect(weaponAttack(c, [weapon], { ...claw, id: weapon.id, name: weapon.name }).traits).not.toContain('Versatile B')
})

it('offers Pharasma boons and preserves her Strike benefit without spell helper text', () => {
  const c: Character = { ...character('Pharasma', { Pharasma: ['moderate-boon'] }), level: 5,
    spells: [{ name: 'Vitality Lash', rank: 1, cantrip: true }, { name: 'Fireball', rank: 3, cantrip: false },
      { name: 'Heal', rank: 1, cantrip: false }] }
  const spell: ContentEntry = { ...deity('Vitality Lash'), kind: 'spell', traits: ['Cantrip'], level: 1 }
  const fire: ContentEntry = { ...deity('Fireball'), kind: 'spell', level: 3 }
  const heal: ContentEntry = { ...deity('Heal'), kind: 'spell', level: 1, data: { actions: 'Two Actions' } }
  const sword: ContentEntry = { ...deity('Longsword'), kind: 'weapon',
    data: { weapon_category: 'Martial', damage: '1d8 slashing' } }
  const owned = { id: 'sword', name: sword.name, potency: 0, striking: 0, runes: [] }
  const picker = renderToStaticMarkup(<DivineIntercessions deity={deity('Pharasma')} selected={['moderate-boon']} onChange={() => {}} />)
  expect(picker).toContain('Minor Boon')
  expect(picker).toContain('Moderate Boon')
  expect(picker).toContain('Major Boon')
  expect(picker).toContain('checked=""')
  expect(weaponAttack(c, [sword], owned).additionalDamage).toContainEqual(expect.objectContaining({
    source: 'Pharasma (Moderate Boon)', value: '1 vitality vs. undead',
  }))
  expect(weaponAttack(c, [sword], { ...owned, id: 'mechanic:turret' }).additionalDamage).toEqual([])
  const markup = renderToStaticMarkup(<SpellsSection c={c} entries={[spell, fire, heal]} save={() => {}} />)
  expect(markup).toContain('3d8+3 HP')
  expect(markup).toContain('3d8+27 HP')
  expect(markup).not.toContain('+3 status')
  expect(markup).not.toContain('Pharasma (Moderate Boon)')
  const inactive = { ...c, divineIntercessions: {} }
  expect(weaponAttack(inactive, [sword], owned).additionalDamage).toEqual([])
  expect(renderToStaticMarkup(<SpellsSection c={inactive} entries={[spell, fire]} save={() => {}} />))
    .not.toContain('Pharasma (Moderate Boon)')
  expect(weaponAttack({ ...c, deity: 'Torag' }, [sword], owned).additionalDamage).toEqual([])
})

it('retains per-deity selections but applies the automated boon only for the current deity', () => {
  const c = character('Asmodeus', { Asmodeus: ['moderate-boon'], Erastil: ['minor-boon'] })
  expect(hasDivineIntercession(c, 'Asmodeus', 'moderate-boon')).toBe(true)
  expect(resistances(c, [])).toContainEqual({ damage: 'Fire', value: 5, source: 'Asmodeus (Moderate Boon)' })
  expect(senses(c, [])).toContainEqual({ value: 'Darkvision', source: 'Asmodeus (Moderate Boon)' })

  const changedDeity = { ...c, deity: 'Erastil' }
  expect(hasDivineIntercession(changedDeity, 'Asmodeus', 'moderate-boon')).toBe(false)
  expect(changedDeity.divineIntercessions?.Asmodeus).toContain('moderate-boon')
  expect(resistances(changedDeity, [])).toEqual([])
  expect(senses(changedDeity, [])).toEqual([])
})

it('preserves old curse selections without applying hidden fire weakness', () => {
  const c = character('Asmodeus', { Asmodeus: ['minor-curse'] })
  expect(divineIntercessionWeaknesses(c)).toEqual([])
  expect(c.divineIntercessions?.Asmodeus).toEqual(['minor-curse'])
  expect(divineIntercessionWeaknesses({ ...c, deity: 'Erastil' })).toEqual([])
  expect(divineIntercessionWeaknesses(character('Asmodeus'))).toEqual([])
  const defense = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} part="defense" />)
  expect(defense).not.toContain('Asmodeus (Minor Curse)')
})

it('does not apply hidden saved major-curse penalties', () => {
  const c = { ...character('Asmodeus', { Asmodeus: ['major-curse'] }), ancestry: 'Human', className: 'Fighter' }
  const entries: ContentEntry[] = [
    { ...deity('Human'), id: 'human', kind: 'ancestry', data: { hp: 8 } },
    { ...deity('Fighter'), id: 'fighter', kind: 'class', data: { hp: 8 } },
  ]
  expect(maxHp(c, entries)).toBe(maxHp({ ...c, divineIntercessions: undefined }, entries))
  expect(savingThrowBreakdown(c, entries, 'Fortitude').parts)
    .not.toContainEqual({ label: 'Asmodeus Major Curse: drained 4 (condition)', value: -4 })
  expect(savingThrowBreakdown(c, entries, 'Reflex').parts.some(part => part.label.includes('drained'))).toBe(false)
})

it('shows selectable intercessions with official source links and explicit unavailable states', () => {
  const markup = renderToStaticMarkup(<DivineIntercessions deity={deity('Torag')}
    selected={['major-boon']} onChange={() => {}} />)
  expect(markup).toContain('Major Boon')
  expect(markup).toContain('checked=""')
  expect(markup).toContain('Minor Boon:</strong> Once,')
  expect(markup).not.toContain('Curse')
  expect(markup).not.toContain('Track only;')
  expect(markup).toContain('https://2e.aonprd.com/Deities.aspx?ID=294')

  for (const name of ['Green Faith', 'Lao Shu Po']) {
    const section = DIVINE_INTERCESSIONS[name]
    expect(section.unavailable).toMatch(/intercessions/)
    expect(renderToStaticMarkup(<DivineIntercessions deity={deity(name)} selected={[]} onChange={() => {}} />))
      .toContain(section.unavailable)
  }
})

it('marks longbow Volley as beneficial-only with Erastil and restores normal range and Volley when inactive', () => {
  const longbow: ContentEntry = { ...deity('Composite Longbow'), kind: 'weapon',
    traits: ['Volley 30 ft.', 'Propulsive'], data: { range: 100, weapon_type: 'Ranged', damage: '1d8 piercing' } }
  const shortbow = { ...longbow, name: 'Shortbow', traits: [], data: { ...longbow.data, range: 60 } }
  const entries = [longbow, shortbow]
  const c = character('Erastil', { Erastil: ['moderate-boon'] })
  const bow = { id: 'bow', name: longbow.name, potency: 0, striking: 0, runes: [] }
  expect(weaponAttack(c, entries, bow)).toMatchObject({ range: 200, traits: ['Propulsive', 'Volley (if beneficial)'] })
  expect(weaponAttack(c, entries, { ...bow, name: shortbow.name }).range).toBe(60)
  for (const inactive of [{ ...c, deity: 'Torag' }, { ...c, divineIntercessions: {} }]) {
    expect(weaponAttack(inactive, entries, bow).range).toBe(100)
    expect(weaponAttack(inactive, entries, bow).traits).toContain('Volley 30 ft.')
  }
  expect(longbow.data.range).toBe(100)
  expect(longbow.traits).toContain('Volley 30 ft.')
})

it('grants Erastil Speak with Plants only while his major boon is active, without inventing a frequency', () => {
  const spell: ContentEntry = { ...deity('Speak with Plants'), kind: 'spell', level: 3, data: { duration: 3600 } }
  const entries = [spell, deity('Erastil')]
  const c = character('Erastil', { Erastil: ['major-boon'] })
  expect(grantedFeatSpells(c, entries)).toMatchObject([{ entry: { name: 'Speak with Plants' },
    rank: 4, source: 'Erastil (Major Boon)', rule: { kind: 'innate', tradition: 'divine' } }])
  expect(grantedFeatSpells(c, entries)[0].rule.frequency).toBeUndefined()
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  expect(html).toContain('Speak with Plants')
  expect(html).toContain('<small>Duration</small>8 hours')
  expect(html).toContain('<small>Range</small>Self')
  expect(html).toContain('<small>Area/Targets</small>Self')
  expect(html).toMatch(/aria-label="Speak with Plants active \(spell\)"[^>]*disabled=""[^>]*checked=""/)
  expect(grantedFeatSpells({ ...c, deity: 'Torag' }, entries)).toEqual([])
  expect(grantedFeatSpells({ ...c, divineIntercessions: {} }, entries)).toEqual([])
  expect(unresolvedFeatSpells(c, [{ ...spell, deleted: true }])).toMatchObject([
    { name: 'Speak with Plants', sourceName: 'Erastil (Major Boon)' },
  ])
})

it.each(['Bastard Sword', 'Greatsword'])('grants Forceful to %s only with Gorum moderate boon', name => {
  const sword: ContentEntry = { ...deity(name), kind: 'weapon',
    data: { weapon_type: 'Melee', damage: '1d12 slashing', hands: 2 } }
  const other = { ...sword, name: 'Longsword' }
  const entries = [sword, other]
  const c = character('Gorum', { Gorum: ['moderate-boon'] })
  const weapon = { id: 'sword', name, potency: 0, striking: 0, runes: [] }
  expect(weaponAttack(c, entries, weapon).traits).toContain('Forceful')
  expect(weaponAttack(c, entries, { ...weapon, name: other.name }).traits).not.toContain('Forceful')
  for (const inactive of [{ ...c, deity: 'Erastil' }, { ...c, divineIntercessions: {} }])
    expect(weaponAttack(inactive, entries, weapon).traits).not.toContain('Forceful')
  expect(sword.traits).toEqual([])
})

it('gives Torag one first-level Dwarf ancestry slot without opening Dwarf feats in normal slots', () => {
  const c = { ...character('Torag', { Torag: ['moderate-boon'] }), ancestry: 'Human' }
  const dwarf: ContentEntry = { ...deity('Unburdened Iron'), kind: 'feat', level: 1, traits: ['Dwarf'] }
  const human = { ...dwarf, name: 'Human Feat', id: 'human-feat', traits: ['Human'] }
  const entries = [dwarf, human, { ...dwarf, name: 'Future Dwarf Feat', id: 'future', level: 5 }]
  const slots = plannedSlots(c, entries)
  const boon = slots.find(slot => slot.key === TORAG_BOON_FEAT_SLOT)!
  expect(boon).toMatchObject({ category: 'ancestry', level: 1, grantedAncestry: 'Dwarf' })
  expect(eligibleFeats(entries, c, boon).map(entry => entry.name)).toEqual(['Unburdened Iron'])
  const normal = slots.find(slot => slot.category === 'ancestry' && slot.key !== boon.key)!
  expect(eligibleFeats(entries, c, normal).map(entry => entry.name)).toEqual(['Human Feat'])
  expect(plannedSlots({ ...c, divineIntercessions: {} }, entries).some(slot => slot.key === boon.key)).toBe(false)
  expect(renderToStaticMarkup(<FeatSlots c={c} entries={entries} save={() => {}} categories={['ancestry']} />))
    .toContain('Empty (Torag boon)')
})

it.each(['uncheck', 'change-deity'])('suspends and restores Torag feat choices after %s without losing saved metadata', action => {
  const chosen: Character['feats'][number] = {
    name: 'Unburdened Iron', type: 'Ancestry Feat', level: 1, slot: TORAG_BOON_FEAT_SLOT,
    sourceId: 'iron', choice: 'Saved option',
  }
  const regular: Character['feats'][number] = { name: 'Regular Feat', type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:0' }
  const c = { ...character('Torag', { Torag: ['moderate-boon'] }), feats: [regular, chosen] }
  const disabled = action === 'uncheck' ? { ...c, divineIntercessions: { Torag: [] } } : { ...c, deity: 'Erastil' }
  const inactive = { ...disabled, ...syncDivineBoonFeats(disabled) }
  expect(inactive.feats).toEqual([regular])
  expect(activeFeatsNamed(inactive, chosen.name)).toEqual([])
  expect(inactive.inactiveDivineBoonFeats).toEqual([chosen])
  expect(syncDivineBoonFeats(inactive)).toEqual({})
  const restored = { ...JSON.parse(JSON.stringify(inactive)), deity: 'Torag', divineIntercessions: c.divineIntercessions } as Character
  const active = { ...restored, ...syncDivineBoonFeats(restored) }
  expect(active.feats).toEqual([regular, chosen])
  expect(active.inactiveDivineBoonFeats).toEqual([])
  expect(syncDivineBoonFeats(active)).toEqual({})
})

it('adds Iomedae major-boon status bonus only to held longsword attacks, not damage or other weapons', () => {
  const sword: ContentEntry = { ...deity('Longsword'), kind: 'weapon',
    data: { weapon_type: 'Melee', damage: '1d8 slashing', hands: 1 } }
  const other = { ...sword, name: 'Shortsword' }
  const entries = [sword, other]
  const c = character('Iomedae', { Iomedae: ['major-boon'] })
  const weapon = { id: 'sword', name: sword.name, potency: 3, striking: 1, runes: [] }
  const ordinary = weaponAttack({ ...c, divineIntercessions: {} }, entries, weapon)
  const blessed = weaponAttack(c, entries, weapon)
  expect(blessed.attack).toBe(ordinary.attack + 2)
  expect(blessed.breakdown.total).toBe(blessed.attack)
  expect(blessed.breakdown.parts).toContainEqual({ label: 'Iomedae (Major Boon) (status)', value: 2 })
  expect(blessed.damage).toBe(ordinary.damage)
  expect(weaponAttack(c, entries, { ...weapon, name: other.name }).attack).toBe(ordinary.attack)
  expect(weaponAttack(c, entries, { ...weapon, stowed: true }).attack).toBe(ordinary.attack)
  expect(weaponAttack({ ...c, deity: 'Torag' }, entries, weapon).attack).toBe(ordinary.attack)
})

it('adds Cayden fear-save guidance and upgrades critical failures only with acquired fighter Bravery', () => {
  const c = { ...character('Cayden Cailean', { 'Cayden Cailean': ['moderate-boon'] }), className: 'Fighter', level: 3 }
  const bravery: ContentEntry = { ...deity('Bravery'), kind: 'classFeature', level: 3, data: { class: 'Fighter' } }
  const render = (character: Character, entries: ContentEntry[] = []) =>
    renderToStaticMarkup(<SkillsSection c={character} entries={entries} save={() => {}} part="defense" />)
  expect(render(c)).toContain('Against fear effects, a success becomes a critical success.')
  expect(render(c)).not.toContain('With fighter Bravery')
  expect(render(c, [bravery])).toContain('With fighter Bravery, a critical failure becomes a failure.')
  expect(render({ ...c, level: 2 }, [bravery])).not.toContain('With fighter Bravery')
  expect(render({ ...c, deity: 'Torag' }, [bravery])).not.toContain('Against fear effects')
  const inactive = { ...c, divineIntercessions: {} }
  expect(savingThrowBreakdown(c, [], 'Will').total).toBe(savingThrowBreakdown(inactive, [], 'Will').total)
})

it('shows Cayden major boon on movement without claiming immunity or changing speed', () => {
  const c = character('Cayden Cailean', { 'Cayden Cailean': ['major-boon'] })
  expect(renderToStaticMarkup(<SensesAndSpeed c={c} entries={[]} save={() => {}} />))
    .toContain('end one effect making you immobilized as a free action')
})

it('grants Kazutal modern Liminal Doorway once per day and preserves spent uses when re-enabled', () => {
  const spell: ContentEntry = { ...deity('Liminal Doorway'), kind: 'spell', level: 4 }
  const c = character('Kazutal', { Kazutal: ['moderate-boon'] })
  const grant = grantedFeatSpells(c, [spell])[0]
  expect(grant).toMatchObject({ entry: { name: 'Liminal Doorway' }, rank: 4,
    rule: { kind: 'innate', tradition: 'divine', frequency: 'once per day' } })
  expect(dailyInnateUses(c, grant)).toMatchObject({ remaining: 1, limit: 1 })
  const spent = { ...c, innateSpellUses: { [grant.usageKey]: 1 } }
  expect(dailyInnateUses(JSON.parse(JSON.stringify(spent)), grantedFeatSpells(spent, [spell])[0])?.remaining).toBe(0)
  expect(grantedFeatSpells({ ...spent, divineIntercessions: {} }, [spell])).toEqual([])
  expect(grantedFeatSpells({ ...spent, deity: 'Torag' }, [spell])).toEqual([])
  expect(unresolvedFeatSpells(c, [])).toMatchObject([{ name: 'Liminal Doorway', sourceName: 'Kazutal (Moderate Boon)' }])
})

it('keeps Kazutal Aid and Sarenrae Request improvements conditional, without inflating ordinary skills', () => {
  for (const [name, text] of [['Kazutal', 'Applies only to Aid, not ordinary checks.'],
    ['Sarenrae', 'Request: a success becomes a critical success.']]) {
    const c = character(name, { [name]: ['major-boon'] })
    const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} />)
    expect(markup).toContain(text)
    expect(renderToStaticMarkup(<SkillsSection c={{ ...c, divineIntercessions: {} }} entries={[]} save={() => {}} />))
      .not.toContain(text)
  }
})

it('adds Sarenrae fire damage alongside existing runes in both attack views, including unarmed attacks', () => {
  const sword: ContentEntry = { ...deity('Longsword'), kind: 'weapon',
    data: { weapon_type: 'Melee', damage: '1d8 slashing', hands: 1 } }
  const weapon = { id: 'sword', name: sword.name, potency: 0, striking: 0, runes: ['Flaming'] }
  const c = { ...character('Sarenrae', { Sarenrae: ['moderate-boon'] }), weapons: [weapon] }
  const entries = [sword]
  for (const name of [sword.name, 'Fist']) {
    const attack = weaponAttack(c, entries, { ...weapon, name })
    expect(attack.additionalDamage).toEqual([{ source: 'Sarenrae (Moderate Boon)', value: '1d6 fire',
      note: 'This additional fire damage ignores fire resistance.' }])
    expect(weaponAttack({ ...c, deity: 'Torag' }, entries, { ...weapon, name }).additionalDamage).toEqual([])
  }
  for (const displayOnly of [false, true]) {
    const markup = renderToStaticMarkup(<WeaponList c={c} entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(markup).toContain('This additional fire damage ignores fire resistance.')
    expect(markup).toContain('Sarenrae (Moderate Boon)')
    expect(markup).toContain('1d4 Bludgeoning + 1d6 Fire (Sarenrae (Moderate Boon))')
    expect(markup).toContain('1d8 Slashing + 2d6 Fire (Flaming, Sarenrae (Moderate Boon))')
  }
})

it('does not show Sarenrae weapon damage as a spell bonus', () => {
  const grant: ContentEntry = { ...deity('Granted Spells'), kind: 'feat',
    spellGrants: [{ kind: 'innate', spells: ['Test Spell'], tradition: 'divine' }] }
  const c = { ...character('Sarenrae', { Sarenrae: ['moderate-boon'] }),
    feats: [{ name: grant.name, type: 'Ancestry Feat', level: 1 }] }
  const spell: ContentEntry = { ...deity('Test Spell'), kind: 'spell', level: 1 }
  const render = (entry: ContentEntry) => renderToStaticMarkup(<SpellsSection c={c} entries={[grant, entry]} save={() => {}} />)
  expect(render({ ...spell, traits: ['Attack'] })).not.toContain('This additional fire damage ignores fire resistance.')
  expect(render({ ...spell, data: { saving_throw: 'Will' } })).not.toContain('This additional fire damage ignores fire resistance.')
  expect(render(spell)).not.toContain('This additional fire damage ignores fire resistance.')
})

it('offers the Urgathoa boons', () => {
  const picker = renderToStaticMarkup(<DivineIntercessions deity={deity('Urgathoa')} selected={[]} onChange={() => {}} />)
  for (const label of ['Minor Boon', 'Moderate Boon', 'Major Boon']) expect(picker).toContain(label)
  expect(picker).toContain('Irongut Goblin')
})
