import { renderToStaticMarkup } from 'react-dom/server'
import { Children, isValidElement, useState } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { ChromaticRayRoll, DamageRoll, MultipleDamageRoll, rollChromaticRay, rollSpellDamage, rollTreehealerHealing, rollWarpWorld, spellActionRolls, spellDamage, SpellActions, SpellDamageRolls, sunBladeDamage, WarpWorldRoll } from './SpellDamage'
import { GraftDaily, WeaponDamage } from './GearSection'

it('rolls heightened Withering Grasp and Touch of Undeath damage', () => {
  expect(spellDamage('Withering Grasp', 0)).toEqual([])
  expect(spellDamage('Touch of Undeath', 0)).toEqual([])
  for (const rank of [1, 4, 10]) {
    expect(spellDamage('Withering Grasp', rank)).toMatchObject([{ dice: rank, sides: 12, type: 'void',
      additional: { dice: 1, sides: 4, bonus: rank - 1, type: 'persistent void' } }])
    expect(spellDamage('Touch of Undeath', rank)).toMatchObject([{ dice: rank, sides: 6, type: 'void' }])
  }
})

it('heightens Shardburst and Echo Strike damage separately for attack and explosion', () => {
  expect(spellDamage('Shardburst', 0)).toEqual([])
  expect(spellDamage('Echo Strike', 1)).toEqual([])
  for (const rank of [1, 5, 10]) {
    expect(spellDamage('Shardburst', rank)).toMatchObject([
      { dice: rank, sides: 10, type: 'piercing', targetComponents: 2, components: [
        { dice: 0, bonus: 2 * rank, type: 'cold' },
        { dice: 0, bonus: 2 * rank, type: 'cold', displayType: '(Splash)' },
      ] },
    ])
  }
  for (const rank of [2, 5, 10]) {
    expect(spellDamage('Echo Strike', rank)).toMatchObject([
      { dice: rank + 2, sides: 6, type: 'sonic', targetComponents: 1, components: [{ dice: 0, bonus: 2 * rank, type: 'sonic' }] },
    ])
  }
})

it('shows Shardburst target and splash damage on one roller', () => {
  const entry: ContentEntry = { id: 'shardburst', name: 'Shardburst', systems: ['pf2e'], kind: 'spell',
    source: 'homebrew', level: 1, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  for (const rank of [1, 5, 10]) {
    const formula = `${rank}d10 Piercing (Target) + ${2 * rank} Cold (Target) + ${2 * rank} (Splash)`
    const action = renderToStaticMarkup(<SpellActions name="Shardburst" rank={rank} entry={entry} />)
    const damage = renderToStaticMarkup(<SpellDamageRolls name="Shardburst" rank={rank} />)
    expect(action).toContain(formula)
    expect(damage).toContain(formula)
    expect(action.match(/<button /g)).toHaveLength(1)
  }
  const damage = spellDamage('Shardburst', 5)[0]
  const setResult = vi.fn()
  vi.spyOn(Math, 'random').mockReturnValue(0)
  vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
  const roll = DamageRoll({ name: 'Shardburst', damage, actions: 'Two Actions', toggleResult: true,
    showFormula: true, preserveDamage: true, resultOnButton: true, omitDamageLabel: true })
  const button = Children.toArray(roll.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw new Error('Missing Shardburst damage roll')
  button.props.onClick()
  expect(setResult).toHaveBeenCalledWith({ damage, result: [5, 10, 10] })
  vi.mocked(useState).mockReturnValueOnce([{ damage, result: [5, 10, 10] }, vi.fn()])
  const result = renderToStaticMarkup(<DamageRoll name="Shardburst" damage={damage} actions="Two Actions"
    toggleResult showFormula preserveDamage resultOnButton omitDamageLabel />).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
  expect(result).toBe('5 Piercing (Target) + 10 Cold (Target) + 10 (Splash)')
})

it('shows Toxic Blood damage on its roller while retaining the save DC', () => {
  const c: Character = { id: 'toxic', systems: ['pf2e'], name: 'Test', level: 9,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const graft = GraftDaily({ c, save: () => {}, name: 'Toxic Blood' })!
  const roll = Children.toArray(graft.props.children).find(child => isValidElement(child) && child.type === DamageRoll)
  if (!isValidElement<Parameters<typeof DamageRoll>[0]>(roll)) throw new Error('Missing Toxic Blood damage roll')
  const setResult = vi.fn()
  vi.spyOn(Math, 'random').mockReturnValue(0)
  vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
  const button = Children.toArray(DamageRoll(roll.props).props.children)
    .find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw new Error('Missing Toxic Blood button')
  button.props.onClick()
  expect(setResult).toHaveBeenCalledWith(2)
  vi.mocked(useState).mockReturnValueOnce([6, vi.fn()])
  const html = renderToStaticMarkup(roll)
  expect(html).toContain('DC 26 Fortitude; 6 Poison')
  expect(html).not.toContain('<output')
  vi.mocked(useState).mockReturnValueOnce([6, setResult])
  const rolledButton = Children.toArray(DamageRoll(roll.props).props.children)
    .find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(rolledButton)) throw new Error('Missing rolled Toxic Blood button')
  rolledButton.props.onClick()
  expect(setResult).toHaveBeenLastCalledWith(undefined)
})

it('keeps Bristling Spines save DC and area on the damage roller after rolling', () => {
  const c: Character = { id: 'spines', systems: ['pf2e'], name: 'Test', level: 9,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const graft = GraftDaily({ c, save: () => {}, name: 'Bristling Spines (Greater)' })!
  const roll = Children.toArray(graft.props.children).find(child => isValidElement(child) && child.type === DamageRoll)
  if (!isValidElement<Parameters<typeof DamageRoll>[0]>(roll)) throw new Error('Missing Bristling Spines damage roll')
  expect(renderToStaticMarkup(roll)).toContain('DC 23 Reflex 15-Foot Cone; 5d8 Piercing')
  vi.mocked(useState).mockReturnValueOnce([{ damage: roll.props.damage, result: 19 }, vi.fn()])
  const html = renderToStaticMarkup(roll)
  expect(html).toContain('DC 23 Reflex 15-Foot Cone; 19 Piercing')
  expect(html).not.toContain('<output')
})

it('provides Comet Charge damage for each elemental effect without heightening', () => {
  const cases = [
    ['Acid', 6, 6, 'acid'], ['Fire', 14, 6, 'fire'], ['Ice', 12, 6, 'cold'],
    ['Lightning', 6, 12, 'electricity'], ['Rust', 10, 8, 'slashing'], ['Splinters', 10, 6, 'piercing'],
  ] as const
  for (const [variant, dice, sides, type] of cases) {
    const name = `Comet Charge of ${variant}`
    expect(spellDamage(name, 6)).toEqual([])
    for (const rank of [7, 10]) expect(spellDamage(name, rank)[0]).toMatchObject({ dice, sides, type })
  }
  expect(spellDamage('Comet Charge of Acid', 7)[0].additional).toMatchObject({ dice: 4, sides: 6, type: 'persistent acid' })
  expect(spellDamage('Comet Charge of Rust', 7)[1]).toMatchObject({ dice: 10, sides: 10, type: 'slashing' })
  expect(spellDamage('Comet Charge', 7)).toHaveLength(7)
})

it('heightens Boneshaker damage every two ranks', () => {
  expect(spellDamage('Boneshaker', 1)).toEqual([])
  for (const [rank, dice] of [[2, 3], [3, 3], [4, 6], [10, 15]])
    expect(spellDamage('Boneshaker', rank)[0]).toMatchObject({ dice, sides: 8, type: 'bludgeoning' })
})

it('scales Camel Spit damage with spell rank', () => {
  expect(spellDamage('Camel Spit', 0)).toEqual([])
  for (const rank of [1, 4, 10])
    expect(spellDamage('Camel Spit', rank)[0]).toMatchObject({ dice: rank, sides: 6, type: 'acid' })
})

it('scales Briny Bolt damage with spell rank', () => {
  expect(spellDamage('Briny Bolt', 0)).toEqual([])
  for (const rank of [1, 4, 10]) {
    expect(spellDamage('Briny Bolt', rank)[0]).toMatchObject({ dice: 2 * rank, sides: 6, type: 'bludgeoning' })
  }
})

it.each([[2, 3, 1], [3, 3, 1], [4, 5, 2], [5, 5, 2], [10, 11, 5]])(
  'rolls Caustic Conversion initial and persistent acid at rank %i', (rank, initial, persistent) => {
    const entry: ContentEntry = { id: 'caustic-conversion', name: 'Caustic Conversion', systems: ['sf2e'], kind: 'spell',
      source: 'official', level: 2, traits: ['Attack', 'Acid'], description: '', data: { actions: 'Two Actions' },
      effects: [], updatedAt: 1 }
    expect(spellDamage(entry.name, 1)).toEqual([])
    expect(spellActionRolls(entry.name, rank, entry)).toEqual([{
      actions: 'Two Actions', damage: { label: 'Damage', dice: initial, sides: 8, type: 'acid',
        additional: { dice: persistent, sides: 6, type: 'persistent acid' } },
    }])
    const html = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
    expect(html).toContain('aria-label="Roll Caustic Conversion: Damage"')
    expect(html).toContain(`title="Two Actions; Damage: ${initial}d8 acid + ${persistent}d6 persistent acid"`)
  },
)

it('heightens both Crystallized Vapors damage types every three ranks', () => {
  expect(spellDamage('Crystallized Vapors', 3)).toEqual([])
  for (const [rank, dice] of [[4, 1], [6, 1], [7, 2], [10, 3]]) {
    expect(spellDamage('Crystallized Vapors', rank)[0]).toMatchObject({
      dice, sides: 12, type: 'bludgeoning', components: [{ dice, sides: 12, type: 'cold' }],
    })
  }
})

it('heightens Murder of Crows damage by 3d4 per rank', () => {
  expect(spellDamage('Murder of Crows', 1)).toEqual([])
  for (const [rank, dice] of [[2, 6], [3, 9], [10, 30]]) {
    expect(spellDamage('Murder of Crows', rank)[0]).toMatchObject({ dice, sides: 4, type: 'piercing' })
  }
})

it('scales Draw Blood damage, persistent bleed, and healing by spell rank', () => {
  expect(spellDamage('Draw Blood', 1)).toEqual([])
  for (const rank of [2, 5, 10]) {
    const [damage] = spellDamage('Draw Blood', rank)
    expect(damage).toMatchObject({ dice: 2 * rank, sides: 4, type: 'piercing',
      additional: { dice: 0, bonus: rank, type: 'persistent bleed' } })
    expect(damage.note).toContain(`Regain ${rank} HP`)
  }
})

it('scales Iron Rain piercing and persistent bleed damage by spell rank', () => {
  expect(spellDamage('Iron Rain', 2)).toEqual([])
  for (const rank of [3, 5, 10]) {
    expect(spellDamage('Iron Rain', rank)[0]).toMatchObject({ dice: 2 * rank, sides: 4, type: 'piercing',
      additional: { dice: 0, bonus: rank, type: 'persistent bleed' } })
  }
})

it("heightens Rose's Thorns damage at rank 9", () => {
  expect(spellDamage("Rose's Thorns", 5)).toEqual([])
  for (const [rank, dice, terrain] of [[6, 8, 5], [8, 8, 5], [9, 12, 8], [10, 12, 8]]) {
    const [damage] = spellDamage("Rose's Thorns", rank)
    expect(damage).toMatchObject({ dice, sides: 8, type: 'piercing' })
    expect(damage.note).toContain(`${terrain} piercing damage`)
  }
})

it('heightens Spiked Carapace initial and persistent damage every two ranks', () => {
  expect(spellDamage('Spiked Carapace', 4)).toEqual([])
  for (const [rank, dice, bleed] of [[5, 5, 1], [6, 5, 1], [7, 7, 2], [9, 9, 3], [10, 9, 3]]) {
    expect(spellDamage('Spiked Carapace', rank)[0]).toMatchObject({
      dice, sides: 8, type: 'piercing', additional: { dice: bleed, sides: 8, type: 'persistent bleed' },
    })
  }
})

it('rolls Boil Blood and Lightning Storm at their correct heightened ranks', () => {
  expect(spellDamage('Boil Blood', 7)).toEqual([])
  expect(spellDamage('Boil Blood', 8)[0]).toMatchObject({ dice: 10, sides: 10, type: 'fire' })
  expect(spellDamage('Boil Blood', 10)[0]).toMatchObject({ dice: 12, sides: 10, type: 'fire' })
  expect(spellDamage('Lightning Storm', 4)).toEqual([])
  for (const [rank, dice] of [[5, 4], [6, 4], [7, 5], [9, 6]]) {
    expect(spellDamage('Lightning Storm', rank)[0]).toMatchObject({ dice, sides: 12, type: 'electricity' })
  }
  for (const [name, rank, actions] of [['Boil Blood', 8, 'Two Actions'], ['Lightning Storm', 5, 'Three Actions']] as const) {
    const entry: ContentEntry = { id: name, name, kind: 'spell', systems: ['pf2e'], source: 'official', level: rank,
      traits: [], data: { actions }, description: '', effects: [], updatedAt: 0 }
    expect(renderToStaticMarkup(<SpellActions name={name} rank={rank} entry={entry} />)).toContain(`Roll ${name}: Damage`)
  }
})

it('rolls each Garden of the Green Man arrival and departure effect separately', () => {
  const name = "Garden Of The Green Man's Growth"
  expect(spellDamage(name, 9)).toEqual([])
  expect(spellDamage(name, 10)).toMatchObject([
    { label: 'Verdant Bloom', dice: 10, sides: 8, type: 'bludgeoning' },
    { label: 'Forest of Grasping Vines', dice: 12, sides: 6, type: 'slashing' },
    { label: 'Grasping vines turn damage', dice: 4, sides: 6, type: 'bludgeoning' },
  ])
  const html = renderToStaticMarkup(<SpellActions name={name} rank={10} />)
  for (const label of ['Verdant Bloom', 'Forest of Grasping Vines', 'Grasping vines turn damage'])
    expect(html).toContain(`Roll ${name.replace("'", '&#x27;')}: ${label}`)
})
import { SpellsSection } from './SpellsSection'
import type { Character, ContentEntry } from './types'

vi.mock('react', async importOriginal => {
  const react = await importOriginal<typeof import('react')>()
  return { ...react, useState: vi.fn(react.useState) }
})

afterEach(() => vi.restoreAllMocks())

it('rolls doubled critical dice independently, with undoubled deadly, fatal, and persistent damage', () => {
  let rolls = 0
  const random = vi.spyOn(Math, 'random').mockImplementation(() => rolls++ % 2 ? 0.999 : 0)
  const critical = { traits: ['Fatal d12', 'Deadly d10'], striking: 2, hands: 2, animalStrength: true }
  const element = WeaponDamage({ name: 'Test', value: '3d6+4 piercing', minimum: 1, critical,
    extras: [{ source: 'Flaming', value: '1d6 fire' },
      { source: 'Skeletal Claw', value: '1d4 persistent void',
        note: 'Critical hit: 1d10 persistent void instead.' }] })
  const roll = element.props.children
  expect(roll.props.buttonText).toContain('7d12+2d10+8 Piercing')
  expect(roll.props.buttonText).toContain('2d6 Fire')
  expect(roll.props.buttonText).toContain('1d10 Persistent Void')
  const setResult = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
  const tree = DamageRoll(roll.props)
  const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw new Error('Missing critical roll button')
  button.props.onClick()
  expect(setResult).toHaveBeenCalledWith(expect.objectContaining({ result: [47, 7, 1, 11, 10, 1] }))
  expect(random).toHaveBeenCalledTimes(13)
  expect(renderToStaticMarkup(element)).not.toContain('title=')
  expect(renderToStaticMarkup(WeaponDamage({ name: 'Test', value: '1d6 piercing', extras: [] })))
    .toContain('title="Damage: 1d6 Piercing"')
  const oneHand = WeaponDamage({ name: 'Test', value: '1d6 piercing', extras: [],
    critical: { traits: ['Fatal Aim d12'], striking: 0, hands: 1, animalStrength: false } })
  const twoHands = WeaponDamage({ name: 'Test', value: '1d6 piercing', extras: [],
    critical: { traits: ['Fatal Aim d12'], striking: 0, hands: 2, animalStrength: false } })
  expect(oneHand.props.children.props.buttonText).toContain('2d6 Piercing')
  expect(twoHands.props.children.props.buttonText).toContain('3d12 Piercing')
})

it('doubles critical modifiers and ordinary damage while leaving splash and persistent damage unchanged', () => {
  const element = WeaponDamage({ name: 'Test', value: '4d6+4 piercing', extras: [
    { source: 'Precision', value: '1d6 precision' },
    { source: 'Fire', value: '1d4-2 fire' },
    { source: 'Splash', value: '2 fire splash' },
    { source: 'Bleed', value: '1d6 persistent bleed' },
  ], critical: { traits: [], striking: 0, hands: 1, animalStrength: false } })
  expect(element.props.children.props.buttonText).toBe(
    'Crit Damage 8d6+8 Piercing + 2d4-2 Fire + 2d6 Precision + 1d6 Persistent Bleed + 2 Fire (Splash)')
  expect(element.props.children.props.damage.components).toEqual(expect.arrayContaining([
    expect.objectContaining({ dice: 2, sides: 4, bonus: -4 }),
    expect.objectContaining({ dice: 0, bonus: 2, type: 'Fire Splash' }),
  ]))
})

it('rolls the higher knife specialization bleed without doubling persistent damage', () => {
  const makeDamage = (knifeBleed: number) => WeaponDamage({ name: 'Knife', value: '1d4 piercing',
    extras: [{ source: 'Wounding', value: '1d6 persistent bleed' }],
    critical: { traits: [], striking: 0, hands: 1, animalStrength: false, knifeBleed } }).props.children.props
  expect(makeDamage(0).buttonText.match(/1d6 Persistent Bleed/g)).toHaveLength(1)
  const roll = makeDamage(3)
  expect(roll.buttonText).toContain('1d6+3 Persistent Bleed')
  expect(roll.damage.components).toHaveLength(1)
  expect(roll.damage.components).toEqual(expect.arrayContaining([
    expect.objectContaining({ dice: 1, sides: 6, bonus: 3, criticalBonus: true,
      groupType: 'Persistent Bleed (Weapon group critical specialization)' }),
  ]))
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const setResult = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
  const tree = DamageRoll(roll)
  const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw new Error('Missing critical roll button')
  button.props.onClick()
  expect(setResult).toHaveBeenCalledWith(expect.objectContaining({ result: [2, 4] }))
})

it('includes Pharasma moderate boon in healing and vitality formulas and rolled totals only while active', () => {
  const c: Character = { id: 'pharasma-rolls', name: 'Test', systems: ['pf2e'], level: 5, deity: 'Pharasma',
    divineIntercessions: { Pharasma: ['moderate-boon'] },
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entry: ContentEntry = { id: 'heal', name: 'Heal', kind: 'spell', systems: ['pf2e'], source: 'official',
    level: 1, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  vi.spyOn(Math, 'random').mockReturnValue(0)
  for (const rank of [1, 3]) {
    const rolls = spellActionRolls('Heal', rank, entry, undefined, undefined, c)
    expect(rolls.map(roll => roll.damage.bonus)).toEqual([rank, rank * 9, rank])
    const markup = renderToStaticMarkup(<SpellActions c={c} name="Heal" rank={rank} entry={entry} />)
    expect(markup).toContain(`${rank}d8+${rank} HP`)
    expect(markup).toContain(`${rank}d8+${rank * 9} HP`)
    expect(renderToStaticMarkup(<SpellDamageRolls c={c} name="Heal" rank={rank} />)).toContain(`${rank}d8+${rank} HP`)
    const setResult = vi.fn()
    vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
    const tree = DamageRoll({ name: 'Heal', damage: rolls[0].damage })
    const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
    if (!isValidElement<{ onClick: () => void }>(button)) throw new Error('Missing healing roll button')
    button.props.onClick()
    expect(setResult).toHaveBeenCalledWith(rank * 2)
  }
  expect(spellActionRolls('Soothe', 3, entry, 4, undefined, c)[0].damage.bonus).toBe(7)
  expect(spellActionRolls('Lay on Hands', 3, entry, undefined, undefined, c)[0].damage.bonus).toBe(21)
  expect(spellActionRolls('Vitality Lash', 3, entry, undefined, undefined, c)[0].damage.bonus).toBe(3)
  expect(spellActionRolls('Fireball', 3, entry, undefined, undefined, c)[0].damage.bonus).toBeUndefined()
  expect(spellActionRolls('Repair Protocols', 1, entry, undefined, undefined, c).map(roll => roll.damage.bonus))
    .toEqual([undefined, undefined])
  for (const inactive of [{ ...c, divineIntercessions: {} }, { ...c, deity: 'Torag' }]) {
    expect(spellActionRolls('Heal', 1, entry, undefined, undefined, inactive).map(roll => roll.damage.bonus))
      .toEqual([undefined, 8, undefined])
    expect(renderToStaticMarkup(<SpellActions c={inactive} name="Heal" rank={1} entry={entry} />))
      .not.toContain('1d8+1 HP')
  }
})

it('adds Blood Rage to attack damage without changing later triggered damage', () => {
  const attack: ContentEntry = { id: 'claw', name: 'Gouging Claw', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Attack', 'Cantrip'], description: '',
    data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const html = renderToStaticMarkup(<SpellActions name={attack.name} entry={attack} rank={1} damageBonus={4} />)
  expect(html).toContain('2d6+4 piercing or slashing')
  expect(html).toContain('Rage: 2 persistent bleed')
  const rend = renderToStaticMarkup(<SpellActions name="Rend Magic" rank={3} damageBonus={4} />)
  expect(rend).toContain('3d10+4 force')
  expect(rend).toContain('1d10 force')
  expect(rend).not.toContain('1d10+4 force')
})

it('makes Bone Spray damage rollable and heightens piercing and bleed', () => {
  const spray: ContentEntry = { id: 'bone-spray', name: 'Bone Spray', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 2, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const html = renderToStaticMarkup(<SpellActions name="Bone Spray" entry={spray} rank={4} />)
  expect(html).toContain('Roll Bone Spray: Damage')
  expect(html).toContain('4d10 piercing')
  expect(html).toContain('3 persistent bleed')
  expect(renderToStaticMarkup(<SpellActions name="Bone Spray" entry={spray} rank={2} />)).toContain('2d10 piercing')
})

it('rolls Chromatic Ray colors and heightened intense color without applying hit outcomes', () => {
  const random = vi.spyOn(Math, 'random')
  for (const [index, color, damage] of [[0, 'Red', 30], [1, 'Orange', 40], [2, 'Yellow', 50], [3, 'Green', 25]] as const) {
    random.mockReturnValue((index + 0.1) / 4)
    expect(rollChromaticRay(4)).toMatchObject({ color: index, intense: false, effect: expect.stringContaining(`${color}: ${damage}`) })
    random.mockReturnValue((index + 0.1) / 8)
    expect(rollChromaticRay(6).effect).toContain(`${color}: ${damage + 10}`)
  }
  for (const [index, color] of [[4, 'Blue'], [5, 'Indigo'], [6, 'Violet']] as const) {
    random.mockReturnValue((index + 0.1) / 8)
    expect(rollChromaticRay(6).effect).toContain(color)
  }
  random.mockReturnValueOnce(0.99).mockReturnValueOnce(0.5)
  const intense = rollChromaticRay(6)
  expect(intense).toMatchObject({ color: 3, intense: true, effect: expect.stringContaining('Green: 35 poison') })
  vi.mocked(useState).mockReturnValueOnce([intense, vi.fn()])
  const markup = renderToStaticMarkup(<ChromaticRayRoll rank={6} />)
  expect(markup).toContain('Intense Color: dazzled')
  expect(markup).toContain('Green: 35 poison damage')
  expect(renderToStaticMarkup(<SpellActions name="Chromatic Ray" rank={4} />)).toContain('Roll Chromatic Ray')
})

it('rolls Snowball cold damage at its heightened rank', () => {
  const entry: ContentEntry = { id: 'snowball', name: 'Snowball', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Cold'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage('Snowball', 0)).toEqual([])
  vi.spyOn(Math, 'random').mockReturnValue(0)
  for (const rank of [1, 3, 10]) {
    const [damage] = spellDamage('Snowball', rank)
    expect(damage).toEqual({ label: 'Damage', dice: rank * 2, sides: 4, type: 'cold' })
    expect(rollSpellDamage(damage)).toBe(rank * 2)
    expect(renderToStaticMarkup(<SpellActions name="Snowball" rank={rank} entry={entry} />))
      .toContain(`Damage: ${rank * 2}d4 cold`)
  }
})

it('rolls both Magnetic Acceleration damage types at the cast rank', () => {
  const entry: ContentEntry = { id: 'magnetic-acceleration', name: 'Magnetic Acceleration', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 3, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 2)).toEqual([])
  vi.spyOn(Math, 'random').mockReturnValue(0)
  for (const rank of [3, 5, 10]) {
    const [damage] = spellDamage(entry.name, rank)
    expect(damage).toEqual({ label: 'Damage', dice: rank, sides: 6, type: 'bludgeoning',
      components: [{ dice: rank, sides: 6, type: 'piercing' }] })
    expect(rollSpellDamage(damage)).toBe(rank)
    expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
      .toContain(`Damage: ${rank}d6 bludgeoning + ${rank}d6 piercing`)
  }
})

it('splits Magnetic Acceleration Blood Rage damage between its two damage types', () => {
  const entry: ContentEntry = { id: 'magnetic-acceleration', name: 'Magnetic Acceleration', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 3, traits: ['Attack'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const props = { name: entry.name, rank: 3, entry, damageBonus: 8 }
  const markup = renderToStaticMarkup(<SpellActions {...props} />)
  expect(markup).toContain('3d6+4 Bludgeoning + 3d6+4 Piercing')
  expect(markup).toContain('4 Persistent Bleed')
  const odd = renderToStaticMarkup(<SpellActions {...props} damageBonus={7} />)
  expect(odd).toContain('3d6+4 Bludgeoning + 3d6+3 Piercing')
  expect(renderToStaticMarkup(<SpellDamageRolls name={entry.name} rank={3} damageBonus={8} />))
    .toContain('3d6+4 bludgeoning + 3d6+4 piercing')

  const actions = SpellActions(props)
  const roll = Children.toArray(actions.props.children).find(child => isValidElement(child) && child.type === DamageRoll)
  if (!isValidElement<Parameters<typeof DamageRoll>[0]>(roll)) throw new Error('Missing Magnetic Acceleration roll')
  const setResult = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
  const tree = DamageRoll(roll.props)
  const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw new Error('Missing Magnetic Acceleration roll button')
  vi.spyOn(Math, 'random').mockReturnValue(0)
  button.props.onClick()
  expect(setResult).toHaveBeenCalledWith(expect.objectContaining({ result: [7, 7] }))
})

it('rolls heightened Shadow Strike void damage', () => {
  const entry: ContentEntry = { id: 'shadow-strike', name: 'Shadow Strike', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 4, traits: [], description: '', data: { actions: 'Three Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 3)).toEqual([])
  vi.spyOn(Math, 'random').mockReturnValue(0)
  for (const rank of [4, 6, 10]) {
    const [damage] = spellDamage(entry.name, rank)
    expect(damage).toEqual({ label: 'Damage', dice: rank + 1, sides: 10, type: 'void' })
    expect(rollSpellDamage(damage)).toBe(rank + 1)
    expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
      .toContain(`Damage: ${rank + 1}d10 void`)
  }
})

it('rolls Disintegrate damage without applying Fortitude outcomes', () => {
  const entry: ContentEntry = { id: 'disintegrate', name: 'Disintegrate', systems: ['pf2e', 'sf2e'], kind: 'spell',
    source: 'official', level: 6, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 5)).toEqual([])
  vi.spyOn(Math, 'random').mockReturnValue(0)
  for (const rank of [6, 8, 10]) {
    const [damage] = spellDamage(entry.name, rank)
    expect(damage).toEqual({ label: 'Damage', dice: rank * 2, sides: 10, type: 'untyped' })
    expect(rollSpellDamage(damage)).toBe(rank * 2)
    expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
      .toContain(`Damage: ${rank * 2}d10 untyped`)
  }
})

it('rolls Silver Spear piercing and spirit damage at heightened ranks while preserving its fiend condition', () => {
  const entry: ContentEntry = { id: 'silver-spear', name: 'Silver Spear', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 6, traits: ['Attack', 'Metal'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  expect(spellDamage('Silver Spear', 5)).toEqual([])
  vi.spyOn(Math, 'random').mockReturnValue(0)
  for (const rank of [6, 8, 10]) {
    const [damage] = spellDamage('Silver Spear', rank)
    expect(damage).toEqual({ label: 'Damage', dice: rank * 2, sides: 6, type: 'piercing',
      additional: { label: 'Extra damage against fiends', dice: rank * 2, sides: 6, type: 'spirit' },
      note: 'Spear is silver' })
    expect(rollSpellDamage(damage)).toBe(rank * 2)
    const markup = renderToStaticMarkup(<SpellActions name="Silver Spear" rank={rank} entry={entry} />)
    expect(markup).toContain(`${rank * 2}d6 piercing`)
    expect(markup).toContain(`<small>${rank * 2}d6 Piercing + ${rank * 2}d6 Spirit</small>`)
    expect(markup).toContain('Spear is silver; Extra damage against fiends')
  }
})

it('rolls Chilling Darkness cold damage and conditional spirit damage at heightened ranks', () => {
  const entry: ContentEntry = { id: 'chilling-darkness', name: 'Chilling Darkness', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 3, traits: ['Attack', 'Cold', 'Darkness', 'Unholy'], description: '',
    data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 2)).toEqual([])
  vi.spyOn(Math, 'random').mockReturnValue(0)
  for (const [rank, dice] of [[3, 5], [4, 7], [5, 9], [10, 19]]) {
    const [damage] = spellDamage(entry.name, rank)
    expect(damage).toEqual({ label: 'Damage', dice, sides: 6, type: 'cold',
      additional: { label: 'Extra damage against holy creatures', dice, sides: 6, type: 'spirit' } })
    const additional = damage.additional
    if (!additional) throw new Error('Expected conditional spirit damage')
    expect(rollSpellDamage(damage)).toBe(dice)
    expect(rollSpellDamage({ label: 'Damage', ...additional })).toBe(dice)
    const markup = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
    expect(markup).toContain(`Damage: ${dice}d6 cold; Extra damage against holy creatures: ${dice}d6 spirit`)
    expect(markup).toContain('aria-label="Roll Chilling Darkness: Damage and Extra damage against holy creatures"')
  }
})

it('rolls Rend Magic initial and spellcasting-triggered damage separately at heightened ranks', () => {
  expect(spellDamage('Rend Magic', 2)).toEqual([])
  vi.spyOn(Math, 'random').mockReturnValue(0)
  for (const [rank, initial, triggered] of [[3, 3, 1], [4, 3, 1], [5, 5, 2], [9, 9, 4], [10, 9, 4]]) {
    const rolls = spellDamage('Rend Magic', rank)
    expect(rolls).toEqual([
      { label: 'Initial damage', dice: initial, sides: 10, type: 'force' },
      { label: 'Damage when target casts a spell', dice: triggered, sides: 10, type: 'force' },
    ])
    expect(rolls.map(rollSpellDamage)).toEqual([initial, triggered])
    const markup = renderToStaticMarkup(<SpellActions name="Rend Magic" rank={rank} />)
    expect(markup).toContain(`Initial damage: ${initial}d10 force`)
    expect(markup).toContain(`Damage when target casts a spell: ${triggered}d10 force`)
  }
})

it('rolls Splinter Volley per target, with critical persistent bleed at heightened ranks', () => {
  expect(spellDamage('Splinter Volley', 1)).toEqual([])
  vi.spyOn(Math, 'random').mockReturnValue(0)
  for (const [rank, dice, bleed] of [[2, 4, 1], [3, 4, 1], [4, 8, 2], [10, 20, 5]]) {
    const [damage] = spellDamage('Splinter Volley', rank)
    expect(damage).toEqual({ label: 'Damage', dice, sides: 6, type: 'piercing',
      additional: { label: 'Critical persistent bleed', dice: 0, sides: 0, bonus: bleed, type: 'persistent bleed' } })
    expect(rollSpellDamage(damage)).toBe(dice)
    const markup = renderToStaticMarkup(<SpellActions name="Splinter Volley" rank={rank} />)
    expect(markup).toContain(`2-action damage: ${dice}d6 piercing`)
    expect(markup).toContain(`3-action damage per target: ${dice}d6 piercing`)
    expect(markup).not.toContain('Critical persistent bleed')
  }
})

it.each([[2, 2, 4], [3, 3, 6], [10, 10, 20]])(
  'rolls Blazing Bolt damage per target at rank %i for each action cost', (rank, single, multiple) => {
    const rolls = spellActionRolls('Blazing Bolt', rank)
    expect(rolls.map(({ actions, damage }) => [actions, damage.dice, damage.sides, damage.type])).toEqual([
      ['One Action', single, 6, 'fire'], ['Two Actions', multiple, 6, 'fire'], ['Three Actions', multiple, 6, 'fire'],
    ])
    vi.spyOn(Math, 'random').mockReturnValue(0)
    expect(rolls.map(({ damage }) => rollSpellDamage(damage))).toEqual([single, multiple, multiple])
    const markup = renderToStaticMarkup(<SpellActions name="Blazing Bolt" rank={rank} />)
    expect(markup).toContain(`1-action damage per target: ${single}d6 fire`)
    expect(markup).toContain(`2-action damage per target: ${multiple}d6 fire`)
    expect(markup).toContain(`3-action damage per target: ${multiple}d6 fire`)
    const buttons = [...markup.matchAll(/<button[^>]*>[\s\S]*?<\/button>/g)]
      .map(match => match[0].replace(/^<button[^>]*>/, ''))
    expect(buttons).toHaveLength(3)
    for (const [index, action] of ['One Action', 'Two Actions', 'Three Actions'].entries()) {
      expect(buttons[index]).toContain(`aria-label="${action}"`)
      expect(buttons[index]).toContain(`${index === 0 ? single : multiple}d6 Fire`)
    }
    expect(spellDamage('Blazing Bolt', 1)).toEqual([])
  },
)

it('provides rollable damage and healing for Technomancer hacks at heightened ranks', () => {
  expect(spellDamage('Magnetic Tuning', 2)).toEqual([])
  expect(spellDamage('Magnetic Tuning', 3)).toMatchObject([{ dice: 3, sides: 8, type: 'bludgeoning' }])
  expect(spellDamage('Magnetic Tuning', 5)).toMatchObject([{ dice: 4, sides: 8, type: 'bludgeoning' }])
  expect(spellDamage('Repair Protocols', 3)).toMatchObject([
    { dice: 3, sides: 8, type: 'HP' }, { dice: 3, sides: 4, type: 'HP' },
  ])
  expect(spellDamage('Bonding Charge', 3)).toMatchObject([{ dice: 3, sides: 12, type: 'electricity' }])
  expect(spellDamage('Bonding Charge', 5)).toMatchObject([{ dice: 4, sides: 12, type: 'electricity' }])
})

it('rolls Animal Allies damage at the cast rank', () => {
  const entry: ContentEntry = { id: 'allies', name: 'Animal Allies', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 0)).toEqual([])
  for (const rank of [1, 5, 10]) {
    const [damage] = spellDamage(entry.name, rank)
    expect(damage).toMatchObject({ dice: rank * 3, sides: 4, type: 'piercing' })
    expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
      .toContain(`title="Two Actions; Damage: ${rank * 3}d4 piercing"`)
    vi.spyOn(Math, 'random').mockReturnValue(0)
    expect(rollSpellDamage(damage)).toBe(rank * 3)
  }
})

it('rolls Armor of Thorn and Claw persistent bleed with its separate piercing trigger', () => {
  const entry: ContentEntry = { id: 'armor', name: 'Armor of Thorn and Claw', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 0)).toEqual([])
  for (const [rank, dice, piercing] of [[1, 1, 1], [2, 1, 1], [3, 2, 3], [10, 5, 9]]) {
    const [damage] = spellDamage(entry.name, rank)
    expect(damage).toMatchObject({ label: 'Persistent bleed', dice, sides: 4, type: 'persistent bleed' })
    expect(damage.note).toContain(`separately deals ${piercing} piercing`)
    expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
      .toContain(`${dice}d4 persistent bleed`)
    vi.spyOn(Math, 'random').mockReturnValue(0)
    expect(rollSpellDamage(damage)).toBe(dice)
  }
})

it('rolls Avenging Wildwood branches damage at the cast rank', () => {
  const entry: ContentEntry = { id: 'wildwood', name: 'Avenging Wildwood', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 2, traits: [], description: '', data: { actions: 'Three Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 1)).toEqual([])
  for (const [rank, dice] of [[2, 2], [3, 2], [4, 3], [10, 6]]) {
    const [damage] = spellDamage(entry.name, rank)
    expect(damage).toMatchObject({ label: 'Branches Strike', dice, sides: 8, type: 'bludgeoning, piercing, or slashing' })
    expect(damage.note).toContain('each Sustain')
    expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
      .toContain(`${dice}d8 bludgeoning, piercing, or slashing`)
    vi.spyOn(Math, 'random').mockReturnValue(0)
    expect(rollSpellDamage(damage)).toBe(dice)
  }
})

it('calculates Lay on Hands healing at the actual spell rank', () => {
  const entry: ContentEntry = { id: 'lay-on-hands', name: 'Lay on Hands', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: [], description: '', data: { actions: 'Single Action' }, effects: [], updatedAt: 1 }
  for (const rank of [1, 5, 10]) {
    const [healing] = spellDamage(entry.name, rank)
    expect(rollSpellDamage(healing)).toBe(rank * 6)
    const markup = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
    expect(markup).toContain('aria-label="Roll Lay on Hands: Healing"')
    expect(markup).toContain(`Healing: ${rank * 6} HP`)
  }
})

it('rolls Treehealer healing once and gives half the result back to the user', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollTreehealerHealing()).toEqual({ target: 63, self: 31 })
})

it.each([[4, 2], [6, 3], [8, 4], [10, 5]])('rolls Burning Trail damage at rank %i as %id10 fire', (rank, dice) => {
  const entry: ContentEntry = { id: 'burning-trail', name: 'Burning Trail', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 4, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellActionRolls(entry.name, rank, entry)).toMatchObject([
    { actions: 'Two Actions', damage: { label: 'Damage', dice, sides: 10, type: 'fire' } },
  ])
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain(`title="Two Actions; Damage: ${dice}d10 fire"`)
})

it('provides a heightened Sun Blade roll with sunlight and target options', () => {
  for (const rank of [2, 5, 10]) {
    expect(spellDamage('Sun Blade', rank)).toEqual([{ label: 'Damage', dice: rank - 1, sides: 4, type: 'fire' }])
    const markup = renderToStaticMarkup(<SpellActions name="Sun Blade" rank={rank} />)
    expect(markup).toContain('aria-label="Roll Sun Blade: Damage"')
    expect(markup).toContain(`${rank - 1}d4 fire`)
    for (const label of ['Bright sunlight', 'Evil', 'Undead']) expect(markup).toContain(label)
    expect(sunBladeDamage(rank, true, true, true)).toEqual({ label: 'Damage', dice: rank - 1, sides: 6, type: 'fire',
      components: [{ dice: rank - 1, sides: 6, type: 'good' }, { dice: rank - 1, sides: 6, type: 'positive' }] })
    expect(sunBladeDamage(rank, false, false, true).components).toEqual([{ dice: rank - 1, sides: 4, type: 'positive' }])
  }
})

it.each([[1, 2, 1], [5, 10, 5], [10, 20, 10]])(
  'rolls initial and persistent Phantom Pain damage at rank %i', (rank, initial, persistent) => {
    const damage = spellDamage('Phantom Pain', rank)[0]
    expect(damage).toEqual({ label: 'Damage', dice: initial, sides: 4, type: 'mental',
      additional: { dice: persistent, sides: 4, type: 'persistent mental' } })
    expect(spellDamage('Phantom Pain', 0)).toEqual([])
    const entry: ContentEntry = { id: 'phantom-pain', name: 'Phantom Pain', systems: ['pf2e', 'sf2e'], kind: 'spell',
      source: 'official', level: 1, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
    const markup = renderToStaticMarkup(<SpellActions name="Phantom Pain" rank={rank} entry={entry} />)
    const button = markup.match(/<button[^>]*>[\s\S]*?<\/button>/)?.[0].replace(/^<button[^>]*>/, '')
    expect(button).toContain(`${initial}d4 Mental`)
    expect(button).not.toContain(`${persistent}d4 persistent mental`)
    expect(markup).toContain(`${persistent}d4 persistent mental`)
    expect(button).toContain('aria-label="Two Actions"')
    const setResult = vi.fn()
    vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
    const tree = DamageRoll({ name: 'Phantom Pain', damage })
    const rollButton = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
    if (!isValidElement<{ onClick: () => void }>(rollButton)) throw new Error('Missing Phantom Pain roll button')
    vi.spyOn(Math, 'random').mockReturnValue(0)
    rollButton.props.onClick()
    expect(setResult).toHaveBeenCalledWith({ primary: initial, additional: persistent })
  },
)

it('rolls heightened Vindicator mark damage and its dismissal separately', () => {
  expect(spellDamage("Vindicator's Mark", 0)).toEqual([])
  for (const [rank, initial, dismissal] of [[1, 2, 2], [2, 2, 2], [3, 4, 3], [9, 10, 6]]) {
    expect(spellActionRolls("Vindicator's Mark", rank)).toEqual([
      { damage: { label: 'Initial damage', dice: initial, sides: 4, type: 'spirit' }, actions: 'Two Actions' },
      { damage: { label: 'Dismissal damage', dice: dismissal, sides: 6, type: 'spirit' }, actions: 'One Action' },
    ])
  }
})

it('rolls Verdant Code piercing damage without inventing heightening', () => {
  const entry: ContentEntry = { id: 'verdant-code', name: 'Verdant Code', systems: ['sf2e'], kind: 'spell',
    source: 'official', level: 2, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 1)).toEqual([])
  for (const rank of [2, 6, 10]) {
    expect(spellDamage(entry.name, rank)).toEqual([{ label: 'Damage', dice: 2, sides: 6, type: 'piercing' }])
    expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
      .toContain('2d6 piercing')
  }
})

it('rolls Admonishing Ray bludgeoning damage scaling 2d6 per rank', () => {
  expect(spellDamage('Admonishing Ray', 1)).toEqual([{ label: 'Damage', dice: 2, sides: 6, type: 'bludgeoning' }])
  expect(spellDamage('Admonishing Ray', 4)).toEqual([{ label: 'Damage', dice: 8, sides: 6, type: 'bludgeoning' }])
})

it('rolls Biting Words sonic damage scaling 2d6 per rank', () => {
  expect(spellDamage('Biting Words', 0)).toEqual([])
  expect(spellDamage('Biting Words', 1)).toEqual([{ label: 'Damage', dice: 2, sides: 6, type: 'sonic' }])
  expect(spellDamage('Biting Words', 4)).toEqual([{ label: 'Damage', dice: 8, sides: 6, type: 'sonic' }])
})

it("rolls Songbird's Call piercing damage, heightened every two ranks", () => {
  expect(spellDamage("Songbird's Call", 3)).toEqual([])
  for (const [rank, dice] of [[4, 1], [5, 1], [6, 2], [10, 4]]) {
    expect(spellDamage("Songbird's Call", rank)).toEqual([{ label: 'Damage', dice, sides: 6, type: 'piercing' }])
  }
})

it('rolls Soothing Ballad healing at its heightened rank', () => {
  expect(spellDamage('Soothing Ballad', 6)).toEqual([])
  expect(spellDamage('Soothing Ballad', 7)).toEqual([{ label: 'Healing', dice: 7, sides: 8, type: 'HP' }])
  expect(spellDamage('Soothing Ballad', 10)).toEqual([{ label: 'Healing', dice: 10, sides: 8, type: 'HP' }])
})

it('rolls Song of the Fallen damage for an undead creature that succeeds', () => {
  expect(spellDamage('Song of the Fallen', 9)).toEqual([])
  expect(spellDamage('Song of the Fallen', 10))
    .toEqual([{ label: 'Success damage', dice: 10, sides: 6, type: 'positive' }])
})

it('rolls Theatrical Throwdown mental damage heightened by rank', () => {
  expect(spellDamage('Theatrical Throwdown', 4)).toEqual([])
  expect(spellDamage('Theatrical Throwdown', 5)).toEqual([{ label: 'Damage', dice: 4, sides: 6, type: 'mental' }])
  expect(spellDamage('Theatrical Throwdown', 10)).toEqual([{ label: 'Damage', dice: 9, sides: 6, type: 'mental' }])
})

it('rolls Flense slashing damage with heightened persistent bleed', () => {
  expect(spellDamage('Flense', 3)).toEqual([{ label: 'Damage', dice: 6, sides: 6, type: 'slashing',
    additional: { label: 'Persistent bleed (living creature, critical hit)', dice: 3, sides: 4, type: 'persistent bleed' } }])
})

it('rolls Holy Light fire damage with extra spirit damage against unholy', () => {
  expect(spellDamage('Holy Light', 2)).toEqual([])
  expect(spellDamage('Holy Light', 5)).toEqual([{ label: 'Damage', dice: 9, sides: 6, type: 'fire',
    additional: { label: 'Extra damage against unholy', dice: 9, sides: 6, type: 'spirit' } }])
})

it.each([
  ['Holy Light', 3, 5, 5, 'Fire', 'unholy'],
  ['Moonlight Ray', 3, 5, 5, 'Cold', 'unholy'],
  ['Silver Spear', 6, 12, 12, 'Piercing', 'fiends'],
  ['Holy Cascade', 4, 3, 6, 'Bludgeoning', 'unholy'],
] as const)('shows and rolls both %s damage components with heightening', (name, baseRank, baseDice, baseSpirit, type, condition) => {
  const entry: ContentEntry = { id: name, name, systems: ['pf2e'], kind: 'spell', source: 'official',
    level: baseRank, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  expect(spellDamage(name, baseRank - 1)).toEqual([])
  vi.spyOn(Math, 'random').mockReturnValue(0)
  for (const rank of [baseRank, baseRank + 2]) {
    const dice = baseDice + (rank - baseRank) * (name === 'Holy Cascade' ? 1 : 2)
    const spirit = baseSpirit + (rank - baseRank) * 2
    const formula = `${dice}d6 ${type} + ${spirit}d6 Spirit`
    const markup = renderToStaticMarkup(<SpellActions name={name} rank={rank} entry={entry} />)
    expect(markup).toContain(`<small>${formula}</small>`)
    expect(markup).toContain(`Extra damage against ${condition}`)
    expect(renderToStaticMarkup(<SpellDamageRolls name={name} rank={rank} />)).toContain(formula)
    const tree = SpellActions({ name, rank, entry })
    const roll = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === DamageRoll)
    if (!isValidElement<Parameters<typeof DamageRoll>[0]>(roll)) throw new Error('Missing combined damage roll')
    const setResult = vi.fn()
    vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
    const buttonTree = DamageRoll(roll.props)
    const button = Children.toArray(buttonTree.props.children).find(child => isValidElement(child) && child.type === 'button')
    if (!isValidElement<{ onClick: () => void }>(button)) throw new Error('Missing damage button')
    button.props.onClick()
    expect(setResult).toHaveBeenCalledWith({ damage: roll.props.damage, result: { primary: dice, additional: spirit } })
    vi.mocked(useState).mockReturnValueOnce([setResult.mock.calls[0][0], vi.fn()])
    const rolled = renderToStaticMarkup(<DamageRoll {...roll.props} />).replace(/<[^>]*>/g, '')
    expect(rolled).toContain(`${dice} ${type} + ${spirit} Spirit`)
  }
})

it('rolls Sacred Nimbus spirit damage with heightening and preserves its timing and target restrictions', () => {
  expect(spellDamage('Sacred Nimbus', 3)).toEqual([])
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const entry: ContentEntry = { id: 'sacred-nimbus', name: 'Sacred Nimbus', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 4, traits: ['Holy'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  for (const [rank, dice] of [[4, 5], [5, 6], [10, 11]]) {
    const [damage] = spellDamage(entry.name, rank)
    expect(damage).toMatchObject({ dice, sides: 6, type: 'spirit' })
    expect(rollSpellDamage(damage)).toBe(dice)
    const markup = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
    expect(markup).toContain(`<small>${dice}d6 Spirit</small>`)
    expect(markup).toContain('At the end of your turn; fiends, undead, and creatures with a weakness to spirit damage')
  }
})

it('rolls Blazing Blade fire plus good damage with heightened critical persistent damage', () => {
  expect(spellDamage('Blazing Blade', 2, 3)).toEqual([{ label: 'Damage', dice: 1, sides: 6, bonus: 3, type: 'fire',
    additional: { label: 'Good damage', dice: 1, sides: 6, type: 'good' } }])
  expect(spellDamage('Blazing Blade', 6, 3)[1]).toEqual({ label: 'Critical persistent damage', dice: 2, sides: 6, type: 'persistent good' })
})

it('rolls Burstmoji damage and shows heightened hazardous terrain damage', () => {
  expect(spellDamage('Burstmoji', 3)).toEqual([])
  for (const [rank, dice, terrain] of [[4, 6, 5], [7, 12, 11], [10, 18, 17]]) {
    expect(spellDamage('Burstmoji', rank)).toEqual([{ label: 'Damage', dice, sides: 6, type: 'fire',
      additional: { label: 'Hazardous terrain', dice: 0, sides: 0, bonus: terrain, type: 'fire' } }])
  }
})

it.each([[8, 12], [9, 13], [10, 14]])('rolls Arctic Rift cold damage at rank %i', (rank, dice) => {
  const entry: ContentEntry = { id: 'arctic-rift', name: 'Arctic Rift', systems: ['pf2e', 'sf2e'], kind: 'spell',
    source: 'official', level: 8, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 7)).toEqual([])
  expect(spellActionRolls(entry.name, rank, entry)).toEqual([{
    actions: 'Two Actions', damage: { label: 'Damage', dice, sides: 8, type: 'cold' },
  }])
  const html = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
  expect(html).toContain('aria-label="Roll Arctic Rift: Damage"')
  expect(html).toContain(`<small>${dice}d8 Cold</small>`)
})

it('scales Howling Blizzard damage by rank', () => {
  expect(spellDamage('Howling Blizzard', 5)).toMatchObject([{ dice: 10, sides: 6, type: 'cold' }])
  expect(spellDamage('Howling Blizzard', 7)).toMatchObject([{ dice: 14, sides: 6, type: 'cold' }])
})

it("heightens Deity's Strike at 9th rank", () => {
  expect(spellDamage("Deity's Strike", 8)).toMatchObject([{ dice: 7, sides: 12, type: 'force', components: [{ dice: 5, sides: 6, type: 'spirit' }] }])
  expect(spellDamage("Deity's Strike", 9)).toMatchObject([{ dice: 8, components: [{ dice: 6, sides: 6, type: 'spirit' }] }])
})

it('rolls Cry of Destruction as d8s, or d12s after already damaging an enemy', () => {
  expect(spellDamage('Cry of Destruction', 3)).toMatchObject([{ dice: 3, sides: 8, type: 'sonic' }, { dice: 3, sides: 12 }])
})

it("rolls Nature's Bounty as 3d10+12, +6 per rank above 4th", () => {
  expect(spellDamage("Nature's Bounty", 4)).toMatchObject([{ dice: 3, sides: 10, bonus: 12, type: 'HP' }])
  expect(spellDamage("Nature's Bounty", 6)).toMatchObject([{ bonus: 24 }])
})

it('rolls Savor the Sting initial and persistent mental damage together', () => {
  expect(spellDamage('Savor the Sting', 2)).toMatchObject([{ dice: 2, sides: 4, type: 'mental', additional: { dice: 2, sides: 4, type: 'persistent mental' } }])
})

it('scales Doom Mark void damage by rank', () => {
  expect(spellDamage('Doom Mark', 6)).toMatchObject([{ dice: 6, sides: 8, type: 'void' }])
  expect(spellDamage('Doom Mark', 8)).toMatchObject([{ dice: 8 }])
})

it('scales Warshard Shot piercing and spirit damage by rank', () => {
  expect(spellDamage('Warshard Shot', 5)).toMatchObject([{ dice: 5, sides: 6, type: 'piercing', components: [{ dice: 5, type: 'spirit' }] }])
  expect(spellDamage('Warshard Shot', 7)).toMatchObject([{ dice: 7, components: [{ dice: 7 }] }])
})

it('scales Vital Seed damage by rank', () => {
  expect(spellDamage('Vital Seed', 4)).toMatchObject([{ dice: 2, sides: 12, type: 'void' }])
  expect(spellDamage('Vital Seed', 7)).toMatchObject([{ dice: 3, sides: 12 }])
})

it('scales Moonlight Ray damage by rank', () => {
  expect(spellDamage('Moonlight Ray', 3)).toMatchObject([{ dice: 5, sides: 6, type: 'cold', additional: { dice: 5, type: 'spirit' } }])
  expect(spellDamage('Moonlight Ray', 5)).toMatchObject([{ dice: 9, additional: { dice: 9 } }])
})

it('scales Soul Surge damage by rank', () => {
  expect(spellDamage('Soul Surge', 2)).toMatchObject([{ dice: 6, sides: 6, type: 'spirit' }])
  expect(spellDamage('Soul Surge', 4)).toMatchObject([{ dice: 10, sides: 6, type: 'spirit' }])
})

it('scales Fire Ray damage by rank', () => {
  expect(spellDamage('Fire Ray', 1)).toMatchObject([{ dice: 2, sides: 6, type: 'fire', additional: { dice: 1, sides: 6 } }])
  expect(spellDamage('Fire Ray', 3)).toMatchObject([{ dice: 6, sides: 6, type: 'fire', additional: { dice: 3, sides: 6 } }])
})

it('rolls Wall of Fire damage at its actual cast rank', () => {
  const entry: ContentEntry = { id: 'wall-of-fire', name: 'Wall of Fire', systems: ['sf2e'], kind: 'spell',
    source: 'official', level: 4, traits: [], description: '', data: { actions: 'Three Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 3)).toEqual([])
  for (const rank of [4, 7, 10]) {
    expect(spellDamage(entry.name, rank)).toEqual([{ label: 'Damage', dice: rank, sides: 6, type: 'fire' }])
    expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)).toContain(`${rank}d6 fire`)
  }
})

it('rolls Divine Decree spirit damage at its cast rank without save outcomes', () => {
  const entry: ContentEntry = { id: 'divine-decree', name: 'Divine Decree', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 7, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 6)).toEqual([])
  for (const rank of [7, 8, 10]) {
    const [damage] = spellDamage(entry.name, rank)
    expect(damage).toEqual({ label: 'Damage', dice: rank, sides: 10, type: 'spirit' })
    expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)).toContain(`${rank}d10 spirit`)
    vi.spyOn(Math, 'random').mockReturnValue(0)
    expect(rollSpellDamage(damage)).toBe(rank)
  }
})

it('rolls Shatter sonic damage at its cast rank', () => {
  const entry: ContentEntry = { id: 'shatter', name: 'Shatter', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 2, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 1)).toEqual([])
  vi.spyOn(Math, 'random').mockReturnValue(0)
  for (const rank of [2, 3, 10]) {
    const [damage] = spellDamage(entry.name, rank)
    expect(damage).toEqual({ label: 'Damage', dice: rank, sides: 10, type: 'sonic' })
    expect(rollSpellDamage(damage)).toBe(rank)
    const markup = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
    expect(markup).toContain('aria-label="Roll Shatter: Damage"')
    expect(markup).toContain(`${rank}d10 sonic`)
  }
})

it('rolls Breath of Life healing as a reaction with two-rank heightening', () => {
  const entry: ContentEntry = { id: 'breath-of-life', name: 'Breath of Life', systems: ['pf2e', 'sf2e'], kind: 'spell',
    source: 'official', level: 5, traits: [], description: '', data: { actions: 'Reaction' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 4)).toEqual([])
  vi.spyOn(Math, 'random').mockReturnValue(0)
  for (const [rank, dice] of [[5, 5], [6, 5], [7, 6], [9, 7], [10, 7]]) {
    const [damage] = spellDamage(entry.name, rank)
    expect(damage).toEqual({ label: 'Healing', dice, sides: 8, type: 'HP' })
    expect(rollSpellDamage(damage)).toBe(dice)
    const markup = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
    expect(markup).toContain('aria-label="Roll Breath of Life: Healing"')
    expect(markup).toContain(`title="Reaction; Healing: ${dice}d8 HP"`)
  }
})

it.each([
  [0, 'Supernova', 'fire', 'electricity', undefined],
  [1, 'Earthquake', 'bludgeoning', undefined, undefined],
  [2, 'Inferno', 'fire', undefined, undefined],
  [3, 'Eldritch Storm', 'sonic', 'mental', undefined],
  [4, 'Flash Freeze', 'cold', undefined, undefined],
  [5, 'Radioactive Blast', 'bludgeoning', 'fire', 3],
] as const)('rolls Warp World effect %i with heightened damage', (index, name, type, persistent, poison) => {
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  random.mockReturnValueOnce((index + 0.1) / 6)
  const result = rollWarpWorld(6)
  expect(result).toEqual({ index, damage: 6, persistent: persistent ? 3 : undefined, poison })
  expect(random).toHaveBeenCalledTimes(1 + 6 + (persistent ? 3 : 0) + (poison ? 3 : 0))
  vi.mocked(useState).mockReturnValueOnce([result, vi.fn()])
  const html = renderToStaticMarkup(<WarpWorldRoll rank={6} />)
  expect(html).toContain(`${name}: 6 ${type}`)
  if (persistent) expect(html).toContain(`3 persistent ${persistent}`)
  if (poison) expect(html).toContain('critical failure: 3 persistent poison')
})

it('toggles Warp World rolls from its action icon', () => {
  const setResult = vi.fn()
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
  const tree = WarpWorldRoll({ rank: 4 })
  const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw new Error('Missing Warp World roll button')
  button.props.onClick()
  expect(setResult).toHaveBeenCalledWith({ index: 0, damage: 4, persistent: 1, poison: undefined })
  vi.mocked(useState).mockReturnValueOnce([{ index: 0, damage: 4, persistent: 1 }, setResult])
  const active = WarpWorldRoll({ rank: 4 })
  const clear = Children.toArray(active.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(clear)) throw new Error('Missing Warp World clear button')
  clear.props.onClick()
  expect(setResult).toHaveBeenLastCalledWith(undefined)
  expect(random).toHaveBeenCalledTimes(6)
  expect(renderToStaticMarkup(<SpellActions name="Warp World" rank={4} />)).toContain('aria-label="Roll Warp World"')
})

it('offers Quantum Negation damage by target level without calculating save outcomes', () => {
  const entry: ContentEntry = { id: 'quantum-negation', name: 'Quantum Negation', systems: ['sf2e'], kind: 'spell',
    source: 'official', level: 10, traits: ['Focus'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 9)).toEqual([])
  const rolls = spellActionRolls(entry.name, 10, entry)
  expect(rolls.map(roll => roll.damage)).toMatchObject([
    { label: 'Target level 13 or lower', bonus: 9999, dice: 0 },
    { label: 'Target level 14-16', dice: 25, sides: 10 },
    { label: 'Target level 17 or higher', dice: 20, sides: 10 },
  ])
  expect(rolls.every(roll => roll.actions === 'Two Actions')).toBe(true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rolls.map(roll => rollSpellDamage(roll.damage))).toEqual([9999, 25, 20])
  const html = renderToStaticMarkup(<SpellActions name={entry.name} rank={10} entry={entry} />)
  expect(html).toContain('Reduce Will save success by one step')
  expect(html).toContain('25d10 untyped damage')
  expect(html).toContain('20d10 untyped damage')
  expect(html.match(/<button /g)).toHaveLength(1)
  const visible = html.match(/<button[^>]*>[\s\S]*?<\/button>/)?.[0].replace(/^<button[^>]*>/, '')
  expect(visible).toContain('aria-label="Two Actions"')
  expect(visible).toContain('25d10 Untyped damage')
  expect(visible).toContain('20d10 Untyped damage')
  const damages = rolls.map(roll => roll.damage)
  const setResults = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, setResults])
  const tree = MultipleDamageRoll({ name: entry.name, damages, actions: 'Two Actions' })
  const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw new Error('Missing Quantum Negation roll')
  button.props.onClick()
  expect(setResults).toHaveBeenCalledWith({ damages, results: [9999, 25, 20] })
  vi.mocked(useState).mockReturnValueOnce([{ damages, results: [9999, 25, 20] }, setResults])
  const result = renderToStaticMarkup(<MultipleDamageRoll name={entry.name} damages={damages} actions="Two Actions" />)
  for (const text of ['Target level 13 or lower: 9999', 'Target level 14-16: 25', 'Target level 17 or higher: 20']) {
    expect(result).toContain(text)
  }
  vi.mocked(useState).mockReturnValueOnce([{ damages, results: [9999, 25, 20] }, setResults])
  const shown = MultipleDamageRoll({ name: entry.name, damages, actions: 'Two Actions' })
  const clear = Children.toArray(shown.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(clear)) throw new Error('Missing clear button')
  clear.props.onClick()
  expect(setResults).toHaveBeenLastCalledWith(undefined)
})

it('scales other cantrips with their heightening steps', () => {
  expect(spellDamage('Daze', 1)[0]).toMatchObject({ dice: 1, sides: 6, type: 'mental' })
  expect(spellDamage('Daze', 5)[0].dice).toBe(3)
  expect(spellDamage('Divine Lance', 4)[0]).toMatchObject({ dice: 5, sides: 4, type: 'spirit' })
  expect(spellDamage('Spirit Object', 3)[0].dice).toBe(6)
  expect(spellDamage('Ghostly Shift', 6)[0]).toMatchObject({ dice: 4, type: 'force (amp only)' })
  expect(spellDamage('Vitality Lash', 0)).toEqual([])
})

it.each([[1, 0, 1], [3, 1, 2], [9, 4, 5]])('scales Ancient Dust at rank %i using the spellcasting modifier', (rank, dice, persistent) => {
  expect(spellDamage('Ancient Dust', rank, 4)[0]).toMatchObject({
    dice, sides: 6, bonus: 4, type: 'void', additional: { bonus: persistent, type: 'void' },
  })
  expect(spellDamage('Ancient Dust', rank)).toEqual([])
})

it('uses the spellcasting modifier for Torturous Trauma and reports when it is unavailable', () => {
  expect(spellDamage('Torturous Trauma', 4, -1)[0]).toMatchObject({ dice: 4, sides: 4, bonus: -1 })
  expect(spellDamage('Torturous Trauma', 1)).toEqual([])
  const entry: ContentEntry = { id: 'trauma', name: 'Torturous Trauma', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Cantrip'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={4} entry={entry} />)).toContain('Spellcasting modifier unavailable')
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={4} entry={entry} spellcastingModifier={-1} />))
    .toContain('4d4-1 bludgeoning')
})

it.each([[1, 1], [2, 2], [5, 2], [6, 3], [9, 3], [10, 4]])('scales Thrall Charge at rank %i', (rank, dice) => {
  expect(spellDamage('Thrall Charge', rank)[0]).toMatchObject({
    dice, sides: 6, additional: { bonus: rank, label: 'Destroyed thrall status bonus' },
  })
})

it.each([[1, 1], [2, 1], [3, 3], [5, 4], [7, 5], [9, 6], [10, 6]])('scales Glass Shield at rank %i', (rank, dice) => {
  expect(spellDamage('Glass Shield', rank)[0]).toMatchObject({ dice, sides: 4, type: 'piercing' })
})

it('shows Ignition melee and ranged on separate rows, in alphabetical order', () => {
  const entry: ContentEntry = { id: 'ignition', name: 'Ignition', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Cantrip'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage('Ignition', 3)).toMatchObject([
    { label: 'Melee', dice: 4, sides: 6, additional: { dice: 3, sides: 6 } },
    { label: 'Ranged', dice: 4, sides: 4, additional: { dice: 3, sides: 4 } },
  ])
  const markup = renderToStaticMarkup(<SpellActions name="Ignition" rank={3} entry={entry} />)
  expect(markup).toContain('class="weapon-form-summaries"')
  expect(markup.indexOf('Roll Ignition: Melee')).toBeLessThan(markup.indexOf('Roll Ignition: Ranged'))
  expect(markup).toContain('Melee: 4d6 Fire')
  expect(markup).toContain('Ranged: 4d4 Fire')
})

it('shows conditional and alternative damage for other cantrips', () => {
  expect(spellDamage('Bramble Bush', 5)).toMatchObject([
    { dice: 3, sides: 4 }, { dice: 1, sides: 4, bonus: 2 },
  ])
  expect(spellDamage('Glimpse Weakness', 5)).toMatchObject([{ bonus: 6 }, { dice: 3, sides: 4, bonus: 3 }])
  expect(spellDamage('Live Wire', 5)[0]).toMatchObject({
    dice: 3, components: [{ dice: 3, type: 'electricity' }, { dice: 3, type: 'persistent electricity (critical hit)' }],
  })
  expect(spellDamage('Puff of Poison', 5)[0]).toMatchObject({ dice: 3, additional: { dice: 3, type: 'poison' } })
  expect(spellDamage('Poison Dart', 1)[0]).toMatchObject({ dice: 2, sides: 4, type: 'poison' })
  expect(spellDamage('Poison Dart', 5)[0]).toMatchObject({ dice: 6, sides: 4, type: 'poison' })
  expect(spellDamage('Needle Darts', 5)[0].additional).toMatchObject({ bonus: 5, type: 'bleed' })
  expect(spellDamage('Slashing Gust', 5)[0].additional).toMatchObject({ dice: 5, sides: 4, type: 'bleed' })
  expect(spellDamage('Redistribute Potential', 1)[0].type).toBe('cold or fire')
  expect(spellDamage('Redistribute Potential', 5)[1]).toMatchObject({ dice: 14, sides: 6, type: 'cold or fire' })
  expect(spellDamage('Telekinetic Rend', 5)[1]).toMatchObject({ dice: 3, additional: { dice: 3, type: 'slashing' } })
  expect(spellDamage('Dancing Blade', 5)[1]).toMatchObject({ dice: 5, sides: 10 })
  expect(spellDamage('Shatter Mind', 5)[1]).toMatchObject({ dice: 7, sides: 10 })
  expect(spellDamage('Imaginary Weapon', 5)[1]).toMatchObject({ dice: 10, sides: 6 })
})

it('rolls Dragon Breath at selected Dragon Spit energy and heightened rank', () => {
  const dragonBreath: ContentEntry = { id: 'dragon-breath', name: 'Dragon Breath', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 3, traits: [], description: '',
    data: { actions: 'Two Actions', dragon_breath_energy: 'electricity' }, effects: [], updatedAt: 1 }
  expect(spellDamage('Dragon Breath', 3, undefined, 'acid')).toEqual([
    { label: 'Damage', dice: 5, sides: 6, type: 'acid' },
  ])
  expect(spellDamage('Dragon Breath', 6, undefined, 'cold')).toEqual([
    { label: 'Damage', dice: 11, sides: 6, type: 'cold' },
  ])
  expect(spellDamage('Dragon Breath', 3)).toEqual([])
  expect(spellDamage('Dragon Breath', 2, undefined, 'fire')).toEqual([])
  expect(spellActionRolls('Dragon Breath', 3, dragonBreath)).toMatchObject([
    { actions: 'Two Actions', damage: { dice: 5, sides: 6, type: 'electricity' } },
  ])
  expect(renderToStaticMarkup(<SpellActions name="Dragon Breath" rank={3} entry={dragonBreath} />))
    .toContain('5d6 electricity')
})

it('uses the character spellcasting ability for cantrip damage in the spell list', () => {
  const entry: ContentEntry = { id: 'trauma', name: 'Torturous Trauma', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Cantrip'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const c: Character = { id: 'c', systems: ['pf2e'], name: 'Test', level: 5,
    abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 }, feats: [], equipment: [], lores: [],
    languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spellcasting: { ability: 'int', tradition: 'Arcane', rank: 1, slots: {} },
    spells: [{ name: entry.name, rank: 1, cantrip: true }],
  }
  const markup = renderToStaticMarkup(<SpellsSection c={c} entries={[entry]} save={() => {}} />)
  expect(markup).toContain('3d4+4 bludgeoning')
  expect(markup).not.toContain('Spellcasting modifier unavailable')
})

it.each([[1, 2], [5, 6], [10, 11]])('scales Electric Arc, Frostbite, and Gouging Claw at rank %i', (rank, dice) => {
  for (const [name, sides, type] of [
    ['Electric Arc', 4, 'electricity'], ['Frostbite', 4, 'cold'], ['Gouging Claw', 6, 'piercing or slashing'],
  ] as const) {
    const entry: ContentEntry = { id: name, name, systems: ['pf2e'], kind: 'spell',
      source: 'official', level: 1, traits: ['Cantrip'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
    const damage = spellDamage(name, rank)[0]
    expect(damage).toMatchObject({ dice, sides, type })
    expect(spellDamage(name, 0)).toEqual([])
    expect(renderToStaticMarkup(<SpellActions name={name} rank={rank} entry={entry} />))
      .toContain(`${dice}d${sides} ${type}`)
    vi.spyOn(Math, 'random').mockReturnValue(0)
    expect(rollSpellDamage(damage)).toBe(dice)
    vi.mocked(Math.random).mockReturnValue(0.999999)
    expect(rollSpellDamage(damage)).toBe(dice * sides)
    vi.restoreAllMocks()
  }
  expect(spellDamage('Frostbite', rank)[0].note).toContain(`weakness ${rank}`)
  expect(spellDamage('Gouging Claw', rank)[0].additional).toMatchObject({ bonus: rank + 1, type: 'persistent bleed' })
})

it.each([[1, 2], [5, 6], [10, 11]])('shows Gouging Claw persistent bleed at rank %i', (rank, bleed) => {
  const damage = spellDamage('Gouging Claw', rank)[0]
  const setResult = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
  const tree = DamageRoll({ name: 'Gouging Claw', damage, actions: 'Two Actions', toggleResult: true })
  const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw Error('Missing damage roll')
  vi.spyOn(Math, 'random').mockReturnValue(0)
  button.props.onClick()
  expect(Math.random).toHaveBeenCalledTimes(rank + 1)
  expect(setResult).toHaveBeenCalledWith({ primary: rank + 1, additional: bleed })
  vi.mocked(useState).mockReturnValueOnce([{ primary: rank + 1, additional: bleed }, vi.fn()])
  const html = renderToStaticMarkup(<DamageRoll name="Gouging Claw" damage={damage} actions="Two Actions" toggleResult />)
  expect(html).toContain(`${rank + 1} piercing or slashing + ${bleed} persistent bleed`)
  expect(html).toContain('Double damage and bleed on a critical success')
})

it('toggles spell damage off before rolling again without counting a clear as a roll', () => {
  const damage = { label: 'Damage', dice: 2, sides: 6, type: 'fire' }
  const setResult = vi.fn()
  const onRoll = vi.fn()
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  const click = (result: number | undefined) => {
    vi.mocked(useState).mockReturnValueOnce([result, setResult])
    const tree = DamageRoll({ name: 'Test', damage, actions: 'Two Actions', toggleResult: true, onRoll })
    const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
    if (!isValidElement<{ onClick: () => void; 'aria-label': string }>(button)) throw Error('Missing damage roll')
    expect(button.props['aria-label']).toBe(result === undefined ? 'Roll Test: Damage' : 'Hide Test: Damage result')
    button.props.onClick()
  }
  click(undefined)
  expect(setResult).toHaveBeenLastCalledWith(2)
  expect(random).toHaveBeenCalledTimes(2)
  click(2)
  expect(setResult).toHaveBeenLastCalledWith(undefined)
  expect(random).toHaveBeenCalledTimes(2)
  expect(onRoll).toHaveBeenCalledTimes(1)
  random.mockReturnValue(0.999999)
  click(undefined)
  expect(setResult).toHaveBeenLastCalledWith(12)
  expect(random).toHaveBeenCalledTimes(4)
  expect(onRoll).toHaveBeenCalledTimes(2)
  click(0)
  expect(setResult).toHaveBeenLastCalledWith(undefined)
  expect(onRoll).toHaveBeenCalledTimes(2)
  const entry: ContentEntry = { id: 'fireball', name: 'Fireball', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 3, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const actions = SpellActions({ name: entry.name, rank: 3, entry })
  const roll = Children.toArray(actions.props.children).find(child => isValidElement(child) && child.type === DamageRoll)
  expect(isValidElement<{ toggleResult: boolean }>(roll) && roll.props.toggleResult).toBe(true)
})

it('keeps rolled damage type when activation changes current damage options', () => {
  const charged = { label: 'Damage', dice: 2, sides: 4, type: 'electricity' }
  const uncharged = { label: 'Damage', dice: 2, sides: 4, type: 'piercing' }
  vi.mocked(useState).mockReturnValueOnce([{ damage: charged, result: 5 }, vi.fn()])
  expect(renderToStaticMarkup(<DamageRoll name="Energized Spikes" damage={uncharged} toggleResult preserveDamage />))
    .toContain('5 electricity')
})

it.each([[1, 1], [3, 2], [5, 3], [9, 5]])('scales Caustic Blast rank %i to %id8 acid', (rank, dice) => {
  const entry: ContentEntry = { id: 'caustic-blast', name: 'Caustic Blast', systems: ['sf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Cantrip', 'Acid'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const damage = spellDamage(entry.name, rank)[0]
  expect(damage).toMatchObject({ label: 'Damage', dice, sides: 8, type: 'acid',
    note: `Critical failure: ${dice} persistent acid` })
  expect(spellDamage(entry.name, 0)).toEqual([])
  expect(spellActionRolls(entry.name, rank, entry)).toMatchObject([{ actions: 'Two Actions', damage }])
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain(`title="Two Actions; Damage: ${dice}d8 acid; Critical failure: ${dice} persistent acid"`)
})

it.each([9, 10])('rolls both Atomic Blast damage components without heightening at rank %i', rank => {
  const entry: ContentEntry = { id: 'atomic-blast', name: 'Atomic Blast', systems: ['sf2e'], kind: 'spell',
    source: 'official', level: 9, traits: [], description: '', data: { actions: 'Three Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 8)).toEqual([])
  expect(spellActionRolls(entry.name, rank, entry)).toEqual([{
    actions: 'Three Actions', damage: { label: 'Damage', dice: 5, sides: 12, type: 'bludgeoning',
      components: [{ dice: 5, sides: 12, type: 'fire' }] },
  }])
  const html = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
  expect(html).toContain('aria-label="Roll Atomic Blast: Damage"')
  expect(html).toContain('<small>5d12 Bludgeoning + 5d12 Fire</small>')
})

it('rolls every Cataclysm component once without helper text', () => {
  const entry: ContentEntry = { id: 'cataclysm', name: 'Cataclysm', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 10, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 9)).toEqual([])
  const rolls = spellActionRolls(entry.name, 10, entry)
  expect(rolls).toHaveLength(1)
  const save = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, save])
  const tree = DamageRoll({ name: entry.name, damage: rolls[0].damage, actions: rolls[0].actions })
  const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw new Error('Missing Cataclysm roll')
  const random = vi.spyOn(Math, 'random')
  for (let i = 0; i < 21; i++) random.mockReturnValueOnce(Math.floor(i / 3) / 10)
  button.props.onClick()
  expect(random).toHaveBeenCalledTimes(21)
  expect(save).toHaveBeenCalledWith([3, 6, 9, 12, 15, 18, 21])
  vi.mocked(useState).mockReturnValueOnce([[3, 6, 9, 12, 15, 18, 21], vi.fn()])
  const html = renderToStaticMarkup(<DamageRoll name={entry.name} damage={rolls[0].damage} actions="Two Actions" />)
  for (const text of ['3 acid', '6 bludgeoning', '9 cold', '12 electricity',
    '15 bludgeoning', '18 bludgeoning', '21 fire']) expect(html).toContain(text)
  for (const text of ['grounded', 'flying', 'tsunami', 'swimming', 'Treat resistances'])
    expect(html).not.toContain(text)
})

it.each([
  ['Blood Infusion', 1, { label: 'Failure damage', hideLabel: true, dice: 1, sides: 6, type: 'persistent bleed',
    note: 'Success: 1 persistent bleed; critical failure: 2d6 persistent bleed' }],
  ['Bloody Tendrils', 6, { label: 'Damage', dice: 2, sides: 12, type: 'bludgeoning' }],
  ['Blossoming Gore', 7, { label: 'Persistent bleed', hideLabel: true, dice: 0, sides: 0, bonus: 14, type: 'persistent bleed' }],
  ['Bone Spear', 3, { label: 'Damage', dice: 6, sides: 6, type: 'piercing' }],
  ['Bony Barrage', 4, { label: 'Damage', dice: 4, sides: 10, type: 'piercing' }],
  ['Necrotic Bomb', 5, { label: 'Damage', dice: 5, sides: 12, type: 'void' }],
  ['Song of the Soul', 5, { label: 'Healing', hideLabel: true, dice: 5, sides: 8, type: 'HP' }],
  ['Zombie Horde', 5, { label: 'Damage', dice: 5, sides: 4, type: 'bludgeoning' }],
  ['Eclipse Burst', 9, { label: 'Damage', dice: 10, sides: 10, type: 'cold',
    additional: { label: 'Void damage to living creatures', dice: 10, sides: 4, type: 'void' } }],
] as const)('rolls %s at rank %i using its documented damage', (name, rank, expected) => {
  expect(spellDamage(name, rank)).toEqual([expected])
  const [roll] = spellDamage(name, rank)
  expect(renderToStaticMarkup(<SpellActions name={name} rank={rank}
    entry={{ id: name, name, systems: ['pf2e'], kind: 'spell', source: 'official', level: rank,
      traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }} />))
    .toContain(roll.additional ? roll.additional.label : roll.type)
})

it('records a limited damage roll once and refuses disabled rolls', () => {
  const onRoll = vi.fn()
  const damage = { label: 'Damage', dice: 2, sides: 8, type: 'fire' }
  const run = (disabled: boolean) => {
    vi.mocked(useState).mockReturnValueOnce([undefined, vi.fn()])
    const tree = DamageRoll({ name: 'Test', damage, disabled, onRoll })
    const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
    if (!isValidElement<{ onClick: () => void }>(button)) throw new Error('Missing damage roll')
    button.props.onClick()
  }
  run(false)
  run(true)
  expect(onRoll).toHaveBeenCalledTimes(1)
})

it('offers Dread Mosquito Storm area damage and selectable Necrotic Blood stages', () => {
  const entry: ContentEntry = { id: 'dread-mosquito-storm', name: 'Dread Mosquito Storm', systems: ['pf2e'],
    kind: 'spell', source: 'official', level: 8, traits: [], description: '', data: { actions: 'Three Actions' },
    effects: [], updatedAt: 1 }
  const html = renderToStaticMarkup(<SpellActions name={entry.name} rank={8} entry={entry} />)
  expect(html).toContain('aria-label="Roll Dread Mosquito Storm: Area damage"')
  expect(html).toContain('1 void')
  expect(html).toContain('aria-label="Necrotic Blood stage"')
  expect(html).toContain('Stage 1 disease damage: 3d10 void')
})

it('rolls and rerolls all ten Primal Howl dice when its two-action button is clicked and announces the total', () => {
  const damage = { label: 'Damage', dice: 10, sides: 6, type: 'sonic' }
  const setResult = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
  const tree = DamageRoll({ name: 'Primal Howl', damage, actions: 'Two Actions' })
  const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw new Error('Missing damage roll button')
  vi.spyOn(Math, 'random').mockReturnValue(0.999999)
  button.props.onClick()
  expect(Math.random).toHaveBeenCalledTimes(10)
  expect(setResult).toHaveBeenLastCalledWith(60)
  vi.mocked(Math.random).mockReturnValue(0)
  button.props.onClick()
  expect(Math.random).toHaveBeenCalledTimes(20)
  expect(setResult).toHaveBeenLastCalledWith(10)
  vi.mocked(useState).mockReturnValueOnce([10, setResult])
  const html = renderToStaticMarkup(<DamageRoll name="Primal Howl" damage={damage} actions="Two Actions" />)
  expect(html).toContain('title="Two Actions; Damage: 10d6 sonic"')
  expect(html).toContain('<output aria-live="polite" aria-label="Primal Howl: Damage result"> 10 sonic</output>')
})

it('hides a displayed Primal Howl result on the next action click', () => {
  const setResult = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([10, setResult])
  const tree = DamageRoll({ name: 'Primal Howl', damage: { label: 'Damage', dice: 10, sides: 6, type: 'sonic' },
    actions: 'Two Actions', toggleResult: true })
  const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw new Error('Missing damage roll button')
  const random = vi.spyOn(Math, 'random')
  button.props.onClick()
  expect(setResult).toHaveBeenCalledWith(undefined)
  expect(random).not.toHaveBeenCalled()
})

it.each([['Heal Companion', 10], ['Heal Animal', 8]] as const)('maps %s action icons to their own heightened healing formulas', (name, sides) => {
  const rolls = spellActionRolls(name, 5)
  expect(rolls.map(roll => roll.actions)).toEqual(['One Action', 'Two Actions'])
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rolls.map(roll => rollSpellDamage(roll.damage))).toEqual([5, 45])
  vi.mocked(Math.random).mockReturnValue(0.999999)
  expect(rolls.map(roll => rollSpellDamage(roll.damage))).toEqual([5 * sides, 5 * sides + 40])
  const markup = renderToStaticMarkup(<SpellActions name={name} rank={5} />)
  expect(markup).toContain(`aria-label="Roll ${name}: 1-action healing"`)
  expect(markup).toContain(`aria-label="Roll ${name}: 2-action healing"`)
  expect(markup).toContain(`title="One Action; 1-action healing: 5d${sides} HP"`)
  expect(markup).toContain(`title="Two Actions; 2-action healing: 5d${sides}+40 HP"`)
  expect(markup.match(/<button /g)).toHaveLength(2)
})

it('rolls Heal at the selected action and spell rank', () => {
  const rolls = spellActionRolls('Heal', 5)
  expect(rolls.map(roll => [roll.actions, roll.damage.dice, roll.damage.bonus ?? 0]))
    .toEqual([['One Action', 5, 0], ['Two Actions', 5, 40], ['Three Actions', 5, 0]])
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rolls.map(roll => rollSpellDamage(roll.damage))).toEqual([5, 45, 5])
  const markup = renderToStaticMarkup(<SpellActions name="Heal" rank={5} actionOverride="Two Actions" />)
  expect(markup).toContain('aria-label="Roll Heal: 2-action healing"')
  expect(markup.replace(/<[^>]*>/g, '')).toContain('5d8+40 HP')
  expect(markup.replace(/<[^>]*>/g, '')).not.toContain('action healing')
  expect(markup).not.toContain('1-action healing')
  expect(markup).not.toContain('3-action healing')
})

it('rolls Rebuke Death healing for its selected action and heightened rank', () => {
  expect(spellActionRolls('Rebuke Death', 1).map(roll => [roll.actions, roll.damage.label, roll.damage.dice]))
    .toEqual([
      ['One Action', '1-action healing', 3],
      ['Two Actions', '2-action healing', 3],
      ['Three Actions', '3-action healing', 3],
    ])
  expect(spellDamage('Rebuke Death', 4).map(healing => healing.dice)).toEqual([6, 6, 6])
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(spellActionRolls('Rebuke Death', 1).map(roll => rollSpellDamage(roll.damage))).toEqual([3, 3, 3])
  const markup = renderToStaticMarkup(<SpellActions name="Rebuke Death" rank={1} actionOverride="Two Actions" />)
  expect(markup).toContain('aria-label="Roll Rebuke Death: 2-action healing"')
  expect(markup).toContain('title="Two Actions; 2-action healing: 3d6 HP"')
  expect(markup.replace(/<[^>]*>/g, '')).toContain('3d6 HP')
  expect(markup.replace(/<[^>]*>/g, '')).not.toContain('action healing')
  expect(markup).not.toContain('1-action healing')
  expect(markup).not.toContain('3-action healing')
})

it('rolls heightened Eradicate Undeath vitality damage', () => {
  expect(spellDamage('Eradicate Undeath', 3)).toEqual([])
  expect(spellDamage('Eradicate Undeath', 4)).toEqual([{ label: 'Damage', dice: 4, sides: 12, type: 'vitality' }])
  expect(spellDamage('Eradicate Undeath', 7)).toEqual([{ label: 'Damage', dice: 7, sides: 12, type: 'vitality' }])
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(spellDamage('Eradicate Undeath', 4)[0])).toBe(4)
  const entry: ContentEntry = { id: 'eradicate-undeath', name: 'Eradicate Undeath', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 4, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const markup = renderToStaticMarkup(<SpellActions name={entry.name} rank={4} entry={entry} />)
  expect(markup).toContain('aria-label="Roll Eradicate Undeath: Damage"')
  expect(markup).toContain('title="Two Actions; Damage: 4d12 vitality"')
})

it('uses a spell action icon for a supported damage roll and keeps non-rolling spell actions passive', () => {
  const entry: ContentEntry = { id: 'slime', name: 'Slime Spit', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellActionRolls(entry.name, 3, entry)).toMatchObject([{ actions: 'Two Actions', damage: { dice: 6, sides: 6 } }])
  const markup = renderToStaticMarkup(<SpellActions name={entry.name} rank={3} entry={entry} />)
  expect(markup).toContain('aria-label="Roll Slime Spit: Damage"')
  expect(markup).toContain('6d6 poison')
  const passive = renderToStaticMarkup(<SpellActions name="Sure Strike" rank={1} entry={{ ...entry, name: 'Sure Strike' }} />)
  expect(passive).toContain('aria-label="Two Actions"')
  expect(passive).not.toContain('<button')
  const multiple = renderToStaticMarkup(<SpellActions name="Pulverizing Wake" rank={7} entry={entry} />)
  expect(multiple.match(/<button /g)).toHaveLength(1)
  expect(multiple).toContain('Strike bonus')
  expect(multiple).toContain('Cone')
  expect(multiple).toContain('3d8 sonic')
  expect(multiple).toContain('8d8 sonic')
})

it('rolls Corrosive Haze acid damage and heightens by 1d8 and 1d6 persistent', () => {
  expect(spellDamage('Corrosive Haze', 6)).toMatchObject([{ dice: 6, sides: 8, type: 'acid', additional: { dice: 1, sides: 6 } }, { dice: 3, sides: 8 }])
  expect(spellDamage('Corrosive Haze', 8)).toMatchObject([{ dice: 8, additional: { dice: 3 } }, { dice: 5 }])
})

it('rolls Inject Nanobots acid damage and heightens by 2d6 per rank', () => {
  expect(spellDamage('Inject Nanobots', 2)).toMatchObject([{ dice: 4, sides: 6, type: 'acid' }])
  expect(spellDamage('Inject Nanobots', 5)).toMatchObject([{ dice: 10, sides: 6 }])
})

it.each([[5, 8], [6, 10], [10, 18]])('rolls Impaling Spike piercing damage at rank %i', (rank, dice) => {
  const entry: ContentEntry = { id: 'impaling-spike', name: 'Impaling Spike', systems: ['pf2e', 'sf2e'], kind: 'spell',
    source: 'official', level: 5, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 4)).toEqual([])
  expect(spellActionRolls(entry.name, rank, entry)).toEqual([{
    actions: 'Two Actions', damage: { label: 'Damage', dice, sides: 6, type: 'piercing' },
  }])
  const html = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
  expect(html).toContain('aria-label="Roll Impaling Spike: Damage"')
  expect(html).toContain(`title="Two Actions; Damage: ${dice}d6 piercing"`)
})

it.each([3, 4, 10])('rolls Lightning Bolt electricity damage at rank %i', rank => {
  const entry: ContentEntry = { id: 'lightning-bolt', name: 'Lightning Bolt', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 3, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 2)).toEqual([])
  expect(spellActionRolls(entry.name, rank, entry)).toEqual([{
    actions: 'Two Actions', damage: { label: 'Damage', dice: rank + 1, sides: 12, type: 'electricity' },
  }])
  const html = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
  expect(html).toContain('aria-label="Roll Lightning Bolt: Damage"')
  expect(html).toContain(`title="Two Actions; Damage: ${rank + 1}d12 electricity"`)
})

it('rolls verified Fireball, Void Warp, and Deathly Scream formulas at heightened ranks', () => {
  const fireball: ContentEntry = { id: 'fireball', name: 'Fireball', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 3, traits: [], data: { actions: 'Two Actions' }, effects: [], updatedAt: 1,
    description: 'A roaring blast detonates, dealing 6d6 fire damage.\n\nHeightened (+1) The damage increases by 2d6.' }
  expect(spellActionRolls('Fireball', 5, fireball)).toMatchObject([
    { actions: 'Two Actions', damage: { dice: 10, sides: 6, type: 'fire' } },
  ])
  expect(renderToStaticMarkup(<SpellActions name="Fireball" rank={5} entry={fireball} />))
    .toContain('title="Two Actions; Damage: 10d6 fire"')
  expect(spellDamage('Void Warp', 5)).toMatchObject([{ dice: 6, sides: 4, type: 'void' }])
  expect(spellDamage('Deathly Scream', 5)).toMatchObject([{ dice: 5, sides: 4, type: 'mental' }])
  expect(spellActionRolls('Harm', 5).map(roll => [roll.actions, roll.damage.dice]))
    .toEqual([['One Action', 5], ['Two Actions', 5], ['Three Actions', 5]])
  expect(spellActionRolls('Fireball', 2, fireball)).toEqual([])
})

it('rolls Curse of Death damage for all stages in one roll and scales with rank', () => {
  expect(spellDamage('Curse of Death', 4)).toEqual([])
  expect(spellDamage('Curse of Death', 5)).toEqual([{
    label: 'Damage', dice: 12, sides: 6, type: 'void',
    outcomes: [{ label: 'Stage 1', dice: 4 }, { label: 'Stage 2', dice: 8 }, { label: 'Stage 3', dice: 12 }],
  }])
  expect(spellDamage('Curse of Death', 8)[0]).toMatchObject({
    dice: 15, outcomes: [{ dice: 7 }, { dice: 11 }, { dice: 15 }],
  })
  const entry: ContentEntry = { id: 'curse-of-death', name: 'Curse of Death', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 5, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const markup = renderToStaticMarkup(<SpellActions name="Curse of Death" rank={6} entry={entry} />)
  expect(markup).not.toContain('Curse of Death stage')
  expect(markup).toContain('aria-label="Roll Curse of Death: Damage"')
  expect(markup).toContain('title="Two Actions; Damage: 5d6 / 9d6 / 13d6 void"')
  const save = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, save])
  const tree = DamageRoll({ name: 'Curse of Death', damage: spellDamage('Curse of Death', 6)[0], actions: 'Two Actions' })
  const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw Error('Missing Curse of Death roll')
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  button.props.onClick()
  expect(random).toHaveBeenCalledTimes(13)
  expect(save).toHaveBeenCalledWith([5, 9, 13])
})

it.each([
  ['Eldritch Wrath', 4, 3, 10, 9, 12, 'mental', 'Two Actions'],
  ['Slice Reality', 6, 7, 10, 11, 8, 'void', 'Three Actions'],
  ['Death Sentence', 7, 11, 10, 14, 10, 'spirit', 'Two Actions'],
] as const)('rolls %s at base and heightened ranks', (name, baseRank, baseDice, highRank, highDice, sides, type, actions) => {
  const entry: ContentEntry = { id: name, name, systems: ['sf2e'], kind: 'spell',
    source: 'official', level: baseRank, traits: [], description: '', data: { actions }, effects: [], updatedAt: 1 }
  expect(spellDamage(name, baseRank - 1)).toEqual([])
  expect(spellDamage(name, baseRank)).toMatchObject([{ dice: baseDice, sides, type }])
  const roll = spellActionRolls(name, highRank, entry)[0]
  expect(roll).toMatchObject({ actions, damage: { dice: highDice, sides, type } })
  expect(renderToStaticMarkup(<SpellActions name={name} rank={highRank} entry={entry} />))
    .toContain(`title="${actions}; Damage: ${highDice}d${sides} ${type}"`)
  const setResult = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
  const button = Children.toArray(DamageRoll({ name, damage: roll.damage, actions }).props.children)
    .find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw Error('Missing damage roll')
  vi.spyOn(Math, 'random').mockReturnValue(0.999999)
  button.props.onClick()
  expect(setResult).toHaveBeenCalledWith(highDice * sides)
})

it('rolls Call Cosmos cold and fire independently from the action icon', () => {
  const name = 'Call Cosmos'
  const entry: ContentEntry = { id: name, name, systems: ['sf2e'], kind: 'spell',
    source: 'official', level: 9, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(name, 8)).toEqual([])
  expect(spellDamage(name, 9)).toMatchObject([{ dice: 5, sides: 12, type: 'cold', additional: { dice: 5, sides: 12, type: 'fire' } }])
  const roll = spellActionRolls(name, 10, entry)[0]
  expect(roll.damage).toMatchObject({ dice: 7, sides: 12, type: 'cold', additional: { dice: 7, sides: 12, type: 'fire' } })
  expect(renderToStaticMarkup(<SpellActions name={name} rank={10} entry={entry} />))
    .toContain('title="Two Actions; Damage: 7d12 cold + 7d12 fire"')
  const setResult = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
  const button = Children.toArray(DamageRoll({ name, damage: roll.damage, actions: roll.actions }).props.children)
    .find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw Error('Missing damage roll')
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.999999)
  for (let i = 0; i < 7; i++) random.mockReturnValueOnce(0)
  button.props.onClick()
  expect(random).toHaveBeenCalledTimes(14)
  expect(setResult).toHaveBeenCalledWith({ primary: 7, additional: 84 })
  vi.mocked(useState).mockReturnValueOnce([{ primary: 7, additional: 84 }, vi.fn()])
  expect(renderToStaticMarkup(<DamageRoll name={name} damage={roll.damage} actions={roll.actions} />))
    .toContain('7 cold + 84 fire')
})

it.each([[1, 3], [5, 7], [10, 12]])('scales Needle Darts at rank %i to %id4 piercing', (rank, dice) => {
  const entry: ContentEntry = { id: 'needle', name: 'Needle Darts', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Cantrip'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const damage = spellDamage(entry.name, rank)[0]
  expect(damage).toMatchObject({ label: 'Damage', dice, sides: 4, type: 'piercing', additional: { bonus: rank } })
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain(`Damage: ${dice}d4 piercing`)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(damage)).toBe(dice)
  vi.mocked(Math.random).mockReturnValue(0.999999)
  expect(rollSpellDamage(damage)).toBe(dice * 4)
})

it('shows rolled Needle Darts damage and conditional persistent bleed', () => {
  vi.mocked(useState).mockReturnValueOnce([{ primary: 17, additional: 5 }, vi.fn()])
  const markup = renderToStaticMarkup(<DamageRoll name="Needle Darts" damage={spellDamage('Needle Darts', 5)[0]} actions="Two Actions" />)
  expect(markup).toContain('17 piercing; Critical hit persistent: 5 bleed')
  expect(markup).not.toContain('critical:')
})

it.each([[1, 2], [5, 6], [10, 11]])('rolls Telekinetic Projectile at rank %i as %id6', (rank, dice) => {
  const entry: ContentEntry = { id: 'telekinetic-projectile', name: 'Telekinetic Projectile', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Cantrip'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const rolls = spellActionRolls(entry.name, rank, entry)
  expect(rolls).toHaveLength(1)
  expect(rolls[0].damage).toEqual({ label: 'Damage', dice, sides: 6, type: 'B/P/S' })
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain(`title="Two Actions; Damage: ${dice}d6 B/P/S"`)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(rolls[0].damage)).toBe(dice)
  vi.mocked(Math.random).mockReturnValue(0.999999)
  expect(rollSpellDamage(rolls[0].damage)).toBe(dice * 6)
  expect(spellDamage(entry.name, 0)).toEqual([])
})

it('shows only the rolled Telekinetic Projectile damage', () => {
  vi.mocked(useState).mockReturnValueOnce([17, vi.fn()])
  const markup = renderToStaticMarkup(<DamageRoll name="Telekinetic Projectile" damage={spellDamage('Telekinetic Projectile', 5)[0]} actions="Two Actions" />)
  expect(markup).toContain('17 B/P/S</output>')
  expect(markup).not.toContain('critical:')
})

it.each([[1, 1], [2, 1], [3, 2], [5, 3], [10, 5]])('rolls Injury Echo at rank %i with %i dice per damage type', (rank, dice) => {
  const entry: ContentEntry = { id: 'injury-echo', name: 'Injury Echo', systems: ['sf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Cantrip'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const rolls = spellActionRolls(entry.name, rank, entry)
  expect(rolls).toHaveLength(1)
  expect(rolls[0].damage).toEqual({ label: 'Damage', dice, sides: 8, type: 'B/P/S',
    additional: { label: 'Conditional persistent bleed', dice, sides: 4, type: 'bleed' } })
  const markup = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
  expect(markup.match(/<button /g)).toHaveLength(1)
  expect(markup).toContain(`title="Two Actions; Damage: ${dice}d8 B/P/S; Conditional persistent bleed: ${dice}d4 bleed"`)
  expect(spellDamage(entry.name, 0)).toEqual([])
})

it('rolls Injury Echo damage and conditional bleed independently with one click', () => {
  const damage = spellDamage('Injury Echo', 3)[0]
  const save = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, save])
  const tree = DamageRoll({ name: 'Injury Echo', damage, actions: 'Two Actions' })
  const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw Error('Missing Injury Echo roll')
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.999999)
  random.mockReturnValueOnce(0).mockReturnValueOnce(0)
  button.props.onClick()
  expect(random).toHaveBeenCalledTimes(4)
  expect(save).toHaveBeenCalledWith({ primary: 2, additional: 8 })
  vi.mocked(useState).mockReturnValueOnce([{ primary: 2, additional: 8 }, vi.fn()])
  const markup = renderToStaticMarkup(<DamageRoll name="Injury Echo" damage={damage} actions="Two Actions" />)
  expect(markup).toContain('Damage: 2 B/P/S; Conditional persistent bleed: 8 bleed')
})

it.each([[1, 1], [2, 1], [3, 2], [5, 3], [10, 5]])('rolls Haunting Hymn at rank %i as %id8 sonic', (rank, dice) => {
  const entry: ContentEntry = { id: 'haunting-hymn', name: 'Haunting Hymn', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Cantrip'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const rolls = spellActionRolls(entry.name, rank, entry)
  expect(rolls).toHaveLength(1)
  expect(rolls[0].damage).toEqual({ label: 'Damage', dice, sides: 8, type: 'sonic' })
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain(`title="Two Actions; Damage: ${dice}d8 sonic"`)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(rolls[0].damage)).toBe(dice)
  vi.mocked(Math.random).mockReturnValue(0.999999)
  expect(rollSpellDamage(rolls[0].damage)).toBe(dice * 8)
  expect(spellDamage(entry.name, 0)).toEqual([])
})

it('shows only the rolled Haunting Hymn damage', () => {
  vi.mocked(useState).mockReturnValueOnce([17, vi.fn()])
  const markup = renderToStaticMarkup(<DamageRoll name="Haunting Hymn" damage={spellDamage('Haunting Hymn', 5)[0]} actions="Two Actions" />)
  expect(markup).toContain('17 sonic</output>')
  expect(markup).not.toContain('critical:')
})

it.each([[3, 3], [4, 4], [10, 10]])('rolls Bonewall Bulwark at rank %i as %id10 bludgeoning', (rank, dice) => {
  const entry: ContentEntry = { id: 'bonewall-bulwark', name: 'Bonewall Bulwark', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 3, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const rolls = spellActionRolls(entry.name, rank, entry)
  expect(rolls).toHaveLength(1)
  expect(rolls[0].damage).toEqual({ label: 'Wall attack', dice, sides: 10, type: 'bludgeoning' })
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain(`title="Two Actions; Wall attack: ${dice}d10 bludgeoning"`)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(rolls[0].damage)).toBe(dice)
  vi.mocked(Math.random).mockReturnValue(0.999999)
  expect(rollSpellDamage(rolls[0].damage)).toBe(dice * 10)
  expect(spellDamage(entry.name, 2)).toEqual([])
})

it('shows only the rolled Bonewall Bulwark damage', () => {
  vi.mocked(useState).mockReturnValueOnce([17, vi.fn()])
  const markup = renderToStaticMarkup(<DamageRoll name="Bonewall Bulwark" damage={spellDamage('Bonewall Bulwark', 5)[0]} actions="Two Actions" />)
  expect(markup).toContain('17 bludgeoning</output>')
  expect(markup).not.toContain('critical:')
})

it.each([[3, 2, 4], [4, 3, 6], [10, 9, 18]])("rolls Moth's Supper at rank %i as %id4 healing and %id4 Treat Wounds bonus", (rank, healing, wounds) => {
  const entry: ContentEntry = { id: 'moths-supper', name: "Moth's Supper", systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 3, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const rolls = spellActionRolls(entry.name, rank, entry)
  expect(rolls.map(roll => roll.damage)).toEqual([
    { label: '10-minute healing', dice: healing, sides: 4, type: 'HP',
      additional: { label: 'Treat Wounds bonus', dice: wounds, sides: 4, type: 'HP' } },
  ])
  const markup = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
  expect(markup.match(/<button /g)).toHaveLength(1)
  expect(markup).toContain('10-minute healing and Treat Wounds bonus')
  expect(markup).toContain(`title="Two Actions; 10-minute healing: ${healing}d4 HP; Treat Wounds bonus: ${wounds}d4 HP"`)
  expect(spellDamage(entry.name, 2)).toEqual([])
})

it("rolls Moth's Supper healing independently with one click", () => {
  const damage = spellDamage("Moth's Supper", 3)[0]
  const save = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, save])
  const tree = DamageRoll({ name: "Moth's Supper", damage, actions: 'Two Actions' })
  const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw Error('Missing healing roll')
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.999999)
  random.mockReturnValueOnce(0).mockReturnValueOnce(0)
  button.props.onClick()
  expect(random).toHaveBeenCalledTimes(6)
  expect(save).toHaveBeenCalledWith({ primary: 2, additional: 16 })
  vi.mocked(useState).mockReturnValueOnce([{ primary: 2, additional: 16 }, vi.fn()])
  const markup = renderToStaticMarkup(<DamageRoll name="Moth's Supper" damage={damage} actions="Two Actions" />)
  expect(markup).toContain('10-minute healing: 2 HP; Treat Wounds bonus: 16 HP')
})

it.each([[1, 2], [4, 8], [10, 20]])('rolls Grim Tendrils rank %i as %id4 void plus persistent bleed', (rank, dice) => {
  const entry: ContentEntry = { id: 'grim', name: 'Grim Tendrils', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const damage = spellDamage(entry.name, rank)[0]
  expect(damage).toEqual({ label: 'Damage', dice, sides: 4, type: 'void',
    additional: { dice: 0, sides: 0, bonus: rank, type: 'persistent bleed' } })
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain(`Damage: ${dice}d4 void`)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(damage)).toBe(dice)
  vi.mocked(Math.random).mockReturnValue(0.999999)
  expect(rollSpellDamage(damage)).toBe(dice * 4)
})

it('shows Grim Tendrils void and persistent bleed without save outcome calculations', () => {
  vi.mocked(useState).mockReturnValueOnce([7, vi.fn()])
  const html = renderToStaticMarkup(<DamageRoll name="Grim Tendrils" damage={spellDamage('Grim Tendrils', 3)[0]} actions="Two Actions" />)
  expect(html).toContain('7 void')
  expect(html).toContain('3 persistent bleed')
  expect(html).not.toContain('Half')
  expect(html).not.toContain('Double')
  expect(spellDamage('Grim Tendrils', 0)).toEqual([])
})

it('rolls Shadow Army mental and bludgeoning damage separately from one action', () => {
  const entry: ContentEntry = { id: 'shadow-army', name: 'Shadow Army', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 10, traits: [], description: '', data: { actions: 'Three Actions' }, effects: [], updatedAt: 1 }
  const rolls = spellActionRolls(entry.name, 10, entry)
  expect(rolls).toHaveLength(1)
  expect(spellDamage(entry.name, 9)).toEqual([])
  const markup = renderToStaticMarkup(<SpellActions name={entry.name} rank={10} entry={entry} />)
  expect(markup).toContain('title="Three Actions; Damage: 3d10 mental + 3d10 bludgeoning"')
  expect(markup.match(/<button /g)).toHaveLength(1)
  const save = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, save])
  const tree = DamageRoll({ name: entry.name, damage: rolls[0].damage, actions: rolls[0].actions })
  const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw Error('Missing Shadow Army roll')
  vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(0).mockReturnValueOnce(0)
    .mockReturnValueOnce(0.999999).mockReturnValueOnce(0.999999).mockReturnValueOnce(0.999999)
  button.props.onClick()
  expect(save).toHaveBeenCalledWith({ primary: 3, additional: 30 })
  vi.mocked(useState).mockReturnValueOnce([{ primary: 3, additional: 30 }, vi.fn()])
  expect(renderToStaticMarkup(<DamageRoll name={entry.name} damage={rolls[0].damage} actions="Three Actions" />))
    .toContain('3 mental + 30 bludgeoning')
})

it.each([[2, 1], [3, 1], [4, 2], [9, 4], [10, 5]])('rolls Blood Runs Cold at rank %i as %id6 persistent cold', (rank, dice) => {
  const entry: ContentEntry = { id: 'blood', name: 'Blood Runs Cold', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 2, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const damage = spellDamage(entry.name, rank)[0]
  expect(damage).toMatchObject({ dice, sides: 6, type: 'persistent cold' })
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain(`title="Two Actions; Damage: ${dice}d6 persistent cold"`)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(damage)).toBe(dice)
  vi.mocked(Math.random).mockReturnValue(0.999999)
  expect(rollSpellDamage(damage)).toBe(dice * 6)
})

it('does not offer Blood Runs Cold damage below rank 2', () => {
  expect(spellDamage('Blood Runs Cold', 1)).toEqual([])
})

it.each([[4, 2], [5, 2], [6, 3], [10, 5]])('rolls Bloodspray Curse rank %i with %id6 for each applicable damage type', (rank, dice) => {
  const entry: ContentEntry = { id: 'bloodspray', name: 'Bloodspray Curse', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 4, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const roll = spellActionRolls(entry.name, rank, entry)[0]
  expect(roll.damage).toMatchObject({ dice, sides: 6, type: 'piercing or slashing',
    additional: { dice, sides: 6, type: 'persistent bleed (failure only)' } })
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain(`title="Two Actions; Strike bonus: ${dice}d6 piercing or slashing + ${dice}d6 persistent bleed (failure only)"`)
})

it('rolls Bloodspray Curse strike and failure bleed damage separately', () => {
  const damage = spellDamage('Bloodspray Curse', 4)[0]
  const save = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, save])
  const tree = DamageRoll({ name: 'Bloodspray Curse', damage, actions: 'Two Actions' })
  const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw Error('Missing Bloodspray Curse roll')
  vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(0)
    .mockReturnValueOnce(0.999999).mockReturnValueOnce(0.999999)
  button.props.onClick()
  expect(save).toHaveBeenCalledWith({ primary: 2, additional: 12 })
  vi.mocked(useState).mockReturnValueOnce([{ primary: 2, additional: 12 }, vi.fn()])
  expect(renderToStaticMarkup(<DamageRoll name="Bloodspray Curse" damage={damage} actions="Two Actions" />))
    .toContain('2 piercing or slashing + 12 persistent bleed (failure only)')
  expect(spellDamage('Bloodspray Curse', 3)).toEqual([])
})

it.each([[5, 5], [6, 6], [10, 10]])('rolls Blood-Feasting Breath at rank %i as %id6 void', (rank, dice) => {
  const entry: ContentEntry = { id: 'blood-feasting', name: 'Blood-Feasting Breath', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 5, traits: [], description: '', data: { actions: 'Three Actions' }, effects: [], updatedAt: 1 }
  const damage = spellDamage(entry.name, rank)[0]
  expect(damage).toMatchObject({ dice, sides: 6, type: 'void' })
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain(`title="Three Actions; Damage: ${dice}d6 void"`)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(damage)).toBe(dice)
  vi.mocked(Math.random).mockReturnValue(0.999999)
  expect(rollSpellDamage(damage)).toBe(dice * 6)
})

it('shows Blood-Feasting Breath damage without save outcomes', () => {
  vi.mocked(useState).mockReturnValueOnce([17, vi.fn()])
  expect(renderToStaticMarkup(<DamageRoll name="Blood-Feasting Breath" damage={spellDamage('Blood-Feasting Breath', 5)[0]} actions="Three Actions" />))
    .toContain('17 void</output>')
  expect(spellDamage('Blood-Feasting Breath', 4)).toEqual([])
})

it.each([
  ['Vampiric Feast', 2, 0, 'void', 'Two Actions'],
  ['Vampiric Feast', 3, 6, 'void', 'Two Actions'],
  ['Vampiric Feast', 5, 10, 'void', 'Two Actions'],
  ['Vampiric Feast', 10, 20, 'void', 'Two Actions'],
  ['Blood Vendetta', 1, 0, 'bleed', 'Reaction'],
  ['Blood Vendetta', 2, 2, 'bleed', 'Reaction'],
  ['Blood Vendetta', 3, 2, 'bleed', 'Reaction'],
  ['Blood Vendetta', 4, 4, 'bleed', 'Reaction'],
  ['Blood Vendetta', 10, 10, 'bleed', 'Reaction'],
])('rolls %s at rank %i as %id6 %s', (name, rank, dice, type, actions) => {
  const entry: ContentEntry = { id: name, name, systems: ['pf2e'], kind: 'spell',
    source: 'official', level: name === 'Vampiric Feast' ? 3 : 2, traits: [], description: '',
    data: { actions }, effects: [], updatedAt: 0 }
  const damage = spellDamage(name, rank)[0]
  if (!dice) {
    expect(damage).toBeUndefined()
    return
  }
  expect(damage).toMatchObject({ dice, sides: 6, type })
  expect(renderToStaticMarkup(<SpellActions name={name} rank={rank} entry={entry} />))
    .toContain(`${dice}d6 ${type}`)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(damage)).toBe(dice)
  vi.mocked(Math.random).mockReturnValue(0.999999)
  expect(rollSpellDamage(damage)).toBe(dice * 6)
})

it.each([[6, 6], [7, 7], [10, 10]])("rolls Poltergeist's Fury at rank %i as %id4 piercing", (rank, dice) => {
  const entry: ContentEntry = { id: 'poltergeist', name: "Poltergeist's Fury", systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 6, traits: [], description: '', data: { actions: 'Three Actions' }, effects: [], updatedAt: 1 }
  const damage = spellDamage(entry.name, rank)[0]
  expect(damage).toMatchObject({ dice, sides: 4, type: 'piercing' })
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain(`title="Three Actions; Damage: ${dice}d4 piercing"`)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(damage)).toBe(dice)
  vi.mocked(Math.random).mockReturnValue(0.999999)
  expect(rollSpellDamage(damage)).toBe(dice * 4)
})

it("shows Poltergeist's Fury damage without save outcomes", () => {
  vi.mocked(useState).mockReturnValueOnce([17, vi.fn()])
  expect(renderToStaticMarkup(<DamageRoll name="Poltergeist's Fury" damage={spellDamage("Poltergeist's Fury", 6)[0]} actions="Three Actions" />))
    .toContain('17 piercing</output>')
  expect(spellDamage("Poltergeist's Fury", 5)).toEqual([])
})

it.each([[7, 7], [8, 8], [10, 10]])('rolls Devouring Void at rank %i as %id8 void', (rank, dice) => {
  const entry: ContentEntry = { id: 'devouring-void', name: 'Devouring Void', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 7, traits: [], description: '', data: { actions: 'Three Actions' }, effects: [], updatedAt: 1 }
  const damage = spellDamage(entry.name, rank)[0]
  expect(damage).toMatchObject({ dice, sides: 8, type: 'void' })
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain(`title="Three Actions; Damage: ${dice}d8 void"`)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(damage)).toBe(dice)
  vi.mocked(Math.random).mockReturnValue(0.999999)
  expect(rollSpellDamage(damage)).toBe(dice * 8)
})

it('shows Devouring Void damage without save outcomes', () => {
  vi.mocked(useState).mockReturnValueOnce([17, vi.fn()])
  expect(renderToStaticMarkup(<DamageRoll name="Devouring Void" damage={spellDamage('Devouring Void', 7)[0]} actions="Three Actions" />))
    .toContain('17 void</output>')
  expect(spellDamage('Devouring Void', 6)).toEqual([])
})

it.each([8, 9, 10])('rolls Canticle of Everlasting Grief at rank %i as 10d6 mental', rank => {
  const entry: ContentEntry = { id: 'canticle', name: 'Canticle of Everlasting Grief', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 8, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const damage = spellDamage(entry.name, rank)[0]
  expect(damage).toMatchObject({ dice: 10, sides: 6, type: 'mental' })
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain('title="Two Actions; Damage: 10d6 mental"')
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(damage)).toBe(10)
  vi.mocked(Math.random).mockReturnValue(0.999999)
  expect(rollSpellDamage(damage)).toBe(60)
})

it('shows Canticle of Everlasting Grief damage without save outcomes', () => {
  vi.mocked(useState).mockReturnValueOnce([17, vi.fn()])
  expect(renderToStaticMarkup(<DamageRoll name="Canticle of Everlasting Grief" damage={spellDamage('Canticle of Everlasting Grief', 8)[0]} actions="Two Actions" />))
    .toContain('17 mental</output>')
  expect(spellDamage('Canticle of Everlasting Grief', 7)).toEqual([])
})

it.each([9, 10])('rolls Vampiric Revelry at rank %i as 12d6 void without duration helper text', rank => {
  const entry: ContentEntry = { id: 'vampiric', name: 'Vampiric Revelry', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 9, traits: [], description: '', data: { actions: 'Two Actions to 2 rounds' }, effects: [], updatedAt: 1 }
  const damage = spellDamage(entry.name, rank)[0]
  expect(damage).toMatchObject({ dice: 12, sides: 6, type: 'void' })
  const markup = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
  expect(markup).toContain('title="Two Actions; Damage: 12d6 void"')
  expect(markup).not.toContain('to 2 rounds')
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(damage)).toBe(12)
  vi.mocked(Math.random).mockReturnValue(0.999999)
  expect(rollSpellDamage(damage)).toBe(72)
})

it('shows Vampiric Revelry damage without save outcomes', () => {
  vi.mocked(useState).mockReturnValueOnce([17, vi.fn()])
  expect(renderToStaticMarkup(<DamageRoll name="Vampiric Revelry" damage={spellDamage('Vampiric Revelry', 9)[0]} actions="Two Actions" />))
    .toContain('17 void</output>')
  expect(spellDamage('Vampiric Revelry', 8)).toEqual([])
})

it.each([
  ['Vampiric Exsanguination', 6, 12, 6],
  ['Vampiric Exsanguination', 7, 14, 6],
  ['Vampiric Exsanguination', 10, 20, 6],
  ['Stop Heart', 8, 10, 10],
  ['Stop Heart', 9, 11, 10],
  ['Stop Heart', 10, 12, 10],
] as const)('rolls %s at rank %i as %id%i void without save outcomes', (name, rank, dice, sides) => {
  const baseRank = name === 'Stop Heart' ? 8 : 6
  const entry: ContentEntry = { id: name, name, systems: ['pf2e'], kind: 'spell',
    source: 'official', level: baseRank, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(name, baseRank - 1)).toEqual([])
  const damage = spellDamage(name, rank)[0]
  expect(damage).toEqual({ label: 'Damage', dice, sides, type: 'void' })
  expect(spellActionRolls(name, rank, entry)).toEqual([{ damage, actions: 'Two Actions' }])
  expect(renderToStaticMarkup(<SpellActions name={name} rank={rank} entry={entry} />))
    .toContain(`title="Two Actions; Damage: ${dice}d${sides} void"`)
  const setResult = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
  const button = Children.toArray(DamageRoll({ name, damage, actions: 'Two Actions' }).props.children)
    .find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw Error('Missing damage roll')
  vi.spyOn(Math, 'random').mockReturnValue(0.999999)
  button.props.onClick()
  expect(setResult).toHaveBeenCalledWith(dice * sides)
})

it.each([[5, 10, 5], [6, 12, 6], [10, 20, 10]])(
  'rolls Calcium Rain piercing and persistent bleed damage at rank %i', (rank, dice, persistent) => {
    const entry: ContentEntry = { id: 'calcium-rain', name: 'Calcium Rain', systems: ['pf2e'], kind: 'spell',
      source: 'official', level: 5, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
    expect(spellDamage('Calcium Rain', 4)).toEqual([])
    const damage = spellDamage(entry.name, rank)[0]
    expect(damage).toEqual({ label: 'Damage', dice, sides: 4, type: 'piercing',
      additional: { label: 'Persistent bleed', dice: 0, sides: 0, bonus: persistent, type: 'persistent bleed' } })
    expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
      .toContain(`title="Two Actions; Damage: ${dice}d4 piercing; Persistent bleed: ${persistent} persistent bleed"`)
    const setResult = vi.fn()
    vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
    const button = Children.toArray(DamageRoll({ name: entry.name, damage, actions: 'Two Actions' }).props.children)
      .find(child => isValidElement(child) && child.type === 'button')
    if (!isValidElement<{ onClick: () => void }>(button)) throw Error('Missing damage roll')
    vi.spyOn(Math, 'random').mockReturnValue(0)
    button.props.onClick()
    expect(setResult).toHaveBeenCalledWith({ primary: dice, additional: persistent })
  },
)

it('rolls Incarnate Ancient Specter departure damage', () => {
  const entry: ContentEntry = { id: 'incarnate-ancient-specter', name: 'Incarnate Ancient Specter',
    systems: ['pf2e'], kind: 'spell', source: 'official', level: 7, traits: [],
    description: '', data: { actions: 'Three Actions' }, effects: [], updatedAt: 1 }
  expect(spellDamage(entry.name, 6)).toEqual([])
  const damage = spellDamage(entry.name, 7)[0]
  expect(damage).toEqual({ label: 'Departure damage', dice: 4, sides: 6, type: 'persistent bleed' })
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={7} entry={entry} />))
    .toContain('title="Three Actions; Departure damage: 4d6 persistent bleed"')
  const setResult = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
  const button = Children.toArray(DamageRoll({ name: entry.name, damage, actions: 'Three Actions' }).props.children)
    .find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw Error('Missing departure damage roll')
  vi.spyOn(Math, 'random').mockReturnValue(0)
  button.props.onClick()
  expect(setResult).toHaveBeenCalledWith(4)
})

it.each([[6, 12], [7, 14], [10, 20]])('rolls Necrotize at rank %i as %id6 void', (rank, dice) => {
  const entry: ContentEntry = { id: 'necrotize', name: 'Necrotize', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 6, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const damage = spellDamage(entry.name, rank)[0]
  expect(damage).toMatchObject({ dice, sides: 6, type: 'void' })
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain(`title="Two Actions; Damage: ${dice}d6 void"`)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(damage)).toBe(dice)
  vi.mocked(Math.random).mockReturnValue(0.999999)
  expect(rollSpellDamage(damage)).toBe(dice * 6)
})

it('shows Necrotize damage without save outcomes', () => {
  vi.mocked(useState).mockReturnValueOnce([17, vi.fn()])
  expect(renderToStaticMarkup(<DamageRoll name="Necrotize" damage={spellDamage('Necrotize', 6)[0]} actions="Two Actions" />))
    .toContain('17 void</output>')
  expect(spellDamage('Necrotize', 5)).toEqual([])
})

it.each([[6, 11], [7, 13], [10, 19]])('rolls Phantasmal Calamity at rank %i as %id6 mental', (rank, dice) => {
  const entry: ContentEntry = { id: 'phantasmal', name: 'Phantasmal Calamity', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 6, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const damage = spellDamage(entry.name, rank)[0]
  expect(damage).toMatchObject({ dice, sides: 6, type: 'mental' })
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain(`title="Two Actions; Damage: ${dice}d6 mental"`)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(damage)).toBe(dice)
  vi.mocked(Math.random).mockReturnValue(0.999999)
  expect(rollSpellDamage(damage)).toBe(dice * 6)
})

it('shows Phantasmal Calamity damage without save outcomes', () => {
  vi.mocked(useState).mockReturnValueOnce([17, vi.fn()])
  expect(renderToStaticMarkup(<DamageRoll name="Phantasmal Calamity" damage={spellDamage('Phantasmal Calamity', 6)[0]} actions="Two Actions" />))
    .toContain('17 mental</output>')
  expect(spellDamage('Phantasmal Calamity', 5)).toEqual([])
})

it.each([['Arcane', 'force'], ['Divine', 'spirit'], ['Occult', 'mental'], ['Primal', 'fire']])(
  'rolls Dragon Turret as 13d8 %s tradition damage (%s)', (tradition, type) => {
    const damage = { label: 'Damage', dice: 13, sides: 8, type }
    expect(spellDamage('Dragon Turret', 10, undefined, undefined, tradition)).toEqual([damage])
    expect(spellActionRolls('Dragon Turret', 10, undefined, undefined, tradition))
      .toEqual([{ damage, actions: 'Three Actions' }])
    const html = renderToStaticMarkup(<SpellActions name="Dragon Turret" rank={10} tradition={tradition} />)
    expect(html).toContain(`title="Three Actions; Damage: 13d8 ${type};`)
    expect(html).not.toContain('Dragon Turret casting tradition')
    vi.spyOn(Math, 'random').mockReturnValue(0)
    expect(rollSpellDamage(damage)).toBe(13)
    expect(spellDamage('Dragon Turret', 9, undefined, undefined, tradition)).toEqual([])
  })

it('does not guess Dragon Turret damage type when casting tradition is unknown', () => {
  expect(spellDamage('Dragon Turret', 10)).toEqual([])
  const html = renderToStaticMarkup(<SpellActions name="Dragon Turret" rank={10} />)
  expect(html).toContain('aria-label="Dragon Turret casting tradition"')
  expect(html).toMatch(/<button[^>]*disabled=""[^>]*aria-label="Roll Dragon Turret: Damage"/)
})

it.each([3, 5, 10])('rolls Soul Cutter at rank %i for each action count without hit outcomes', rank => {
  expect(spellDamage('Soul Cutter', 2)).toEqual([])
  const rolls = spellActionRolls('Soul Cutter', rank)
  expect(rolls).toEqual(['One Action', 'Two Actions', 'Three Actions'].map((actions, index) => ({
    actions, damage: { label: `${index + 1}-action damage`, dice: index === 0 ? rank : 2 * rank, sides: 6, type: 'spirit' },
  })))
  const html = renderToStaticMarkup(<SpellActions name="Soul Cutter" rank={rank} />)
  expect(html.match(/<button /g)).toHaveLength(3)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  rolls.forEach(({ damage, actions }, index) => {
    const dice = index === 0 ? rank : 2 * rank
    expect(rollSpellDamage(damage)).toBe(dice)
    expect(html).toContain(`title="${actions}; ${index + 1}-action damage: ${dice}d6 spirit"`)
  })
})

it.each([5, 6, 10])('rolls Glacial Heart cold damage at rank %i without save multipliers', rank => {
  const entry: ContentEntry = { id: 'glacial-heart', name: 'Glacial Heart', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 5, traits: ['Focus', 'Hex', 'Witch'], description: '',
    data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const damage = { label: 'Damage', dice: 2 * rank, sides: 6, type: 'cold' }
  expect(spellActionRolls(entry.name, rank, entry)).toEqual([{ actions: 'Two Actions', damage }])
  const html = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
  expect(html).toContain(`title="Two Actions; Damage: ${2 * rank}d6 cold"`)
  expect(spellDamage(entry.name, 4)).toEqual([])
})

it.each([3, 4, 10])('rolls Personal Blizzard success damage with flat heightening at rank %i', rank => {
  const entry: ContentEntry = { id: 'personal-blizzard', name: 'Personal Blizzard', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 3, traits: ['Cold', 'Focus', 'Hex', 'Witch'], description: '',
    data: { actions: 'Single Action' }, effects: [], updatedAt: 1 }
  const damage = { label: 'Damage', dice: 1, sides: 6, bonus: rank - 3, type: 'cold' }
  expect(spellActionRolls(entry.name, rank, entry)).toEqual([{ actions: 'Single Action', damage }])
  const html = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
  expect(html).toContain(`title="Single Action; Damage: 1d6${rank > 3 ? `+${rank - 3}` : ''} cold"`)
  expect(html).not.toContain('persistent')
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(damage)).toBe(1 + rank - 3)
  expect(spellDamage(entry.name, 2)).toEqual([])
})

it('rolls only Tear the Veil success damage without other save outcomes', () => {
  const entry: ContentEntry = { id: 'tear', name: 'Tear the Veil', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 10, traits: [], description: '', data: { actions: 'Three Actions' }, effects: [], updatedAt: 1 }
  const rolls = spellActionRolls(entry.name, 10, entry)
  expect(rolls).toHaveLength(1)
  expect(rolls[0].damage).toEqual({ label: 'Damage', dice: 5, sides: 12, type: 'void' })
  const markup = renderToStaticMarkup(<SpellActions name={entry.name} rank={10} entry={entry} />)
  expect(markup.match(/<button /g)).toHaveLength(1)
  expect(markup).toContain('title="Three Actions; Damage: 5d12 void"')
  const save = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, save])
  const tree = DamageRoll({ name: entry.name, damage: rolls[0].damage, actions: rolls[0].actions })
  const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw Error('Missing Tear the Veil roll')
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  button.props.onClick()
  expect(random).toHaveBeenCalledTimes(5)
  expect(save).toHaveBeenCalledWith(5)
  vi.mocked(useState).mockReturnValueOnce([5, vi.fn()])
  const output = renderToStaticMarkup(<DamageRoll name={entry.name} damage={rolls[0].damage} actions="Three Actions" />)
  expect(output).toContain('5 void</output>')
  expect(output).not.toContain('Failure')
  expect(output).not.toContain('Critical failure')
  expect(spellDamage(entry.name, 9)).toEqual([])
})

it.each([[4, 2], [5, 2], [6, 3], [10, 5]])('rolls Whispers of the Void at rank %i using %id8 for success', (rank, successDice) => {
  const entry: ContentEntry = { id: 'whispers', name: 'Whispers of the Void', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 4, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const rolls = spellActionRolls(entry.name, rank, entry)
  expect(rolls).toHaveLength(1)
  expect(rolls[0].damage).toEqual({ label: 'Damage', dice: successDice, sides: 8, type: 'persistent void' })
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain(`title="Two Actions; Damage: ${successDice}d8 persistent void"`)
  expect(spellDamage(entry.name, 3)).toEqual([])
})

it('rolls only Whispers of the Void success damage', () => {
  const damage = spellDamage('Whispers of the Void', 4)[0]
  const save = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, save])
  const tree = DamageRoll({ name: 'Whispers of the Void', damage, actions: 'Two Actions' })
  const button = Children.toArray(tree.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw Error('Missing Whispers of the Void roll')
  const random = vi.spyOn(Math, 'random').mockReturnValue(0)
  button.props.onClick()
  expect(random).toHaveBeenCalledTimes(2)
  expect(save).toHaveBeenCalledWith(2)
  vi.mocked(useState).mockReturnValueOnce([2, vi.fn()])
  const markup = renderToStaticMarkup(<DamageRoll name="Whispers of the Void" damage={damage} actions="Two Actions" />)
  expect(markup).toContain('2 persistent void</output>')
  expect(markup).not.toContain('Failure or critical failure')
})

it.each([[5, 10], [7, 14], [10, 20]])('rolls Grisly Growths at rank %i as %id6 piercing', (rank, dice) => {
  const entry: ContentEntry = { id: 'grisly', name: 'Grisly Growths', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 5, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const roll = spellActionRolls(entry.name, rank, entry)[0]
  expect(roll).toMatchObject({ actions: 'Two Actions', damage: { dice, sides: 6, type: 'piercing' } })
  expect(renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />))
    .toContain(`title="Two Actions; Damage: ${dice}d6 piercing"`)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(roll.damage)).toBe(dice)
  vi.mocked(Math.random).mockReturnValue(0.999999)
  expect(rollSpellDamage(roll.damage)).toBe(dice * 6)
})

it('does not offer Grisly Growths damage below rank 5', () => {
  expect(spellDamage('Grisly Growths', 4)).toEqual([])
})

it.each([[7, 70], [8, 80], [10, 100]])('shows Execute damage at rank %i as %i void or vitality', (rank, amount) => {
  const entry: ContentEntry = { id: 'execute', name: 'Execute', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 7, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const rolls = spellActionRolls(entry.name, rank, entry)
  expect(rolls.map(roll => [roll.actions, roll.damage.type, rollSpellDamage(roll.damage)]))
    .toEqual([['Two Actions', 'vitality or void', amount]])
  const markup = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
  expect(markup).toContain(`title="Two Actions; Damage: ${amount} vitality or void"`)
  expect(markup.match(/<button /g)).toHaveLength(1)
  expect(markup).not.toContain('0d')
})

it('shows Execute damage and both possible types after rolling', () => {
  vi.mocked(useState).mockReturnValueOnce([70, vi.fn()])
  const markup = renderToStaticMarkup(<DamageRoll name="Execute" damage={spellDamage('Execute', 7)[0]} actions="Two Actions" />)
  expect(markup).toContain('> 70 vitality or void</output>')
})

it.each([[8, 10], [9, 11], [10, 12]])('rolls Desiccate at rank %i as %id10 void', (rank, dice) => {
  expect(spellDamage('Desiccate', rank)).toEqual([{ label: 'Damage', dice, sides: 10, type: 'void' }])
})

it.each([[9, 9], [10, 10]])('shows only Massacre rank %i success damage', (rank, dice) => {
  const entry: ContentEntry = { id: 'massacre', name: 'Massacre', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 9, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const rolls = spellActionRolls(entry.name, rank, entry)
  expect(rolls.map(roll => roll.damage)).toEqual([
    { label: 'Success', dice, sides: 6, type: 'void' },
  ])
  const markup = renderToStaticMarkup(<SpellActions name={entry.name} rank={rank} entry={entry} />)
  expect(markup).toContain(`title="Two Actions; Success: ${dice}d6 void"`)
  expect(markup.match(/<button /g)).toHaveLength(1)
  expect(markup).not.toContain('Failure')
  expect(markup).not.toContain('Backlash')
})

it('does not offer high-rank spell damage below its base rank', () => {
  expect(spellDamage('Execute', 6)).toEqual([])
  expect(spellDamage('Desiccate', 7)).toEqual([])
  expect(spellDamage('Massacre', 8)).toEqual([])
})

it.each([
  ['Slime Spit', 1, 2, 6], ['Slime Spit', 10, 20, 6],
  ['Warning Stripes', 3, 2, 8], ['Warning Stripes', 4, 2, 8], ['Warning Stripes', 5, 3, 8], ['Warning Stripes', 10, 5, 8],
  ["Ranger's Bramble", 3, 2, 4], ["Ranger's Bramble", 10, 9, 4],
  ['Gluttonous Growth', 5, 4, 6], ['Gluttonous Growth', 10, 14, 6],
])('scales %s at rank %i to %id%i', (name, rank, dice, sides) => {
  expect(spellDamage(name, rank)).toMatchObject([{ dice, sides }])
  const markup = renderToStaticMarkup(<SpellDamageRolls name={name} rank={rank} />)
  expect(markup).toContain(`${dice}d${sides}`)
  expect(markup).toContain(`aria-label="Roll ${name.replaceAll("'", '&#x27;')}:`)
})

it("shows Ranger's Bramble damage without a save-outcome label", () => {
  const markup = renderToStaticMarkup(<SpellDamageRolls name="Ranger's Bramble" rank={3} />)
  expect(markup).toContain('2d4 Persistent Bleed')
  expect(markup).not.toMatch(/critical failure/i)
})

it('shows only the Gluttonous Growth damage formula on its roll button', () => {
  const markup = renderToStaticMarkup(<SpellDamageRolls name="Gluttonous Growth" rank={5} />)
  expect(markup).toContain('>4d6 Piercing</button>')
  expect(markup).not.toContain('Sustain')
})

it('rolls Wall of Ice terrain damage separately and heightens every two ranks', () => {
  expect(spellDamage('Wall of Ice', 4)).toEqual([])
  for (const [rank, dice] of [[5, 2], [6, 2], [7, 3], [9, 4], [10, 4]]) {
    const damage = spellDamage('Wall of Ice', rank)[0]
    expect(damage).toMatchObject({ label: 'Terrain damage', dice, sides: 6, type: 'cold' })
    const markup = renderToStaticMarkup(<SpellActions name="Wall of Ice" rank={rank} damageBonus={4} />)
    expect(markup).toContain('aria-label="Three Actions"')
    expect(markup).toContain(`>${dice}d6 Cold</button>`)
  }
  const setResult = vi.fn()
  vi.spyOn(Math, 'random').mockReturnValue(0)
  vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
  const roll = DamageRoll({ name: 'Wall of Ice', damage: spellDamage('Wall of Ice', 7)[0], toggleResult: true })
  const button = Children.toArray(roll.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw new Error('Missing Wall of Ice damage roll')
  button.props.onClick()
  expect(setResult).toHaveBeenCalledWith(3)
})

it('shows Warning Stripes damage without a contact label', () => {
  const markup = renderToStaticMarkup(<SpellDamageRolls name="Warning Stripes" rank={10} />)
  expect(markup).toContain('5d8 Poison')
  expect(markup).not.toMatch(/contact damage/i)
})

it('rolls Warning Stripes damage separately from casting for granted and manually added spells', () => {
  const spell: ContentEntry = { id: 'warning-stripes', name: 'Warning Stripes', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 3, traits: ['Focus', 'Ranger'], description: '',
    data: { actions: 'Single Action', warden_spell_tier: 'Master' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'ranger', systems: ['pf2e'], name: 'Test', level: 9, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Masterful Warden', type: 'Class Feat', level: 8, choice: spell.name }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const cases: [Character, ContentEntry[]][] = [
    [c, [spell]],
    [{ ...c, feats: [], spells: [{ name: spell.name, rank: 3, cantrip: false }] }, [spell]],
    [{ ...c, feats: [], spells: [{ name: spell.name, rank: 3, cantrip: false }] }, []],
  ]
  for (const [character, entries] of cases) {
    const markup = renderToStaticMarkup(<SpellsSection c={character} entries={entries} save={() => {}} />)
    expect(markup).toContain('aria-label="Single Action"')
    expect(markup).toContain('aria-label="Roll Warning Stripes: Damage"')
    expect(markup).toContain('>3d8 Poison</button>')
    expect(markup.match(/aria-label="Roll Warning Stripes: Damage"/g)).toHaveLength(1)
  }
  const setResult = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
  const roll = DamageRoll({ name: spell.name, damage: spellDamage(spell.name, 5)[0], toggleResult: true })
  const button = Children.toArray(roll.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw new Error('Missing Warning Stripes damage roll')
  vi.spyOn(Math, 'random').mockReturnValue(0)
  button.props.onClick()
  expect(setResult).toHaveBeenCalledWith(3)
})

it('uses one Soothing Mist roll for healing or damage at heightened ranks', () => {
  expect(spellDamage('Soothing Mist', 1)).toEqual([])
  for (const rank of [2, 5, 10]) {
    expect(spellDamage('Soothing Mist', rank)).toEqual([
      { label: 'Healing or damage', dice: rank, sides: 8, type: '', hideLabel: true },
    ])
    const spell: ContentEntry = { id: 'mist', name: 'Soothing Mist', systems: ['pf2e'], kind: 'spell',
      source: 'official', level: 2, traits: ['Focus', 'Ranger'], description: '',
      data: { actions: 'Two Actions', warden_spell_tier: 'Advanced' }, effects: [], updatedAt: 0 }
    const c: Character = { id: 'ranger', systems: ['pf2e'], name: 'Test', level: Math.max(4, 2 * rank - 1), className: 'Ranger',
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      feats: [{ name: 'Advanced Warden', type: 'Class Feat', level: 4, choice: spell.name }],
      equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
    const markup = renderToStaticMarkup(<SpellsSection c={c} entries={[spell]} save={() => {}} />)
    expect(markup.match(/aria-label="Roll Soothing Mist:/g)).toHaveLength(1)
    expect(markup).toContain('aria-label="Roll Soothing Mist: Healing or damage"')
    expect(markup).toContain(`>${rank}d8</button>`)
    expect(markup).not.toContain('Persistent damage:')
  }
  vi.spyOn(Math, 'random').mockReturnValue(0)
  expect(rollSpellDamage(spellDamage('Soothing Mist', 10)[0])).toBe(10)
  expect(renderToStaticMarkup(<SpellActions name="Soothing Mist" rank={10} damageBonus={4} />))
    .toContain('>10d8</button>')
})

it.each([
  ["Ranger's Bramble", ['Damage']],
  ['Gluttonous Growth', ['Damage']],
  ['Pulverizing Wake', ['Damage']],
] as const)('shows independent %s damage rolls beside its casting action', (name, labels) => {
  const entry: ContentEntry = { id: name, name, systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 3, traits: ['Focus', 'Ranger'], description: '',
    data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'ranger', systems: ['pf2e'], name: 'Test', level: 19, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], spells: [{ name, rank: 3, cantrip: false }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<SpellsSection c={c} entries={[entry]} save={() => {}} />)
  expect(markup).toContain('aria-label="Two Actions"')
  for (const label of labels)
    expect(markup.match(new RegExp(`aria-label="Roll ${name.replace("'", '&#x27;')}: ${label}"`, 'g'))).toHaveLength(1)
})

it('shows compact Bramble Bush formulas without changing terrain damage or accessible labels', () => {
  const entry: ContentEntry = { id: 'bramble-bush', name: 'Bramble Bush', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: ['Cantrip'], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<SpellActions name="Bramble Bush" rank={9} entry={entry} />)
  expect(markup).toContain('<small>5d4 Piercing; 1d4+4 Piercing</small>')
  const rollers = renderToStaticMarkup(<SpellDamageRolls name="Bramble Bush" rank={9} />)
  expect(rollers).toContain('>5d4 Piercing</button>')
  expect(rollers).toContain('>1d4+4 Piercing</button>')
  expect(rollers).toContain('aria-label="Roll Bramble Bush: Initial damage"')
  expect(rollers).toContain('aria-label="Roll Bramble Bush: Hazardous terrain"')
  const boosted = renderToStaticMarkup(<SpellActions name="Bramble Bush" rank={9} entry={entry} damageBonus={4} />)
  expect(boosted).toContain('5d4+4 Piercing')
  expect(boosted).toContain('1d4+4 Piercing')
  expect(boosted).not.toContain('1d4+8 Piercing')
  const damages = spellDamage('Bramble Bush', 9)
  vi.mocked(useState).mockReturnValueOnce([{ damages, results: [10, 7] }, vi.fn()])
  const result = renderToStaticMarkup(<MultipleDamageRoll name="Bramble Bush" damages={damages}
    actions="Two Actions" resultOnButton omitDamageLabel />).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
  expect(result).toBe('10 Piercing; 7 Piercing')
})

it('rolls Pulverizing Wake strike and heightened cone damage together', () => {
  for (const rank of [5, 6, 10]) {
    expect(spellDamage('Pulverizing Wake', rank)).toEqual([
      { label: 'Strike bonus', dice: 3, sides: 8, type: 'sonic', hideLabel: true },
      { label: 'Cone', dice: 6 + rank - 5, sides: 8, type: 'sonic', hideLabel: true },
    ])
    const markup = renderToStaticMarkup(<SpellDamageRolls name="Pulverizing Wake" rank={rank} />)
    expect(markup.match(/<button /g)).toHaveLength(1)
    expect(markup).toContain('aria-label="Roll Pulverizing Wake: Damage"')
    expect(markup.replace(/<[^>]*>/g, '')).toBe(`3d8 Sonic; ${6 + rank - 5}d8 Sonic`)
  }
  const damages = spellDamage('Pulverizing Wake', 10)
  const setResult = vi.fn()
  vi.spyOn(Math, 'random').mockReturnValue(0)
  vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
  const roll = MultipleDamageRoll({ name: 'Pulverizing Wake', damages, showFormula: true, resultOnButton: true, omitDamageLabel: true })
  const button = Children.toArray(roll.props.children).find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw new Error('Missing Pulverizing Wake damage roll')
  button.props.onClick()
  expect(setResult).toHaveBeenCalledWith({ damages, results: [3, 11] })
})

it('rolls every damage die, includes endpoints, and returns only the total', () => {
  vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(0.999999)
  const damage = spellDamage('Slime Spit', 1)[0]
  expect(rollSpellDamage(damage)).toBe(7)
})

it.each([['Heal Companion', 10], ['Heal Animal', 8]] as const)('scales both %s action versions and includes the two-action flat healing', (name, sides) => {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  for (const rank of [1, 5, 10]) {
    const healing = spellDamage(name, rank)
    expect(healing).toEqual([
      { label: '1-action healing', dice: rank, sides, type: 'HP' },
      { label: '2-action healing', dice: rank, sides, bonus: 8 * rank, type: 'HP' },
    ])
    expect(rollSpellDamage(healing[0])).toBe(rank)
    expect(rollSpellDamage(healing[1])).toBe(9 * rank)
    const markup = renderToStaticMarkup(<SpellDamageRolls name={name} rank={rank} />)
    expect(markup).toContain(`1-action healing: ${rank}d${sides} HP`)
    expect(markup).toContain(`2-action healing: ${rank}d${sides}+${8 * rank} HP`)
  }
})

it('rolls Soothe healing from its two-action button', () => {
  const entry: ContentEntry = { id: 'soothe', name: 'Soothe', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: [], description: '', data: { actions: 'Two Actions', tradition: 'Occult' },
    effects: [], updatedAt: 1 }
  const damage = { label: 'Healing', dice: 3, sides: 10, bonus: 4, type: 'HP' }
  expect(spellDamage('Soothe', 3, 4)).toEqual([damage])
  expect(spellActionRolls('Soothe', 3, entry, 4)).toEqual([{ damage, actions: 'Two Actions' }])
  const markup = renderToStaticMarkup(<SpellActions name="Soothe" rank={3} entry={entry} spellcastingModifier={4} />)
  expect(markup).toContain('aria-label="Roll Soothe: Healing"')
  expect(markup).toContain('title="Two Actions; Healing: 3d10+4 HP"')

  const setResult = vi.fn()
  vi.mocked(useState).mockReturnValueOnce([undefined, setResult])
  const button = Children.toArray(DamageRoll({ name: 'Soothe', damage, actions: 'Two Actions', toggleResult: true }).props.children)
    .find(child => isValidElement(child) && child.type === 'button')
  if (!isValidElement<{ onClick: () => void }>(button)) throw Error('Missing Soothe healing roll')
  vi.spyOn(Math, 'random').mockReturnValue(0)
  button.props.onClick()
  expect(Math.random).toHaveBeenCalledTimes(3)
  expect(setResult).toHaveBeenCalledWith(7)
})

it('renders rank-scaled rollers beside owned spells and omits unavailable spell damage', () => {
  const c: Character = {
    id: 'c', systems: ['pf2e'], name: 'Test', level: 19, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spells: ['Heal Animal', 'Slime Spit', 'Warning Stripes', "Ranger's Bramble", 'Gluttonous Growth', 'Pulverizing Wake']
      .map((name) => ({ name, rank: 1, cantrip: false })),
  }
  const markup = renderToStaticMarkup(<SpellsSection c={c} entries={[]} save={() => {}} />)
  expect(markup).toContain('Damage: 20d6 poison')
  expect(markup).toContain('title="Damage: 5d8 poison">5d8 Poison</button>')
  expect(markup).toContain('title="Damage: 9d4 persistent bleed">9d4 Persistent Bleed</button>')
  expect(markup).not.toContain('Contact damage:')
  expect(markup).not.toContain('Critical failure:')
  expect(markup).toContain('title="Damage: 14d6 piercing">14d6 Piercing</button>')
  expect(markup).toContain('Cone: 11d8 sonic')
  expect(markup).toContain('aria-label="Roll Heal Animal: 1-action healing"')
  expect(markup).toContain('title="Two Actions; 2-action healing: 10d8+80 HP"')
  expect(renderToStaticMarkup(<SpellsSection c={{ ...c, spells: [] }} entries={[]} save={() => {}} />)).not.toContain('aria-label="Roll ')
  for (const name of ["Ranger's Bramble", 'Gluttonous Growth', 'Pulverizing Wake'])
    expect(spellDamage(name, 2)).toEqual([])
})

it('opens Bless status toggle from its two-action icon', () => {
  const bless: ContentEntry = { id: 'bless', name: 'Bless', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: [], description: '', data: { actions: 'Two Actions', tradition: 'Divine' },
    effects: [], updatedAt: 1 }
  const c: Character = { id: 'bless', systems: ['pf2e'], name: 'Test', level: 3, className: 'Cleric',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 18, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spells: [{ name: 'Bless', rank: 1, cantrip: false }],
  }
  const markup = renderToStaticMarkup(<SpellsSection c={c} entries={[bless]} save={() => {}} />)
  expect(markup).toContain('aria-label="Bless options" aria-haspopup="dialog"')
  expect(markup).toContain('<dialog')
  expect(markup).toContain('aria-label="Bless active"')
  expect(markup).not.toContain('aria-label="Activate Bless"')
})

it('scales Entropy Strike void and tech persistent acid damage by rank', () => {
  expect(spellDamage('Entropy Strike', 2)).toEqual([])
  expect(spellDamage('Entropy Strike', 3)[0]).toMatchObject({ dice: 5, sides: 8, type: 'void', additional: { dice: 2, sides: 6, type: 'persistent acid' } })
  expect(spellDamage('Entropy Strike', 5)[0]).toMatchObject({ dice: 7, additional: { dice: 4 } })
  expect(spellDamage('Entropy Strike', 10)[0]).toMatchObject({ dice: 12, additional: { dice: 9 } })
})

it('scales Supercharge Weapon extra damage every two ranks', () => {
  expect(spellDamage('Supercharge Weapon', 1)[0]).toMatchObject({ dice: 1, sides: 6 })
  expect(spellDamage('Supercharge Weapon', 4)[0]).toMatchObject({ dice: 2 })
  expect(spellDamage('Supercharge Weapon', 10)[0]).toMatchObject({ dice: 5 })
})

it('rolls Supercharge Prism damage and temporary HP at its cast rank', () => {
  expect(spellDamage('Supercharge Prism', 4)).toEqual([])
  expect(spellDamage('Supercharge Prism', 5)).toMatchObject([
    { label: 'Damage', dice: 6, sides: 6, type: 'force' },
    { label: 'Temporary HP', dice: 6, sides: 6, type: 'temporary HP' },
  ])
  expect(spellActionRolls('Supercharge Prism', 9).map(roll => [roll.actions, roll.damage.dice])).toEqual([
    ['Two Actions', 10], ['Two Actions', 10],
  ])
  const markup = renderToStaticMarkup(<SpellActions name="Supercharge Prism" rank={9} />)
  expect(markup).toContain('aria-label="Roll Supercharge Prism: Damage"')
  expect(markup).toContain('Two Actions; Damage: 10d6 force')
  expect(markup).toContain('Temporary HP: 10d6 temporary HP')
})

it('scales Rocket Dash fire and critical failure persistent damage', () => {
  expect(spellDamage('Rocket Dash', 5)).toEqual([])
  expect(spellDamage('Rocket Dash', 6)[0]).toMatchObject({ dice: 6, sides: 12, additional: { dice: 2, sides: 6 } })
  expect(spellDamage('Rocket Dash', 10)[0]).toMatchObject({ dice: 10, additional: { dice: 4 } })
})

it("rolls Scrounger's Glee healing and heightens it every two ranks", () => {
  expect(spellDamage("Scrounger's Glee", 1)).toEqual([{ label: 'Healing', dice: 1, sides: 4, type: 'HP' }])
  expect(spellDamage("Scrounger's Glee", 5)[0].dice).toBe(3)
})

it('rolls Junkify and Scrap Spray damage with heightening', () => {
  expect(spellDamage('Junkify', 1)).toMatchObject([{ dice: 1, sides: 8, type: 'acid' }])
  expect(spellDamage('Junkify', 5)).toMatchObject([{ dice: 3, sides: 8 }])
  expect(spellDamage('Scrap Spray', 3)).toMatchObject([{ dice: 4, sides: 6 }])
  const entry: ContentEntry = { id: 'scrap-spray', name: 'Scrap Spray', systems: ['sf2e'], kind: 'spell',
    source: 'official', level: 1, traits: [], description: '', data: { actions: 'Two Actions' }, effects: [], updatedAt: 1 }
  const html = renderToStaticMarkup(<SpellActions name={entry.name} rank={1} entry={entry} />)
  expect(html).toContain('<small>1d6 Bludgeoning/Slashing/Piercing</small>')
  vi.mocked(useState).mockReturnValueOnce([4, vi.fn()])
  expect(renderToStaticMarkup(<DamageRoll name={entry.name} damage={spellDamage(entry.name, 1)[0]}
    resultOnButton omitDamageLabel />)).toContain('4 Bludgeoning/Slashing/Piercing')
})

it('rolls apparition vessel spell damage with heightening', () => {
  expect(spellDamage("Earth's Bile", 3).map(damage => damage.dice)).toEqual([2, 2, 0])
  expect(spellDamage('Garden of Healing', 3)).toMatchObject([{ dice: 3, sides: 4, type: 'HP' }])
  expect(spellDamage('Discomfiting Whisper', 5)).toMatchObject([{ dice: 3, sides: 6, type: 'void' }])
  expect(spellDamage('Crown of Prophets', 2)).toMatchObject([{ dice: 3, sides: 4, type: 'poison' }])
})

it("rolls Wronged Monk's Wrath force and electricity by action count with heightening", () => {
  expect(spellDamage("Wronged Monk's Wrath", 5).map(damage => `${damage.dice}d${damage.sides}`))
    .toEqual(['2d6', '2d12', '3d6', '3d12', '4d6', '4d12'])
  expect(spellDamage("Wronged Monk's Wrath", 7).map(damage => damage.dice)).toEqual([3, 3, 5, 5, 6, 6])
  expect(spellActionRolls("Wronged Monk's Wrath", 5).map(roll => roll.actions))
    .toEqual(['One Action', 'One Action', 'Two Actions', 'Two Actions', 'Three Actions', 'Three Actions'])
})

it('rolls Ki Cutting Sight, Shadow\'s Web and Qi Form corona', () => {
  expect(spellDamage('Ki Cutting Sight', 4)[0]).toMatchObject({ dice: 5, sides: 10 })
  expect(spellDamage("Shadow's Web", 8)[0]).toMatchObject({ dice: 16, sides: 4, type: 'void' })
  expect(spellDamage('Qi Form', 9)[0]).toMatchObject({ dice: 2, sides: 6 })
})

it('rolls Qi Blast damage by action count with heightening', () => {
  expect(spellDamage('Qi Blast', 3).map(damage => damage.dice)).toEqual([2, 3, 4])
  expect(spellDamage('Qi Blast', 5).map(damage => damage.dice)).toEqual([4, 7, 8])
})

it('shows Echo Strike as one roller with target and splash sonic damage', () => {
  expect(renderToStaticMarkup(<SpellDamageRolls name="Echo Strike" rank={10} />)).toContain('12d6 Sonic')
})

it('rolls Divine Immolation and Sunburst damage heightened by rank', () => {
  expect(spellDamage('Divine Immolation', 6)).toEqual([expect.objectContaining({ dice: 7, sides: 6, type: 'fire',
    additional: expect.objectContaining({ dice: 3, sides: 6, type: 'persistent fire' }) })])
  expect(spellDamage('Sunburst', 8)).toEqual([expect.objectContaining({ dice: 9, sides: 10, type: 'fire',
    additional: expect.objectContaining({ dice: 9, sides: 10, type: 'vitality' }) })])
})

it('rolls Feral Shades slashing and void damage', () => {
  expect(spellDamage('Feral Shades', 3)).toEqual([expect.objectContaining({ dice: 3, sides: 4, type: 'slashing',
    components: [expect.objectContaining({ dice: 3, sides: 4, type: 'void' })] })])
})

it('rolls Overload Systems electricity damage heightened by rank', () => {
  expect(spellDamage('Overload Systems', 6)).toEqual([expect.objectContaining({ dice: 8, sides: 8, type: 'electricity' })])
})
