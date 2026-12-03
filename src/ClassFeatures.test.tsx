import { FeatSlots } from './FeatSlots'
import { Children, isValidElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, onTestFinished } from 'vitest'
import { ClassFeatures } from './ClassFeatures'
import type { Character, ContentEntry } from './types'
import { effectiveWeapon, selectedGiantWeaponId, syncClassArchetypeDedication, warriorLegendWeakness } from './builder'
import { RageToggle } from './SkillsSection'
import { EntryDescription } from './EntryDescription'
import { getSettings, updateSettings } from './settings'

function findControl(node: ReactNode, label: string): { value?: string; onChange?: (event: { target: { value: string } }) => void } | undefined {
  for (const child of Children.toArray(node)) {
    if (!isValidElement<{ 'aria-label'?: string; value?: string; onChange?: (event: { target: { value: string } }) => void; children?: ReactNode }>(child)) continue
    if (child.props['aria-label'] === label) return child.props
    const nested = findControl(child.props.children, label)
    if (nested) return nested
  }
}

it('selects Bird Bite for Animalistic Brutality using its existing attack ID', () => {
  let c: Character = { id: 'bird', systems: ['pf2e'], name: 'Test', level: 8, className: 'Barbarian',
    subclass: 'Animal', barbarianAnimal: 'Bird', raging: true,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Animalistic Brutality', type: 'Class Feat', level: 8 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const tree = () => ClassFeatures({ c, entries: [], save: patch => { c = { ...c, ...patch } } })
  expect(renderToStaticMarkup(tree())).toContain('>Teeth - Parry</option>')
  findControl(tree(), 'Animalistic Brutality')?.onChange?.({ target: { value: 'bestial:Bird:Beak|Parry' } })
  expect(c.animalisticBrutality).toEqual({ attack: 'bestial:Bird:Beak', trait: 'Parry' })
})

it('preserves cursed weakness when the dedication is granted', () => {
  let c: Character = { id: 'warrior', systems: ['pf2e'], name: 'Test', level: 1, className: 'Fighter',
    subclass: 'Warrior of Legend', abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const tree = () => ClassFeatures({ c, entries: [], save: patch => { c = { ...c, ...patch } } })
  expect(warriorLegendWeakness(c, [])).toBeUndefined()
  expect(findControl(tree(), 'Cursed Weakness')).toBeUndefined()
  c = { ...c, warriorLegendDamageType: 'Slashing' }
  expect(warriorLegendWeakness(c, [])).toEqual({ damage: 'slashing', value: 1 })
  c = { ...c, level: 2 }
  c = { ...c, ...syncClassArchetypeDedication(c, []) }
  expect(c.feats).toContainEqual(expect.objectContaining({ name: 'Warrior of Legend Dedication', choice: 'Slashing' }))
  expect(findControl(tree(), 'Cursed Weakness')).toBeUndefined()
  expect(warriorLegendWeakness(c, [])).toEqual({ damage: 'slashing', value: 1 })
  c = { ...c, feats: c.feats.map(feat => ({ ...feat, choice: 'Piercing' })) }
  expect(warriorLegendWeakness(c, [])?.damage).toBe('piercing')
  c = { ...c, ...syncClassArchetypeDedication(c, []) }
  expect(c.warriorLegendDamageType).toBe('Piercing')
  expect(warriorLegendWeakness({ ...c, level: 1 }, [])?.damage).toBe('piercing')
  const changedClass = { ...c, subclass: undefined }
  const returned = { ...changedClass, ...syncClassArchetypeDedication(changedClass, []), subclass: 'Warrior of Legend', level: 1 }
  expect(warriorLegendWeakness(returned, [])?.damage).toBe('piercing')
  expect(warriorLegendWeakness({ ...c, subclass: undefined }, [])).toBeUndefined()
})

it('does not show the Precision Edge damage and reset controls', () => {
  const c: Character = {
    id: 'c', systems: ['pf2e'], name: 'Test', level: 19, className: 'Ranger', subclass: 'Precision',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const markup = renderToStaticMarkup(<ClassFeatures c={c} entries={[]} save={() => {}} />)
  expect(markup).not.toContain('Precision damage')
  expect(markup).not.toContain('Reset for new round')
})

it('lists class features beside class feats with description buttons and no remove control', () => {
  const c: Character = {
    id: 'c', systems: ['pf2e'], name: 'Alex', level: 10, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const feature = (name: string, level: number): ContentEntry => ({
    id: name, systems: ['pf2e'], kind: 'classFeature', source: 'official', name, level, traits: [],
    description: 'Feature text.', data: { class: 'Ranger' }, effects: [], updatedAt: 0,
  })
  const features = [feature('First Feature', 1), feature('Later Feature', 10)]
  const markup = renderToStaticMarkup(
    <FeatSlots c={c} entries={features} save={() => {}} categories={['class']} features={features} />,
  )
  expect(markup).toContain('>First Feature<')
  expect(markup).toContain('>Later Feature<')
  expect(markup).not.toContain('aria-label="Remove First Feature')
  expect(markup.indexOf('First Feature')).toBeLessThan(markup.indexOf('Later Feature'))
})

it('saves an explicit Champion confirmation of legacy Tenets of Good', () => {
  let c: Character = {
    id: 'c', systems: ['pf2e'], name: 'Test', level: 2, className: 'Champion',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const tree = () => ClassFeatures({ c, entries: [], save: patch => { c = { ...c, ...patch } } })
  const findInput = (node: ReactNode): Record<string, unknown> | undefined => {
    let found: Record<string, unknown> | undefined
    Children.forEach(node, child => {
      if (found || !isValidElement<Record<string, unknown>>(child)) return
      found = child.type === 'input' && child.props['aria-label'] === 'Confirm legacy Tenets of Good'
        ? child.props : findInput(child.props.children as ReactNode)
    })
    return found
  }
  expect(findInput(tree())?.checked).toBe(false)
  const onChange = findInput(tree())?.onChange as (event: { target: { checked: boolean } }) => void
  onChange({ target: { checked: true } })
  expect(c.legacyTenetsOfGood).toBe(true)
  expect(findInput(tree())?.checked).toBe(true)
  expect(renderToStaticMarkup(tree())).not.toContain('Known causes map to matching tenets automatically')
  expect(findInput(ClassFeatures({ c: { ...c, className: 'Fighter' }, entries: [], save: () => {} }))).toBeUndefined()
})

it('selects one equipped Giant weapon by id and retains it when stowed or changing class', () => {
  const previous = getSettings().giantRageAllWeapons
  onTestFinished(() => updateSettings({ giantRageAllWeapons: previous }))
  const sword: ContentEntry = { id: 'sword', name: 'Bastard Sword', kind: 'weapon', systems: ['pf2e'], source: 'official',
    level: 0, traits: ['Two-Hand d12'], description: '', data: { weapon_category: 'Martial', hands: 1, damage: '1d8 S' }, effects: [], updatedAt: 1 }
  const weapon = { id: 'first', name: sword.name, potency: 0, striking: 0, runes: [], material: 'Cold Iron' }
  let c: Character = { id: 'c', systems: ['pf2e'], name: 'Amiri', className: 'Barbarian', subclass: 'Giant Instinct', level: 10,
    abilities: { str: 18, dex: 14, con: 18, int: 10, wis: 10, cha: 10 }, feats: [], equipment: [], lores: [], languages: [], entryIds: [],
    weapons: [weapon, { ...weapon, id: 'second', stowed: true }], extraSlots: [], updatedAt: 0 }
  const tree = () => {
    const rage = RageToggle({ c, entries: [sword], save: patch => { c = { ...c, ...patch } } })
    if (!rage) return null
    const description = Children.toArray(rage.props.children).find(child => isValidElement(child) && child.type === EntryDescription)
    return isValidElement<{ dialogContent?: ReactNode }>(description) ? description.props.dialogContent : null
  }
  const before = JSON.stringify(c.weapons)
  updateSettings({ giantRageAllWeapons: true })
  expect(findControl(tree(), 'Giant Instinct weapon')).toBeUndefined()
  expect(findControl(tree(), 'Giant Raging Resistance')).toBeDefined()
  updateSettings({ giantRageAllWeapons: false })
  expect(findControl(ClassFeatures({ c, entries: [sword], save: () => {} }), 'Giant Instinct weapon')).toBeUndefined()
  expect(findControl(ClassFeatures({ c, entries: [sword], save: () => {} }), 'Giant Raging Resistance')).toBeUndefined()
  const markup = renderToStaticMarkup(tree())
  expect(markup).toContain('value="first"')
  expect(markup).not.toContain('value="second"')
  expect(findControl(tree(), 'Giant Instinct weapon')?.value).toBe('first')
  expect(effectiveWeapon(c, [sword], weapon)).toMatchObject({ size: 'Large', material: 'Orichalcum' })
  findControl(tree(), 'Giant Instinct weapon')!.onChange!({ target: { value: 'second' } })
  expect(c.giantWeaponId).toBeUndefined()
  findControl(tree(), 'Giant Instinct weapon')!.onChange!({ target: { value: 'first' } })
  expect(c.giantWeaponId).toBe('first')
  expect(effectiveWeapon(c, [sword], weapon)).toMatchObject({ size: 'Large', material: 'Orichalcum', potency: 2, striking: 1 })
  expect(JSON.stringify(c.weapons)).toBe(before)
  findControl(tree(), 'Giant Raging Resistance')!.onChange!({ target: { value: 'Fire' } })
  expect(c.giantRagingResistance).toBe('Fire')
  c = { ...c, weapons: c.weapons!.map(item => ({ ...item, stowed: true })) }
  expect(findControl(tree(), 'Giant Instinct weapon')?.value).toBe('first')
  expect(renderToStaticMarkup(tree())).toContain('not equipped or unavailable')
  c = { ...c, className: 'Fighter' }
  expect(findControl(tree(), 'Giant Instinct weapon')).toBeUndefined()
  expect(effectiveWeapon(c, [sword], weapon)).toEqual({ ...weapon, material: 'Cold Iron (Standard-Grade)', potency: 2, striking: 1 })
  expect(c.giantWeaponId).toBe('first')
  c = { ...c, className: 'Barbarian', level: 8 }
  expect(findControl(tree(), 'Giant Raging Resistance')).toBeUndefined()
  expect(c.giantRagingResistance).toBe('Fire')
})

it('defaults Giant weapon only when exactly one eligible weapon is equipped', () => {
  const sword: ContentEntry = { id: 'sword', name: 'Sword', kind: 'weapon', systems: ['pf2e'], source: 'official',
    level: 0, traits: [], description: '', data: { weapon_category: 'Martial', hands: 1 }, effects: [], updatedAt: 1 }
  const freeHand = { ...sword, id: 'gauntlet', name: 'Gauntlet', traits: ['Free-Hand'] }
  const weapon = { id: 'first', name: sword.name, potency: 0, striking: 0, runes: [] }
  const c: Character = { id: 'c', systems: ['pf2e'], name: 'Test', className: 'Barbarian', subclass: 'Giant', level: 1,
    abilities: { str: 18, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], equipment: [], lores: [], languages: [],
    entryIds: [], extraSlots: [], updatedAt: 0, weapons: [weapon, { ...weapon, id: 'free', name: freeHand.name },
      { ...weapon, id: 'stowed', stowed: true }] }
  const entries = [sword, freeHand]
  expect(selectedGiantWeaponId(c, entries)).toBe('first')
  expect(selectedGiantWeaponId({ ...c, weapons: c.weapons!.map(item => ({ ...item, stowed: true })) }, entries)).toBeUndefined()
  expect(selectedGiantWeaponId({ ...c, weapons: [...c.weapons!, { ...weapon, id: 'second' }] }, entries)).toBeUndefined()
  expect(selectedGiantWeaponId({ ...c, giantWeaponId: 'stowed' }, entries)).toBe('stowed')
})

it('moves Verdant choice to Class Features without losing saved enhancements or hidden weapons', () => {
  const spear: ContentEntry = { id: 'spear', name: 'Spear', kind: 'weapon', systems: ['pf2e'], source: 'official',
    level: 0, traits: [], description: '', data: { hands: 1, damage: '1d6 P' }, effects: [], updatedAt: 1 }
  const first = { id: 'first', name: spear.name, potency: 3, striking: 2, runes: ['Flaming'], verdantWeapon: true }
  const second = { ...first, id: 'second', verdantWeapon: false }
  const hidden = { ...second, id: 'missing', name: 'Unavailable weapon', stowed: true }
  let c: Character = { id: 'c', systems: ['pf2e'], name: 'Test', level: 10, className: 'Druid',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Verdant Weapon', type: 'Class Feat', level: 1 }], weapons: [first, second, hidden],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const tree = () => ClassFeatures({ c, entries: [spear], save: patch => { c = { ...c, ...patch } } })
  expect(findControl(tree(), 'Verdant Weapon')?.value).toBe('first')
  findControl(tree(), 'Verdant Weapon')!.onChange!({ target: { value: 'second' } })
  expect(c.weapons).toEqual([{ ...first, verdantWeapon: false }, { ...second, verdantWeapon: true }, hidden])
  expect(effectiveWeapon(c, [spear], c.weapons![1])).toMatchObject({ material: 'Peachwood (Standard-Grade)', potency: 3, striking: 2, runes: ['Flaming'] })
  c = { ...c, weapons: c.weapons!.map(item => ({ ...item, stowed: true })) }
  expect(findControl(tree(), 'Verdant Weapon')?.value).toBe('second')
})

it('selects one equipped weapon innovation without losing weapon modifications', () => {
  const spear: ContentEntry = { id: 'spear', name: 'Spear', kind: 'weapon', systems: ['pf2e'], source: 'official',
    level: 0, traits: [], description: '', data: { weapon_category: 'Simple', hands: 1, damage: '1d6 P' }, effects: [], updatedAt: 1 }
  const first = { id: 'first', name: spear.name, potency: 1, striking: 1, runes: ['Flaming'], inventorInnovation: true,
    inventorModifications: { initial: 'Entangling Form' } }
  const second = { id: 'second', name: spear.name, potency: 0, striking: 0, runes: [] }
  const stowed = { ...second, id: 'stowed', stowed: true }
  let c: Character = { id: 'c', systems: ['pf2e'], name: 'Test', level: 10, className: 'Inventor', subclass: 'Weapon',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], weapons: [first, second, stowed], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const tree = () => ClassFeatures({ c, entries: [spear], save: patch => { c = { ...c, ...patch } } })
  expect(findControl(tree(), 'Weapon Innovation')?.value).toBe('first')
  findControl(tree(), 'Weapon Innovation')!.onChange!({ target: { value: 'stowed' } })
  expect(c.weapons).toEqual([first, second, stowed])
  findControl(tree(), 'Weapon Innovation')!.onChange!({ target: { value: 'second' } })
  expect(c.weapons).toEqual([{ ...first, inventorInnovation: false }, { ...second, inventorInnovation: true },
    { ...stowed, inventorInnovation: false }])
  expect(findControl(tree(), 'Weapon Innovation')?.value).toBe('second')
  c = { ...c, weapons: c.weapons!.map(weapon => ({ ...weapon, stowed: true })) }
  expect(findControl(tree(), 'Weapon Innovation')?.value).toBe('second')
})

it('selects one proficient equipped Osteo Armament while preserving saved gear and stowed choices', () => {
  const spear: ContentEntry = { id: 'spear', name: 'Spear', kind: 'weapon', systems: ['pf2e'], source: 'official',
    level: 0, traits: [], description: '', data: { weapon_category: 'Simple', hands: 1, damage: '1d6 P' }, effects: [], updatedAt: 1 }
  const advanced = { ...spear, id: 'advanced', name: 'Advanced weapon', data: { ...spear.data, weapon_category: 'Advanced' } }
  const necromancer: ContentEntry = { ...spear, id: 'necromancer', name: 'Necromancer', kind: 'class',
    data: { attack_proficiency: 'Trained in simple weapons' } }
  const first = { id: 'first', name: spear.name, potency: 3, striking: 2, runes: ['Flaming'], material: 'Cold Iron', osteoArmament: true }
  const second = { ...first, id: 'second', osteoArmament: false }
  const hidden = { ...second, id: 'hidden', stowed: true }
  const untrained = { ...second, id: 'untrained', name: advanced.name }
  let c: Character = { id: 'c', systems: ['pf2e'], name: 'Test', level: 15, className: 'Necromancer',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Osteo Armaments', type: 'Class Feat', level: 4 }], weapons: [first, second, hidden, untrained],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const tree = () => ClassFeatures({ c, entries: [spear, advanced, necromancer], save: patch => { c = { ...c, ...patch } } })
  expect(findControl(tree(), 'Osteo Armaments')?.value).toBe('first')
  for (const id of ['hidden', 'untrained', 'missing']) {
    findControl(tree(), 'Osteo Armaments')!.onChange!({ target: { value: id } })
    expect(c.weapons).toEqual([first, second, hidden, untrained])
  }
  findControl(tree(), 'Osteo Armaments')!.onChange!({ target: { value: 'second' } })
  expect(c.weapons).toEqual([{ ...first, osteoArmament: false }, { ...second, osteoArmament: true }, hidden, untrained])
  expect(effectiveWeapon(c, [spear, necromancer], c.weapons![1])).toMatchObject({
    material: undefined, potency: 3, striking: 2, runes: ['Flaming', 'Decaying (Greater)'],
  })
  c = { ...c, weapons: c.weapons!.map(item => ({ ...item, stowed: true })) }
  expect(findControl(tree(), 'Osteo Armaments')?.value).toBe('second')
  expect(renderToStaticMarkup(tree())).toContain('not equipped or unavailable')
  findControl(tree(), 'Osteo Armaments')!.onChange!({ target: { value: '' } })
  expect(c.weapons!.some(weapon => weapon.osteoArmament)).toBe(false)
  expect(c.weapons![1].material).toBe('Cold Iron')
  c = { ...c, level: 3 }
  expect(findControl(tree(), 'Osteo Armaments')).toBeUndefined()
})
