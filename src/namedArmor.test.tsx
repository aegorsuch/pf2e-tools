import { renderToStaticMarkup } from 'react-dom/server'
import { Children, isValidElement, type ComponentProps, type ReactNode } from 'react'
import { expect, it, onTestFinished } from 'vitest'
import { mapAonHit, mapAonHits } from './aon'
import { activeBattleForm, armorClass, armorClassBreakdown, armorEntry, armorSaveBonus, classExtraSlots, effectiveArmor, effectiveWeapon, gearPickerEntries, movementSpeeds, ownedArmors, ownedShields, ownedWeapons, perceptionItemBonus, propertyRunes, resistances, savingThrowBreakdown, shieldAcBonus, shieldEntry, shieldMaterialOptions, shieldStats, speedBonuses, spellActiveChange, temporaryHpGrant, weaponAttack, wornArmor } from './builder'
import { ArmorList, ShieldSummary, UnifiedLegionAbilities, WeaponList } from './GearSection'
import { ANCESTRAL_AVATAR } from './battleForms'
import { makeNamedArmorEntries, makeNamedShieldEntry, namedArmorAbilities, scaledNamedArmorDescription, SCALE_OF_IGROON_FORTRESS, SCALE_OF_IGROON_KLAR } from './namedArmor'
import { specificMagicItemName } from './equipmentGroups'
import { NamedArmorAbilities } from './NamedArmorAbilities'
import { armorHeaderLabel } from './CharacterBuilder'
import { SkillsSection } from './SkillsSection'
import { SpellsSection } from './SpellsSection'
import type { Character, ContentEntry, OwnedArmor, OwnedShield } from './types'
import { getSettings, updateSettings } from './settings'
import { EPHEMERAL_SHIELD_BASH, UNIFIED_LEGION_SHIELD } from './namedArmor'
import pf2eSnapshot from '../public/data/aon-pf2e.json?raw'

const item = (name: string, markdown: string, extra: Record<string, unknown> = {}) => mapAonHit({
  _id: name, _source: { category: 'equipment', name, markdown, level: 20, trait: ['Invested', 'Artifact'], ...extra },
}, 'pf2e')!
const leather = mapAonHit({ _id: 'armor-41', _source: { category: 'armor', name: 'Leather Armor',
  ac: 1, dex_cap: 4, strength: 0, armor_category: 'Light', armor_group: 'Leather', bulk: 1, check_penalty: -1 } }, 'pf2e')!
const hide = mapAonHit({ _id: 'armor-42', _source: { category: 'armor', name: 'Hide Armor',
  ac: 3, dex_cap: 2, strength: 2, armor_category: 'Medium', armor_group: 'Composite', bulk: 2, check_penalty: -2, speed_penalty: -5 } }, 'pf2e')!
const chain = mapAonHit({ _id: 'armor-43', _source: { category: 'armor', name: 'Chain Shirt',
  ac: 2, dex_cap: 3, strength: 1, armor_category: 'Light', armor_group: 'Chain', bulk: 1,
  check_penalty: -1, trait: ['Flexible', 'Noisy'] } }, 'pf2e')!
const elven = item('Elven Chain', "Elven chain is a [chain shirt](/Armor.aspx?ID=6) made of dawnsilver. It has no check penalty. Unlike other chain shirts, elven chain doesn’t have the noisy trait.")
const embrace = item('Ancestral Embrace', [
  '**Base Armor** [Leather Armor](/Armor.aspx?ID=4)', '---',
  'This brightly colored _+4 [major resilient](/Equipment.aspx?ID=279) [leather armor](/Armor.aspx?ID=4)_ grants negative resistance 25 when invested.',
  '**Activate** <actions string="Free Action" /> envision; **Frequency** once per day; **Effect** You gain an additional use of an ancestry feat.',
  '**Activate** <actions string="Free Action" /> envision; **Effect** Reduce legend lore casting time to 1 hour.',
  '**Activate** <actions string="Two Actions" /> command, Interact; **Frequency** once per day; **Effect** The armor casts avatar; Speed 70 feet.',
  '**Destruction** Six generations.',
].join('\n\n'), { resistances: 'negative=25', url: '/Equipment.aspx?ID=1528' })
const ancestralArmorName = 'Ancestral Embrace Leather Armor'
const scalingHideSources = ['Aurochs Hide Armor', 'Frost Furs', 'Ghoul Hide', 'Onslaught Hide', 'Troll Hide',
  'Trollhound Vest', 'Wolfjaw Armor', 'Zeto Geki Hide Armor']
const scalingHideArmorNames = ['Aurochs Hide Armor', 'Frost Furs Hide Armor', 'Ghoul Hide Armor', 'Onslaught Hide Armor',
  'Troll Hide Armor', 'Trollhound Hide Armor', 'Wolfjaw Hide Armor', 'Zeto Geki Hide Armor']
const scalingGrisantianSources = ['Ankhrav Carapace', 'Arachnid Harness', "Assassin's Skin", 'Buoyant Buckle',
  'Crafting Leathers', 'Crushing Coils', 'Deep Pockets', "Dragonaut's Wingsuit", 'Eagle Wing', 'Electric Eelskin',
  'Lifting Leather', "Lion's Pelt", 'Ooze Skin', 'Scarab Cuirass', 'Shadow Shroud']
const scalingGrisantianArmorNames = ['Ancestral Embrace Leather Armor', ...scalingGrisantianSources,
  "Lion's Pelt (Chain Shirt)"]
const scalingHideCatalog = () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  return mapAonHits(hits.filter(hit => scalingHideSources.includes(String(hit._source?.name))
    || hit._source?.category === 'armor' && hit._source.name === 'Hide Armor'), 'pf2e')
}
const scalingGrisantianCatalog = () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const named = new Set(['Ancestral Embrace', ...scalingGrisantianSources])
  const runeNames = ['Greater Slick', 'Raiment', 'Deathless', 'Shadow']
  const catalog = mapAonHits(hits.filter(hit => named.has(String(hit._source?.name))
    || runeNames.includes(String(hit._source?.name))
    || hit._source?.category === 'armor' && ['Leather Armor', 'Chain Shirt'].includes(String(hit._source.name))), 'pf2e')
  return [...catalog, ...runeNames.map(name => item(name, '', { item_subcategory: 'Armor Property Runes' }))]
}
const bane = item("Slithermaw's Bane", [
  '**Base Armor** [Chain Shirt](/Armor.aspx?ID=6)', '---',
  'This suit of _[+2 greater resilient ](/Equipment.aspx?ID=2804) [elven chain](/Equipment.aspx?ID=2801)_ grants poison resistance 10.',
  '**Activate—Calistria’s Sting** <actions string="Reaction" /> (concentrate, divine) **Frequency** once per day; **Trigger** A creature grapples you; **Effect** 7d6 persistent poison damage; DC 34 basic Fortitude save.',
  '**Activate—Terrain Adaptation** 10 minutes (concentrate, divine) **Frequency** once per day; **Effect** You ignore non-magical difficult terrain in the chosen environment.',
].join('\n\n'), { resistances: 'poison=10', bulk: 0.1 })
const artifact = item("Slithermaw's Bane (Artifact)", [
  '**Usage** worn armor', '---',
  '**Perception** +34; precise low-light vision and hearing within 30 feet', '**Will** +34', '---',
  '_Slithermaw’s Bane_ is a suit of _[+3 major resilient ](/Equipment.aspx?ID=2804) [greater fortification](/Equipment.aspx?ID=2789) high-grade [elven chain](/Equipment.aspx?ID=2801)_ that grants poison resistance 15.',
  '**Activate—Calistria’s Sting** <actions string="Reaction" /> (concentrate, poison) **Frequency** once per day; **Effect** 7d6 persistent poison damage.',
  '**Activate—Purge Toxins** <actions string="Two Actions" /> (concentrate) **Frequency** once per minute; **Effect** Counteract rank 9th, +25 modifier (+30 against fiend sources).',
  '**Activate—Adaptation** <actions string="Two Actions" /> (concentrate) **Frequency** once per hour; **Effect** +2 circumstance bonus to saves against environmental hazards from the chosen terrain.',
].join('\n\n'), { resistances: 'poison=15', bulk: 0.1 })
const fortification = item('Fortification', 'This property thickens the armor, increasing its Bulk by 1 and the Strength modifier require to reduce its penalties by 1.',
  { item_subcategory: 'Armor Property Runes' })
const greaterFortification = { ...fortification, id: 'greater-fortification', name: 'Fortification (Greater)', level: 18 }
const scale = item('Scale of Igroon', [
  '---',
  'A _scale of Igroon_ (Hardness 20, HP 160, BT 80) recovers 4 Hit Points at the start of its wielder’s turn. Shield Block can block acid, cold, electricity, fire, force, sonic, and physical damage.',
  '**Activate** <actions string="Single Action" /> (manipulate) **Requirements** Bright or dim light; **Effect** +4 item bonus to Stealth to Hide and Sneak until your next turn; ends on Shield Block or another activation.',
  '**Activate** <actions string="Single Action" /> (manipulate) **Requirements** Bright light; **Effect** DC 42 Fortitude, blinded.',
  '**Activate** <actions string="Free Action" /> (manipulate) **Trigger** Shield Block prevents energy damage from a line, ray, or direct attack; **Effect** Reflect the energy.',
  '**Destruction** Stomped in absolute darkness.',
].join('\n\n'), { usage: 'held in 1 hand', url: '/Equipment.aspx?ID=2365' })
const fortressShield: ContentEntry = { id: 'fortress-shield', name: 'Fortress Shield', kind: 'shield', source: 'official',
  systems: ['pf2e'], level: 0, traits: [], description: '', data: { ac: 3, bulk: 5, hands: '2', speed_penalty: -10 },
  effects: [], updatedAt: 0 }
const mask = item('Shadowed Scale, the Jungle Secret', [
  '---',
  'When you wear the mask, you are always concealed while in a jungle. It can replace a Magaambyan mask.',
  '**Activate** <actions string="Single Action" /> envision; **Requirements** Your last action was a melee Strike that killed a living creature or destroyed an undead creature; **Effect** Decompose the body into soil.',
  '**Activate** <actions string="Single Action" /> Interact; **Frequency** once per hour; **Requirements** Adjacent to the body of a creature you killed that decomposed into soil; **Effect** Cast summon plant or fungus at half the slain creature’s level, rounded up.',
  '**Destruction** Stomped by the progenitor of all mokele-mbembes.',
].join('\n\n'), { usage: 'worn mask', url: '/Equipment.aspx?ID=1530' })
const entries = [leather, hide, chain, elven, embrace, bane, artifact, fortification, greaterFortification, scale, fortressShield, mask]
const character: Character = {
  id: 'armor-test', systems: ['pf2e'], name: 'Armor test', level: 20,
  abilities: { str: 14, dex: 18, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const owned = (name: string): OwnedArmor => ({ id: name, name, potency: 0, resilient: 0, runes: [], worn: true })
const otherArmor = owned('Other Armor')
const shield: OwnedShield = { id: 'scale', name: scale.name, hardness: 0, hp: 0, raised: false, damage: 8 }

const legionCatalog = () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  return mapAonHits(hits.filter(hit => ['equipment-671', 'shield-19', 'weapon-396', 'equipment-2841',
    'equipment-2848', 'equipment-4990', 'equipment-4990-4543'].includes(String(hit._id))), 'pf2e')
}

it('labels Zeto Geki activation Adjust Scales', () => {
  const catalog = scalingHideCatalog()
  const armor = armorEntry(character, catalog, 'Zeto Geki Hide Armor')!
  const ability = namedArmorAbilities(armor).find(item => item.name === 'Adjust Scales')
  expect(ability).toMatchObject({ actions: 'Single Action' })
  expect(ability?.paragraphs.join(' ')).toContain('resistance 5 to bludgeoning')
  expect(namedArmorAbilities(armor).some(item => item.name === 'Activation 1')).toBe(false)
})

it('provides Unified Legion aliases, automatic progression, and original rules when enhancements are disabled', () => {
  const previous = getSettings().unifiedLegionEnhancements
  onTestFinished(() => updateSettings({ unifiedLegionEnhancements: previous }))
  updateSettings({ unifiedLegionEnhancements: true })
  const catalog = legionCatalog()
  expect(gearPickerEntries(catalog, 'shield').filter(entry => entry.name.includes('Unified Legion')).map(entry => entry.name))
    .toEqual([UNIFIED_LEGION_SHIELD])
  for (const name of [UNIFIED_LEGION_SHIELD, 'Shield of the Unified Legion']) {
    const entry = shieldEntry(catalog, name)!
    expect(entry).toMatchObject({ name: UNIFIED_LEGION_SHIELD, kind: 'shield', level: 20,
      data: { ac: 2, hardness: 16, hp: 64, bt: 32, named_shield_base: 'Steel Shield' } })
    expect(namedArmorAbilities(entry).find(ability => ability.name === EPHEMERAL_SHIELD_BASH))
      .toMatchObject({ actions: 'Two Actions', paragraphs: [expect.stringContaining('once per minute')] })
    const saved: OwnedShield = { id: 'legion', name, hardness: 16, hp: 64, damage: 0, raised: false }
    for (const [level, potency, striking, hardness, hp, runes] of [
      [1, 0, 0, 16, 64, []],
      [3, 1, 0, 16, 64, []],
      [4, 1, 1, 16, 64, ['Shoving']],
      [8, 1, 1, 16, 80, ['Shoving']],
      [9, 1, 1, 16, 80, ['Grievous', 'Shoving']],
      [10, 2, 1, 16, 104, ['Grievous', 'Impactful', 'Shoving']],
      [12, 2, 2, 16, 104, ['Grievous', 'Impactful', 'Shoving']],
      [13, 2, 2, 16, 120, ['Grievous', 'Impactful', 'Shockwave', 'Shoving']],
      [16, 3, 2, 17, 136, ['Grievous', 'Impactful', 'Shockwave', 'Shoving']],
      [17, 3, 2, 17, 136, ['Grievous', 'Impactful (Greater)', 'Shockwave', 'Shoving']],
      [18, 3, 2, 17, 136, ['Grievous', 'Impactful (Greater)', 'Shockwave', 'Shoving']],
      [19, 3, 3, 20, 160, ['Grievous', 'Impactful (Greater)', 'Shockwave', 'Shoving']],
    ] as const) {
      const owner = { ...character, level, shield: saved }
      const boss = ownedWeapons(owner, catalog).find(weapon => weapon.attachedTo === saved.id)!
      expect(boss.name).toBe('Shield Boss')
      expect(effectiveWeapon(owner, catalog, boss)).toMatchObject({ potency, striking, runes,
        material: 'Orichalcum' })
      expect(shieldStats(saved, owner, catalog)).toEqual({ hardness, hp })
      expect(ownedShields(owner)[0].name).toBe(UNIFIED_LEGION_SHIELD)
      expect(saved.name).toBe(name)
    }
    updateSettings({ unifiedLegionEnhancements: false })
    const owner = { ...character, level: 1, shield: saved }
    const boss = ownedWeapons(owner, catalog).find(weapon => weapon.attachedTo === saved.id)!
    expect(effectiveWeapon(owner, catalog, boss))
      .toMatchObject({ potency: 3, striking: 3, runes: [], material: 'Orichalcum' })
    expect(shieldStats(saved, owner, catalog)).toEqual({ hardness: 16, hp: 64 })
    updateSettings({ unifiedLegionEnhancements: true })
  }
})

it('locks the Unified Legion boss, material, and granted runes without overwriting dormant saved equipment', () => {
  const previous = getSettings().unifiedLegionEnhancements
  onTestFinished(() => updateSettings({ unifiedLegionEnhancements: previous }))
  updateSettings({ unifiedLegionEnhancements: true })
  const catalog = legionCatalog()
  const saved: OwnedShield = { id: 'legion', name: 'Shield of the Unified Legion', hardness: 16, hp: 64,
    damage: 0, raised: true, material: { name: 'Custom material', hardness: 50, hp: 500 },
    attachedWeapon: { id: 'old-attachment', name: 'Shield Pistol', potency: 1, striking: 0, runes: ['Flaming'] } }
  const owner = { ...character, shield: saved, weapons: [{ ...saved.attachedWeapon!, attachedTo: saved.id }] }
  const snapshot = structuredClone(owner)
  const attached = ownedWeapons(owner, catalog).filter(weapon => weapon.attachedTo === saved.id)
  expect(attached).toHaveLength(1)
  expect(attached[0].name).toBe('Shield Boss')
  const shieldMarkup = renderToStaticMarkup(<ArmorList c={owner} entries={catalog} save={() => {}} part="shield" />)
  expect(shieldMarkup).toContain(EPHEMERAL_SHIELD_BASH)
  expect(shieldMarkup).toContain('Orichalcum')
  expect(shieldMarkup).not.toContain('Supreme Reinforcing')
  expect(shieldMarkup).not.toContain('source-note-trigger')
  expect(shieldMarkup).toContain('Hardness 20; Broken Threshold 80')
  const championMarkup = renderToStaticMarkup(<ArmorList c={{ ...owner, className: 'Champion', blessing: 'Blessed Shield' }}
    entries={catalog} save={() => {}} part="shield" />)
  expect(championMarkup).not.toContain('source-note-trigger')
  expect(championMarkup).toContain('Hardness 21; Broken Threshold 80')
  expect(shieldMarkup).not.toContain('Attached weapon:')
  expect(shieldMarkup).not.toContain('Shield material')
  expect(shieldMarkup).not.toContain('Add shield rune')
  const weaponMarkup = renderToStaticMarkup(<WeaponList c={owner} entries={catalog} save={() => {}} />)
  for (const name of ['Grievous', 'Impactful (Greater)', 'Shockwave', 'Shoving']) expect(weaponMarkup).toContain(name)
  expect(weaponMarkup).not.toContain('Remove Shield Boss')
  expect(weaponMarkup).not.toContain('Add weapon rune')
  expect(weaponMarkup).toContain('Built into Steel Shield of the Unified Legion')
  expect(owner).toEqual(snapshot)
})

it('tracks Ephemeral Shield Bash uses and area with force rollers and conditional ally protection', () => {
  const catalog = legionCatalog()
  let c: Character = { ...character, shield: { id: 'legion', name: UNIFIED_LEGION_SHIELD, hardness: 16,
    hp: 64, damage: 0, raised: true, equipped: true } }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const tree = () => UnifiedLegionAbilities({ c, entries: catalog, save, shield: c.shield! })
  const activation = () => tree().props.activations[EPHEMERAL_SHIELD_BASH]
  expect(activation().disabled).toBe(false)
  let markup = renderToStaticMarkup(tree())
  expect(markup).toContain(`Roll ${EPHEMERAL_SHIELD_BASH} (90-foot line)`)
  expect(markup).toMatch(/Damage [^<]*Force/)
  const controls = tree().props.uses[EPHEMERAL_SHIELD_BASH]
  for (const child of Children.toArray(controls.props.children)) {
    if (isValidElement<{ onChange: (event: { target: { value: string } }) => void }>(child) && child.type === 'select')
      child.props.onChange({ target: { value: 'Cone' } })
  }
  expect(c.shield?.unifiedLegionArea).toBe('Cone')
  expect(renderToStaticMarkup(tree())).toContain(`Roll ${EPHEMERAL_SHIELD_BASH} (60-foot cone)`)
  activation().toggle()
  expect(c.shield?.unifiedLegionUsed).toBe(true)
  expect(activation().disabled).toBe(true)
  const spentControls = tree().props.uses[EPHEMERAL_SHIELD_BASH]
  for (const child of Children.toArray(spentControls.props.children)) {
    if (isValidElement<{ onClick: (event: { preventDefault: () => void }) => void }>(child) && child.type === 'button')
      child.props.onClick({ preventDefault() {} })
  }
  expect(c.shield?.unifiedLegionUsed).toBe(false)
  expect(activation().disabled).toBe(false)
  markup = renderToStaticMarkup(<ShieldSummary c={c} entries={catalog} save={save} />)
  expect(markup).not.toContain('source-note-trigger')
  expect(armorClass(c, catalog) - armorClass({ ...c, shield: { ...c.shield!, raised: false } }, catalog)).toBe(2)
  expect(renderToStaticMarkup(<ShieldSummary c={{ ...c, shield: { ...c.shield!, raised: false } }}
    entries={catalog} save={save} />)).not.toContain('Unified Legion ally protection note')
  c = { ...c, shield: { ...c.shield!, equipped: false } }
  expect(activation().disabled).toBe(true)
  expect(renderToStaticMarkup(tree())).not.toContain(`Roll ${EPHEMERAL_SHIELD_BASH}`)
})

it('provides scaling Numerian and Pristmastic breastplates with their original effects', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const catalog = mapAonHits(hits.filter(hit => ['armor-47', 'equipment-811', 'equipment-1383'].includes(String(hit._id))), 'pf2e')
  const options = gearPickerEntries(catalog, 'armor')
  for (const name of ['Numerian Steel Breastplate', 'Pristmastic Breastplate']) {
    expect(options.some(entry => entry.name === name)).toBe(true)
    const armor = owned(name)
    const c = { ...character, armors: [armor] }
    const entry = armorEntry(c, catalog, name)!
    expect(entry.data.named_armor_base).toBe('Breastplate')
    expect(namedArmorAbilities(entry).find(ability => ability.actions === 'Two Actions')).toBeDefined()
    expect(effectiveArmor({ ...c, level: 20 }, catalog, armor).potency)
      .toBeGreaterThan(effectiveArmor({ ...c, level: 5 }, catalog, armor).potency)
    if (name === 'Numerian Steel Breastplate') {
      expect(resistances(c, catalog)).toContainEqual({ damage: 'Fire', value: 5, source: name })
      expect(entry.description).toContain('1d10 electricity')
    } else {
      expect(effectiveArmor(c, catalog, armor).runes).toContain('Glamered')
      expect(effectiveArmor(c, catalog, armor).runes.length).toBeLessThanOrEqual(3)
      expect(entry.data.bulk).toBe(1)
      expect(entry.data.named_armor_material).toBe('Dawnsilver')
      expect(entry.description).toContain('chromatic wall')
    }
  }
})

it('provides Sanguine Klar grades, integrated Wounding, and scaling reinforcing runes', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const catalog = mapAonHits(hits.filter(hit => ['equipment-1859', 'equipment-1859-1616', 'equipment-1859-1617', 'shield-12']
    .includes(String(hit._id))), 'pf2e')
  const options = gearPickerEntries(catalog, 'shield')
  expect(options.filter(entry => entry.name.startsWith('Sanguine Klar')).map(entry => entry.name))
    .toEqual(['Sanguine Klar'])
  const previous = getSettings().sanguineKlarReinforcing
  updateSettings({ sanguineKlarReinforcing: true })
  onTestFinished(() => updateSettings({ sanguineKlarReinforcing: previous }))
  for (const [name, hardness, hp, potency, range] of [
    ['Sanguine Klar', 8, 64, 1, '5 feet'],
    ['Sanguine Klar (Greater)', 13, 100, 2, '30 feet'],
  ] as const) {
    const entry = shieldEntry(catalog, name)!
    expect(entry.data).toMatchObject({ named_shield_base: 'Klar', hardness, hp, ac: 1 })
    expect(namedArmorAbilities(entry).find(ability => ability.name === 'Blood Recovery')).toMatchObject({
      actions: 'Free Action', paragraphs: [expect.stringContaining(range)],
    })
    const ownedShield: OwnedShield = { id: 'klar', name, hardness, hp, damage: 20, raised: false, equipped: true }
    const owner = { ...character, level: name.endsWith('(Greater)') ? 14 : 1, shield: ownedShield }
    expect(shieldStats(ownedShield, owner, catalog)).toEqual(name.endsWith('(Greater)')
      ? { hardness: 15, hp: 120 } : { hardness, hp })
    const blade = ownedWeapons(owner, catalog).find(weapon => weapon.name === 'Klar Blade')!
    expect(effectiveWeapon(owner, catalog, blade)).toMatchObject({ potency, striking: potency, runes: ['Wounding', 'Bloodthirsty', 'Keen'] })
    const markup = renderToStaticMarkup(<ArmorList c={{ ...owner, level: 19 }} entries={catalog} save={() => {}} part="shield" />)
    expect(markup).not.toContain('Reinforcing Rune (Supreme)')
    expect(markup).not.toContain('Add shield rune')
    expect(markup).not.toContain('Shield material')
    expect(markup).not.toContain('Sanguine Klar bleed damage')
    expect(shieldStats(ownedShield, { ...owner, level: 19 }, catalog)).toEqual({ hardness: 20, hp: 160 })
    updateSettings({ sanguineKlarReinforcing: false })
    expect(shieldStats(ownedShield, { ...owner, level: 19 }, catalog)).toEqual({ hardness: 13, hp: 100 })
    updateSettings({ sanguineKlarReinforcing: true })
  }
})

it('grants Sanguine Klar Bloodthirsty for all wielders', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const catalog = mapAonHits(hits.filter(hit => ['equipment-1859-1616', 'equipment-1859-1617', 'shield-12']
    .includes(String(hit._id))), 'pf2e')
  const klar = { id: 'klar', name: 'Sanguine Klar (Greater)', hardness: 13, hp: 100,
    damage: 0, raised: false, equipped: true }
  const owner = { ...character, shield: klar }
  const blade = ownedWeapons(owner, catalog).find(weapon => weapon.name === 'Klar Blade')!
  expect(effectiveWeapon({ ...owner, level: 15 }, catalog, blade).runes).toEqual(['Wounding', 'Bloodthirsty', 'Keen'])
  expect(effectiveWeapon(owner, catalog, blade)).toMatchObject({
    potency: 3, runes: ['Wounding', 'Bloodthirsty', 'Keen'],
  })
  const bloodrager = { ...owner, className: 'Barbarian', subclass: 'Bloodrager',
    feats: [{ name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: 'Divine' }] }
  const bloodragerBlade = ownedWeapons(bloodrager, catalog).find(weapon => weapon.name === 'Klar Blade')!
  expect(effectiveWeapon(bloodrager, catalog, bloodragerBlade)).toMatchObject({
    potency: 3, runes: ['Shoving', 'Bloodthirsty', 'Keen'],
  })
})

it('automatically changes Sanguine Klar grade at level 14 without losing saved state', ({ onTestFinished }) => {
  const previous = getSettings().sanguineKlarAutoGrade
  updateSettings({ sanguineKlarAutoGrade: true })
  onTestFinished(() => updateSettings({ sanguineKlarAutoGrade: previous }))
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const catalog = mapAonHits(hits.filter(hit => ['equipment-1859', 'equipment-1859-1616', 'equipment-1859-1617', 'shield-12']
    .includes(String(hit._id))), 'pf2e')
  const shield: OwnedShield = { id: 'klar', name: 'Sanguine Klar', hardness: 8, hp: 64, damage: 5,
    raised: true, equipped: true, reinforcingRune: 'Lesser' }
  const owner = { ...character, level: 13, shield }
  for (const [level, name, hardness, hp, potency, range] of [
    [13, 'Sanguine Klar', 8, 64, 1, '5 feet'],
    [14, 'Sanguine Klar (Greater)', 13, 100, 2, '30 feet'],
  ] as const) {
    const c = { ...owner, level }
    const effectiveShield = ownedShields(c).find(item => item.id === shield.id)!
    expect(effectiveShield).toMatchObject({ name, hardness, hp, damage: 5, raised: true, reinforcingRune: 'Lesser' })
    const blade = ownedWeapons(c, catalog).find(weapon => weapon.name === 'Klar Blade')!
    expect(effectiveWeapon(c, catalog, blade)).toMatchObject({ potency: Math.max(potency, level >= 10 ? 2 : 1),
      striking: Math.max(potency, level >= 12 ? 2 : 1) })
    expect(namedArmorAbilities(shieldEntry(catalog, effectiveShield.name)).find(ability => ability.name === 'Blood Recovery')
      ?.paragraphs.join(' ')).toContain(range)
    const markup = renderToStaticMarkup(<ArmorList c={c} entries={catalog} save={() => {}} part="shield" />)
    expect(markup).toContain(name)
    expect(markup).not.toContain('Sanguine Klar grade')
  }
  const savedGreater = { ...owner, shield: { ...shield, name: 'Sanguine Klar (Greater)', hardness: 13, hp: 100 } }
  expect(ownedShields(savedGreater)[0]).toMatchObject({ name: 'Sanguine Klar', hardness: 8, hp: 64, damage: 5 })
  updateSettings({ sanguineKlarAutoGrade: false })
  expect(ownedShields(savedGreater)[0]).toMatchObject({ name: 'Sanguine Klar (Greater)', hardness: 13, hp: 100, damage: 5 })
  expect(shield.name).toBe('Sanguine Klar')
})

it('shows Sanguine Klar in offense and replaces Wounding for Bloodragers without custom rune or material pickers', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const catalog = mapAonHits(hits.filter(hit => ['equipment-1859', 'equipment-1859-1616', 'equipment-1859-1617', 'shield-12']
    .includes(String(hit._id))), 'pf2e')
  const material = { name: 'Adamantine Shield (High-Grade)', hardness: 20, hp: 100 }
  for (const name of ['Sanguine Klar', 'Sanguine Klar (Greater)']) {
    const shield: OwnedShield = { id: 'klar', name, hardness: name.endsWith('(Greater)') ? 13 : 8,
      hp: name.endsWith('(Greater)') ? 100 : 64, damage: 0, raised: false, equipped: true, material,
      attachedWeapon: { id: 'blade', name: 'Klar Blade', potency: 0, striking: 0, runes: ['Wounding'] } }
    const c: Character = { ...character, className: 'Barbarian', subclass: 'Bloodrager', shield }
    const blade = ownedWeapons(c, catalog).find(weapon => weapon.name === 'Klar Blade')!
    expect(effectiveWeapon(c, catalog, blade)).toMatchObject({ runes: ['Shoving', 'Bloodthirsty', 'Keen'], material: undefined })
    expect(blade.runes).toEqual(['Wounding'])
    expect(shieldMaterialOptions(catalog, shield, c.systems)).toEqual([])
    expect(shieldStats(shield, c, catalog)).toEqual(shieldStats({ ...shield, material: undefined }, c, catalog))
    for (const displayOnly of [false, true]) {
      const markup = renderToStaticMarkup(<WeaponList c={c} entries={catalog} save={() => {}} displayOnly={displayOnly} />)
      expect(markup).toContain('>Sanguine Klar</button>')
      expect(markup).not.toContain('>Klar Blade</button>')
      const klarMarkup = markup.slice(markup.indexOf('>Sanguine Klar</button>'))
      expect(klarMarkup).toContain('>Shoving</button>')
      expect(klarMarkup).toContain('>Bloodthirsty</button>')
      expect(klarMarkup).toContain('>Keen</button>')
      expect(klarMarkup).not.toContain('>Wounding</button>')
      expect(klarMarkup).not.toContain('aria-label="Add property rune"')
      expect(klarMarkup).not.toContain('aria-label="Weapon material"')
    }
    const markup = renderToStaticMarkup(<ArmorList c={c} entries={catalog} save={() => {}} part="shield" />)
    expect(markup).not.toContain('Shield material')
    expect(markup).not.toContain('Add shield rune')
  }
})

it('allows disabling the Sanguine Klar Keen house rule', ({ onTestFinished }) => {
  const previous = getSettings().sanguineKlarKeen
  onTestFinished(() => updateSettings({ sanguineKlarKeen: previous }))
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const catalog = mapAonHits(hits.filter(hit => ['equipment-1859-1616', 'equipment-1859-1617', 'shield-12']
    .includes(String(hit._id))), 'pf2e')
  const c: Character = { ...character, shield: { id: 'klar', name: 'Sanguine Klar', hardness: 8,
    hp: 64, damage: 0, raised: false, equipped: true } }
  const blade = ownedWeapons(c, catalog).find(weapon => weapon.name === 'Klar Blade')!
  updateSettings({ sanguineKlarKeen: true })
  expect(effectiveWeapon(c, catalog, blade).runes).toEqual(['Wounding', 'Bloodthirsty', 'Keen'])
  updateSettings({ sanguineKlarKeen: false })
  expect(effectiveWeapon(c, catalog, blade).runes).toEqual(['Wounding', 'Bloodthirsty'])
})

it('derives named bastion plate profiles and fixed runes even without rune catalog records', () => {
  const found = makeNamedArmorEntries(bastionEntries, [])
  expect(found.map(entry => entry.name)).toEqual([
    'Highhelm Stronghold Bastion Plate', 'Bastion Plate of the Inheritor', 'Immortal Bastion Plate',
  ])
  expect(found.map(entry => specificMagicItemName(entry))).toEqual([
    'Highhelm Stronghold Bastion Plate', 'Bastion Plate of the Inheritor', 'Immortal Bastion Plate',
  ])
  expect(specificMagicItemName(found[1], found[1].name, true)).toBe('Bastion Plate of the Inheritor')
  expect(found.map(entry => [entry.data.named_armor_potency, entry.data.named_armor_resilient, entry.data.named_armor_runes,
    entry.data.bulk, entry.data.strength])).toEqual([
    [2, 1, 'Fortification', 6, 5], [2, 1, '', 5, 4], [3, 2, 'Fortification (Greater)', 6, 5],
  ])
  expect(gearPickerEntries(bastionEntries, 'armor').map(entry => entry.name)).toContain('Immortal Bastion Plate')
})

it('generates Highhelm, Inheritor, and Immortal armor in Breastplate, Full Plate, and Bastion Plate profiles', () => {
  const breastplate: ContentEntry = { ...hide, id: 'breastplate', name: 'Breastplate',
    data: { ...hide.data, armor_category: 'Medium', armor_group: 'Plate' } }
  const fullPlate: ContentEntry = { ...bastionPlate, id: 'full-plate', name: 'Full Plate' }
  const catalog = [...bastionEntries, breastplate, fullPlate]
  const names = ['Highhelm Stronghold Breastplate', 'Highhelm Stronghold Full Plate', 'Highhelm Stronghold Bastion Plate',
    'Breastplate of the Inheritor', 'Full Plate of the Inheritor', 'Bastion Plate of the Inheritor',
    'Immortal Breastplate', 'Immortal Full Plate', 'Immortal Bastion Plate']
  const generated = makeNamedArmorEntries(catalog, [])
  expect(generated.map(entry => entry.name)).toEqual(names)
  expect(generated.map(entry => entry.data.named_armor_base)).toEqual([
    'Breastplate', 'Full Plate', 'Bastion Plate', 'Breastplate', 'Full Plate', 'Bastion Plate',
    'Breastplate', 'Full Plate', 'Bastion Plate',
  ])
  for (const armor of generated) {
    expect(namedArmorAbilities(armor).find(ability => ability.name.startsWith('Activation') || ability.name === 'Red Cloak of the Inheritor')?.actions)
      .toBe(armor.name.startsWith('Highhelm') ? 'Three Actions'
        : armor.name.startsWith('Immortal') ? 'Reaction' : 'Single Action')
    const markup = renderToStaticMarkup(<ArmorList c={{ ...character, armors: [owned(armor.name)] }}
      entries={catalog} save={() => {}} part="armor" />)
    if (armor.name.startsWith('Highhelm')) expect(markup).toContain('aria-label="Activate Highhelm wall"')
    if (armor.name.startsWith('Immortal')) expect(markup).toContain(`Use ${armor.name} survival`)
  }
  const choices = gearPickerEntries(catalog, 'armor').map(entry => entry.name)
  const removed = ['Full Plate of the Inheritor', 'Highhelm Stronghold Full Plate', 'Immortal Full Plate']
  expect(choices).toEqual(expect.arrayContaining(names.filter((name, index) => index % 3 !== 0 && !removed.includes(name))))
  for (const name of removed) expect(choices).not.toContain(name)
  const restoredChoices = gearPickerEntries([...catalog, ...generated], 'armor').map(entry => entry.name)
  for (const name of removed) expect(restoredChoices).not.toContain(name)
  for (const name of names.filter((_, index) => index % 3 === 0)) expect(choices).not.toContain(name)
})

const bastionPlate: ContentEntry = { ...hide, id: 'bastion', name: 'Bastion Plate', traits: ['Bulwark', 'Entrench'],
  data: { ...hide.data, ac: 6, dex_cap: 0, strength: 4, armor_category: 'Heavy', armor_group: 'Plate', bulk: 5, speed_penalty: -10 } }
const bastionItem = (name: string, enhancement: string, actions: string[]) => item(name, [
  '**Base Armor** [Bastion Plate](/Armor.aspx?ID=17)', '---',
  `This is +${enhancement} bastion plate.`,
  ...actions.map(action => `**Activate** <actions string="${action}" /> (concentrate) **Effect** Use the armor.`),
].join('\n\n'), { bulk: 5 })
const bastionEntries: ContentEntry[] = [
  bastionPlate,
  bastionItem('Highhelm Stronghold Plate', '2 resilient fortification', ['Three Actions']),
  bastionItem('Bastion of the Inheritor', '2 resilient', ['Single Action']),
  bastionItem('Immortal Bastion', '3 greater resilient greater fortification', ['Reaction', 'Reaction']),
]
const bastionFighter: ContentEntry = { ...hide, id: 'fighter', kind: 'class', name: 'Fighter',
  data: { heavy_armor_proficiency: 'trained', unarmored_proficiency: 'trained' } }
const plateGroup: ContentEntry = { ...hide, id: 'plate-group', kind: 'armorGroup', name: 'Plate', data: {}, description: 'Plate armor.' }
const armorExpertise: ContentEntry = { ...hide, id: 'armor-expertise', kind: 'classFeature', name: 'Armor Expertise',
  level: 1, data: { class: 'Fighter' }, description: 'Gain armor specialization.' }

it('creates Incendiary plate variants with scaling runes and the original fire resistance', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const [incendiary] = mapAonHits(hits.filter(hit => hit._source?.name === 'Incendiary Plate'), 'pf2e')
  const breastplate: ContentEntry = { ...hide, id: 'breastplate', name: 'Breastplate',
    data: { ...hide.data, ac: 4, strength: 3, bulk: 2 } }
  const fullPlate: ContentEntry = { ...bastionPlate, id: 'full', name: 'Full Plate',
    data: { ...bastionPlate.data, bulk: 4 } }
  const catalog = [breastplate, fullPlate, bastionPlate, incendiary]
  const names = ['Incendiary Breastplate', 'Incendiary Full Plate']
  expect(makeNamedArmorEntries(catalog, []).map(entry => entry.name)).toEqual(names)
  const choices = gearPickerEntries(catalog, 'armor').map(entry => entry.name)
  expect(choices).toEqual(expect.arrayContaining(names.slice(1)))
  expect(choices).not.toContain('Incendiary Breastplate')
  expect(choices).not.toContain('Incendiary Bastion Plate')
  for (const [index, name] of names.entries()) {
    const armor = owned(name)
    const c = { ...character, armors: [armor] }
    const entry = armorEntry(c, catalog, name)!
    expect(entry.data).toMatchObject({ named_armor_base: [breastplate, fullPlate, bastionPlate][index].name,
      named_armor_material: 'Orichalcum', bulk: [3, 5, 6][index], strength: [4, 5, 5][index] })
    expect(effectiveArmor(c, catalog, armor)).toMatchObject({ potency: 3, resilient: 3, material: 'Orichalcum',
      runes: ['Moonweave (Major)', 'Sunweave (Major)', 'Fortification (Greater)', 'Energy-Resistant (Greater): Fire'] })
    expect(effectiveArmor({ ...c, level: 8 }, catalog, armor).runes)
      .toEqual(['Moonweave', 'Sunweave', 'Energy-Resistant: Fire'])
    expect(resistances(c, catalog)).toEqual(expect.arrayContaining([
      { damage: 'Fire', value: 10, source: name },
      { damage: 'Fire', value: 10, source: 'Energy-Resistant (Greater): Fire rune' },
    ]))
    expect(resistances({ ...c, armors: [{ ...armor, worn: false }, otherArmor] }, catalog)).toEqual([])
    expect(namedArmorAbilities(entry).find(ability => ability.name === 'Living Flame')?.actions).toBe('Two Actions')
    const markup = renderToStaticMarkup(<ArmorList c={c} entries={catalog} save={() => {}} part="armor" />)
    expect(markup).toContain('aria-label="Roll Living Flame: Damage"')
    expect(markup).not.toContain('Material: Orichalcum')
  }
})

it('offers Rebounding armor in each plate profile but only breastplate and full plate Mountain armor', () => {
  const breastplate: ContentEntry = { ...hide, id: 'breastplate', name: 'Breastplate', traits: [],
    data: { ...hide.data, ac: 4, dex_cap: 1, strength: 3, armor_category: 'Medium', armor_group: 'Plate', bulk: 2 } }
  const fullPlate: ContentEntry = { ...bastionPlate, id: 'full-plate', name: 'Full Plate', traits: ['Bulwark'],
    data: { ...bastionPlate.data, ac: 6, strength: 4, bulk: 4 } }
  const rebounding = item('Rebounding Breastplate', [
    '**Base Armor** Breastplate', '---',
    'This +3 greater resilient greater fortification breastplate grants resistance.',
    '**Activate—Kinetic Pulse** <actions string="Single Action" /> **Effect** Force damage.',
  ].join('\n\n'), { bulk: 2 })
  const mountain = item('Breastplate of the Mountain', [
    '**Base Armor** Breastplate', '---',
    'This breastplate functions as a +3 greater resilient breastplate.',
    '**Activate** <actions string="Two Actions" /> **Effect** Regeneration.',
    '**Activate** <actions string="Single Action" /> **Effect** Poison immunity.',
    '**Activate** <actions string="Reaction" /> **Effect** Improve a Fortitude save.',
  ].join('\n\n'), { bulk: 2 })
  const catalog = [breastplate, fullPlate, bastionPlate, rebounding, mountain, fortification]
  const names = ['Rebounding Breastplate', 'Rebounding Full Plate', 'Rebounding Bastion Plate',
    'Breastplate of the Mountain', 'Full Plate of the Mountain']
  const generated = makeNamedArmorEntries(catalog, [])
  expect(generated.map(entry => entry.name)).toEqual(names)
  const choices = gearPickerEntries(catalog, 'armor').map(entry => entry.name)
  expect(choices).toEqual(expect.arrayContaining(['Rebounding Breastplate', ...names.slice(4)]))
  expect(choices).not.toContain('Breastplate of the Mountain')
  expect(choices).not.toContain('Bastion Plate of the Mountain')
  expect(choices).not.toContain('Rebounding Full Plate')
  expect(choices).not.toContain('Rebounding Bastion Plate')
  for (const [index, name] of names.entries()) {
    const armor = owned(name)
    const c = { ...character, level: 20, armors: [armor] }
    const entry = armorEntry(c, catalog, name)!
    expect(entry.data).toMatchObject({ named_armor_base: [breastplate, fullPlate, bastionPlate][index % 3].name,
      ac: [4, 6, 6][index % 3], bulk: [3, 5, 6][index % 3], strength: [4, 5, 5][index % 3],
      named_armor_material: 'Orichalcum' })
    expect(effectiveArmor(c, catalog, armor)).toMatchObject({ potency: 3, resilient: 3, material: 'Orichalcum',
      runes: ['Moonweave (Major)', 'Sunweave (Major)', 'Fortification (Greater)', 'Advancing (Greater)'] })
    const early = effectiveArmor({ ...c, level: 9 }, catalog, armor)
    expect(early).toMatchObject({ potency: 1, resilient: 1, runes: ['Moonweave', 'Sunweave', 'Advancing'] })
    expect(armorEntry({ ...c, level: 9 }, catalog, name)?.data.bulk).toBe([2, 4, 5][index % 3])
    for (const [level, rune] of [[9, undefined], [12, 'Fortification'], [18, 'Fortification (Greater)']] as const) {
      const saved = { ...armor, runes: ['Fortification (Greater)'] }
      const atLevel = { ...c, level, armors: [saved] }
      expect(armorEntry(atLevel, catalog, name)?.data.named_armor_runes).toBe('')
      expect(effectiveArmor(atLevel, catalog, saved).runes.filter(value => value.startsWith('Fortification')))
        .toEqual(rune ? [rune] : [])
      const display = renderToStaticMarkup(<ArmorList c={atLevel} entries={catalog} save={() => {}} part="armor" />)
      expect((display.match(/>Fortification(?: \(Greater\))?<\/button>/g) ?? []).length).toBe(rune ? 1 : 0)
    }
    const markup = renderToStaticMarkup(<ArmorList c={c} entries={catalog} save={() => {}} part="armor" />)
    expect(markup).toContain(name)
    expect(markup.match(/>Fortification \(Greater\)<\/button>/g)).toHaveLength(1)
    expect(markup).not.toContain('Material: Orichalcum')
    expect(markup).not.toContain('aria-label="Potency"')
    expect(markup).not.toContain('aria-label="Remove Fortification (Greater) rune"')
    if (index % 3 === 2) expect(markup).toContain('Entrench Melee')
    if (index >= 3) expect(markup).toContain(`aria-label="Activate ${name} poison immunity"`)
    const resistance = resistances(c, catalog).filter(value => value.source === name)
    expect(resistance).toEqual(index < 3 ? [
      { damage: 'Bludgeoning', value: 5, source: name }, { damage: 'Piercing', value: 5, source: name },
      { damage: 'Slashing', value: 5, source: name }, { damage: 'Force', value: 10, source: name },
    ] : [])
    expect(resistances({ ...c, armors: [{ ...armor, worn: false }, otherArmor] }, catalog).filter(value => value.source === name)).toEqual([])
  }
  expect(namedArmorAbilities(armorEntry({ ...character, level: 20 }, catalog, names[0])).find(ability => ability.name === 'Kinetic Pulse')?.actions).toBe('Single Action')
  expect(namedArmorAbilities(armorEntry({ ...character, level: 20 }, catalog, names[3])).filter(ability => ability.name.startsWith('Activation')).map(ability => ability.actions))
    .toEqual(['Two Actions', 'Single Action', 'Reaction'])
  let c: Character = { ...character, armors: [owned('Breastplate of the Mountain')] }
  const activation = () => {
    let result: ComponentProps<typeof NamedArmorAbilities>['activations']
    const visit = (node: ReactNode) => Children.forEach(node, child => {
      if (!isValidElement<{ children?: ReactNode }>(child)) return
      if (child.type === NamedArmorAbilities) result = (child.props as ComponentProps<typeof NamedArmorAbilities>).activations
      else visit(child.props.children)
    })

    visit(ArmorList({ c, entries: catalog, save: patch => { c = { ...c, ...patch } }, part: 'armor' }))
    return result!['Activation 2']
  }
  activation().toggle()
  expect(c.armors?.[0]).toMatchObject({ mountainPoisonImmunityActive: true, mountainPoisonImmunityUsed: true, potency: 0, resilient: 0, runes: [] })
  expect(activation().active).toBe(true)
  activation().toggle()
  expect(activation().disabled).toBe(true)
})

it('shows only level-scaled Fortification for actual Rebounding armor data', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const catalog = mapAonHits(hits.filter(hit => ['Rebounding Breastplate', 'Breastplate', 'Full Plate', 'Bastion Plate', 'Fortification']
    .some(name => hit._source?.name === name)), 'pf2e')
  for (const name of ['Rebounding Breastplate', 'Rebounding Full Plate', 'Rebounding Bastion Plate']) {
    const armor = owned(name)
    const c = { ...character, armors: [armor] }
    expect(armorEntry(c, catalog, name)?.data.named_armor_runes).toBe('')
    const html = renderToStaticMarkup(<ArmorList c={c} entries={catalog} save={() => {}} part="armor" />)
    expect(html.match(/>Fortification \(Greater\)<\/button>/g)).toHaveLength(1)
  }
})

it('scales Immortal Bastion fundamentals and grants Orichalcum without changing saved armor', () => {
  const armor = { ...owned('Immortal Bastion Plate'), potency: 3, resilient: 2, material: 'Duskwood' as const }
  const original = JSON.stringify(armor)
  for (const [level, potency, resilient] of [[1, 0, 0], [4, 0, 0], [5, 1, 0], [7, 1, 0], [8, 1, 1],
    [10, 1, 1], [11, 2, 1], [13, 2, 1], [14, 2, 2], [17, 2, 2], [18, 3, 2], [19, 3, 2], [20, 3, 3]]) {
    const c = { ...character, className: 'Fighter', level, armors: [armor] }
    const effective = effectiveArmor(c, bastionEntries, armor)
    const weaves = [...(level >= 5 ? [level >= 17 ? 'Moonweave (Major)' : level >= 13 ? 'Moonweave (Greater)' : 'Moonweave'] : []),
      ...(level >= 7 ? [level >= 18 ? 'Sunweave (Major)' : level >= 11 ? 'Sunweave (Greater)' : 'Sunweave'] : []),
      ...(level >= 9 ? [level >= 16 ? 'Advancing (Greater)' : 'Advancing'] : [])]
    expect(effective).toMatchObject({ potency, resilient, material: 'Orichalcum', runes: [...weaves, 'Fortification (Greater)'] })
    expect(armorSaveBonus(c, bastionEntries)).toBe(resilient)
    const html = renderToStaticMarkup(<ArmorList c={c} entries={bastionEntries} save={() => {}} part="armor" />)
    expect(html).not.toContain('Material: Orichalcum')
    if (potency) expect(html).not.toContain(`<span>+${potency} Potency</span>`)
    if (resilient) expect(html).not.toContain(`<span>${['', 'Resilient', 'Greater Resilient', 'Major Resilient'][resilient]}</span>`)
    expect(html).not.toContain('aria-label="Potency"')
    expect(html).not.toContain('aria-label="Resilient"')
  }
  expect(JSON.stringify(armor)).toBe(original)
})

it('scales Highhelm fundamentals and property runes with fixed Keep Stone', () => {
  const armor = { ...owned('Highhelm Stronghold Bastion Plate'), potency: 3, resilient: 3,
    material: 'Duskwood' as const, runes: ['Moonweave (Major)', 'Fortification (Greater)', 'Shadow'] }
  const original = JSON.stringify(armor)
  const cases: [number, number, number, string[]][] = [
    [1, 0, 0, []], [5, 1, 0, ['Moonweave']], [7, 1, 0, ['Moonweave', 'Sunweave']],
    [8, 1, 1, ['Moonweave', 'Sunweave']], [11, 2, 1, ['Moonweave', 'Sunweave (Greater)']],
    [12, 2, 1, ['Moonweave', 'Sunweave (Greater)', 'Fortification']],
    [13, 2, 1, ['Moonweave (Greater)', 'Sunweave (Greater)', 'Fortification']],
    [14, 2, 2, ['Moonweave (Greater)', 'Sunweave (Greater)', 'Fortification']],
    [17, 2, 2, ['Moonweave (Major)', 'Sunweave (Greater)', 'Fortification']],
    [18, 3, 2, ['Moonweave (Major)', 'Sunweave (Major)', 'Fortification (Greater)']],
    [20, 3, 3, ['Moonweave (Major)', 'Sunweave (Major)', 'Fortification (Greater)']],
  ]
  for (const [level, potency, resilient, runes] of cases) {
    const c = { ...character, level, armors: [armor] }
    expect(effectiveArmor(c, bastionEntries, armor)).toMatchObject({
      potency, resilient, material: 'Keep Stone', runes: [...(potency > runes.length ? ['Shadow'] : []), ...runes],
    })
    expect(armorEntry(c, bastionEntries, armor.name)?.data.strength).toBe(level >= 12 ? 5 : 4)
    const html = renderToStaticMarkup(<ArmorList c={c} entries={bastionEntries} save={() => {}} part="armor" />)
    expect(html).not.toContain('Material:</span>')
    expect(html).toContain('>Keep Stone</button>')
    if (potency) expect(html).not.toContain(`<span>+${potency} Potency</span>`)
    if (resilient) expect(html).not.toContain(`<span>${['', 'Resilient', 'Greater Resilient', 'Major Resilient'][resilient]}</span>`)
    expect(html).not.toContain('aria-label="Potency"')
    expect(html).not.toContain('aria-label="Resilient"')
    for (const rune of runes) {
      expect(html).toContain(rune)
      expect(html).not.toContain(`aria-label="Remove ${rune} rune"`)
    }
  }
  expect(JSON.stringify(armor)).toBe(original)
})

it('shows scaled armor runes in descriptions and exposes Keep Stone armor details', () => {
  const keepStone = item('Keep Stone Armor', 'Keep stone armor protects against spells.', { item_category: 'Armor' })
  const data = [...bastionEntries, keepStone]
  for (const [name, level, description] of [
    ['Highhelm Stronghold Bastion Plate', 5, '+1 moonweave bastion plate'],
    ['Highhelm Stronghold Bastion Plate', 11, '+2 resilient moonweave greater sunweave bastion plate'],
    ['Highhelm Stronghold Bastion Plate', 18, '+3 greater resilient major moonweave major sunweave greater fortification bastion plate'],
    ['Highhelm Stronghold Bastion Plate', 20, '+3 major resilient major moonweave major sunweave greater fortification bastion plate'],
    ['Bastion Plate of the Inheritor', 1, 'This is bastion plate.'],
    ['Bastion Plate of the Inheritor', 20, '+3 major resilient major moonweave major sunweave greater fortification greater advancing bastion plate'],
    ['Immortal Bastion Plate', 20, '+3 major resilient major moonweave major sunweave greater advancing greater fortification bastion plate'],
  ] as const) {
    const c = { ...character, level, armors: [owned(name)] }
    const html = renderToStaticMarkup(<ArmorList c={c} entries={data} save={() => {}} part="armor" />)
    expect(html).toContain(description)
    if (name.startsWith('Highhelm')) {
      expect(html).toContain('>Keep Stone</button>')
      expect(html).toContain('Keep stone armor protects against spells.')
      expect(html).not.toContain('aria-label="Remove Keep Stone material"')
    }
  }
  expect(bastionEntries[1].description).toContain('+2 resilient fortification bastion plate')
})

it('counts Immortal Bastion automatic runes against its property rune slots', () => {
  const render = (level: number) => renderToStaticMarkup(<ArmorList c={{ ...character, level, armors: [owned('Immortal Bastion Plate')] }}
    entries={bastionEntries} save={() => {}} part="armor" />)
  expect(render(18)).not.toContain('aria-label="Add property rune"')
  expect(render(18)).toContain('aria-haspopup="dialog">Moonweave (Major)</button>')
  expect(render(18)).not.toContain('aria-haspopup="dialog">Moonweave (Major) *</button>')
})

it('scales Inheritor fundamentals and property runes at each progression boundary', () => {
  const armor = { ...owned('Bastion Plate of the Inheritor'), potency: 3, resilient: 3,
    material: 'Duskwood' as const, runes: ['Moonweave (Major)', 'Fortification (Greater)', 'Shadow'] }
  const original = JSON.stringify(armor)
  const cases: [number, number, number, string[]][] = [
    [1, 0, 0, []], [4, 0, 0, []], [5, 1, 0, ['Moonweave']],
    [7, 1, 0, ['Moonweave', 'Sunweave']], [8, 1, 1, ['Moonweave', 'Sunweave']],
    [9, 1, 1, ['Moonweave', 'Sunweave', 'Advancing']],
    [11, 2, 1, ['Moonweave', 'Sunweave (Greater)', 'Advancing']],
    [12, 2, 1, ['Moonweave', 'Sunweave (Greater)', 'Fortification', 'Advancing']],
    [13, 2, 1, ['Moonweave (Greater)', 'Sunweave (Greater)', 'Fortification', 'Advancing']],
    [14, 2, 2, ['Moonweave (Greater)', 'Sunweave (Greater)', 'Fortification', 'Advancing']],
    [16, 2, 2, ['Moonweave (Greater)', 'Sunweave (Greater)', 'Fortification', 'Advancing (Greater)']],
    [17, 2, 2, ['Moonweave (Major)', 'Sunweave (Greater)', 'Fortification', 'Advancing (Greater)']],
    [18, 3, 2, ['Moonweave (Major)', 'Sunweave (Major)', 'Fortification (Greater)', 'Advancing (Greater)']],
    [20, 3, 3, ['Moonweave (Major)', 'Sunweave (Major)', 'Fortification (Greater)', 'Advancing (Greater)']],
  ]
  for (const [level, potency, resilient, automatic] of cases) {
    const c = { ...character, level, armors: [armor] }
    const effective = effectiveArmor(c, bastionEntries, armor)
    const available = Math.max(0, (potency ? potency + 1 : 0) - automatic.length)
    expect(effective).toMatchObject({ potency, resilient, material: 'Orichalcum',
      runes: [...(available ? ['Shadow'] : []), ...automatic] })
    expect(armorEntry(c, bastionEntries, armor.name)?.data).toMatchObject({
      bulk: level >= 12 ? 6 : 5, strength: level >= 12 ? 5 : 4,
    })
    expect(armorSaveBonus(c, bastionEntries)).toBe(resilient)
    const html = renderToStaticMarkup(<ArmorList c={c} entries={bastionEntries} save={() => {}} part="armor" />)
    expect(html).not.toContain('Material: Orichalcum')
    expect(html).not.toContain('aria-label="Potency"')
    expect(html).not.toContain('aria-label="Resilient"')
    for (const rune of automatic) {
      expect(html).toContain(rune)
      expect(html).not.toContain(`aria-label="Remove ${rune} rune"`)
    }
    if (level >= 12) expect(html).not.toContain('aria-label="Add property rune"')
  }
  expect(JSON.stringify(armor)).toBe(original)
})

it('preserves dormant Inheritor runes and fundamentals when changing armor settings', () => {
  const armor = { ...owned('Bastion Plate of the Inheritor'), potency: 2, resilient: 1,
    material: 'Duskwood' as const, runes: ['Moonweave (Major)', 'Shadow', 'Slick'] }
  const c = { ...character, level: 20, armors: [armor, { ...owned('Leather Armor'), worn: false }] }
  let patch: Partial<Character> = {}
  const tree = ArmorList({ c, entries: bastionEntries, save: change => { patch = change }, part: 'armor' })
  const find = (node: ReactNode): (() => void) | undefined => {
    let result: (() => void) | undefined
    Children.forEach(node, child => {
      if (result || !isValidElement<{ children?: ReactNode; 'aria-label'?: string; onChange?: typeof result }>(child)) return
      if (child.type === 'button' && child.props.children === 'Wear') result = (child.props as { onClick?: typeof result }).onClick
      else result = find(child.props.children)
    })
    return result
  }
  find(tree)!()
  expect(patch.armors?.[0]).toMatchObject({ potency: 2, resilient: 1, material: 'Duskwood',
    runes: expect.arrayContaining(armor.runes) })
  expect(effectiveArmor({ ...c, level: 5 }, bastionEntries, patch.armors![0]).runes).toEqual(['Shadow', 'Moonweave'])
})

it('applies Highhelm piercing specialization only while armor benefits apply', () => {
  const data = [...bastionEntries, bastionFighter, plateGroup, armorExpertise]
  const armor = owned('Highhelm Stronghold Bastion Plate')
  const c = { ...character, className: 'Fighter', armors: [armor] }
  expect(resistances(c, data)).toEqual(expect.arrayContaining([
    expect.objectContaining({ damage: 'Slashing', value: 5 }),
    expect.objectContaining({ damage: 'Piercing', value: 5, source: armor.name }),
  ]))
  const wall = { ...c, armors: [{ ...armor, strongholdWallActive: true }] }
  expect(wornArmor(wall, data)).toBeUndefined()
  expect(resistances(wall, data).some(resistance => resistance.source === armor.name)).toBe(false)
  expect(armorClass(wall, data)).toBeLessThan(armorClass(c, data))
  expect(resistances({ ...c, className: undefined }, data).some(resistance => resistance.source === armor.name)).toBe(false)
})

it('calculates conditional melee AC without stacking circumstance bonuses', () => {
  const data = [...bastionEntries, bastionFighter]
  const armor = { ...owned('Immortal Bastion Plate'), entrenchMeleeActive: true }
  const c = { ...character, className: 'Fighter', armors: [armor], shield: { id: 'shield', name: 'Shield', hardness: 5,
    hp: 20, damage: 0, raised: true } }
  const ac = armorClassBreakdown(c, data)
  expect(ac.notes).toContain(`Entrench Melee: AC ${ac.total} against melee attacks (+2 circumstance; circumstance bonuses do not stack).`)
  expect(armorClassBreakdown({ ...c, armors: [{ ...armor, worn: false }, otherArmor] }, data).notes?.join(' ')).not.toContain('Entrench Melee')
})

it('shows Inheritor Diplomacy only with its white cloak and grants melee protection when red', () => {
  const data = [...bastionEntries, bastionFighter]
  const armor = owned('Bastion Plate of the Inheritor')
  const c = { ...character, className: 'Fighter', armors: [armor] }
  const render = (value: Character) => renderToStaticMarkup(<SkillsSection c={value} entries={data} save={() => {}} />)
  expect(render(c)).toContain('to Make an Impression against targets without enmity toward Iomedae')
  const entry = armorEntry(c, data, armor.name)!
  expect(entry.traits).not.toContain('Entrench')
  expect(namedArmorAbilities(entry).find(ability => ability.name === 'Red Cloak of the Inheritor')?.actions).toBe('Single Action')
  const markup = renderToStaticMarkup(<ArmorList c={c} entries={data} save={() => {}} part="armor" />)
  expect(markup).toContain('aria-label="Activate Red Cloak of the Inheritor"')
  expect(markup).not.toContain('Entrench')
  expect(armorClassBreakdown({ ...c, armors: [{ ...armor, entrenchMeleeActive: true }] }, data).notes?.join(' '))
    .not.toContain('Entrench')
  const red = { ...c, armors: [{ ...armor, inheritorCloakRed: true }] }
  expect(render(red)).not.toContain('to Make an Impression against targets without enmity toward Iomedae')
  expect(armorClassBreakdown(red, data).notes?.join(' ')).toContain('against melee attacks (+1 circumstance')
  expect(armorClassBreakdown(red, data).notes?.join(' ')).toContain('Red Cloak of the Inheritor: AC')
  expect(armorClassBreakdown(red, data).notes?.join(' ')).not.toContain('Entrench')
  expect(render({ ...c, armors: [{ ...armor, worn: false }, otherArmor] })).not.toContain('to Make an Impression against targets')
})

it('tracks armor activations independently and restores armor when the wall is dismissed', () => {
  const data = [...bastionEntries, bastionFighter]
  let c: Character = { ...character, className: 'Fighter', armors: [owned('Highhelm Stronghold Bastion Plate')] }
  const props = () => {
    let result: ComponentProps<typeof NamedArmorAbilities> | undefined
    const visit = (node: ReactNode) => Children.forEach(node, child => {
      if (!isValidElement<{ children?: ReactNode }>(child)) return
      if (child.type === NamedArmorAbilities) result = child.props as ComponentProps<typeof NamedArmorAbilities>
      else visit(child.props.children)
    })
    visit(ArmorList({ c, entries: data, save: patch => { c = { ...c, ...patch } }, part: 'armor' }))
    return result!
  }
  props().activations!['Activation 1'].toggle()
  expect(c.armors?.[0]).toMatchObject({ worn: false, strongholdWallActive: true, strongholdWallUsed: true })
  expect(wornArmor(c, data)).toBeUndefined()
  const wall = c
  let pick: ((entry: ContentEntry) => void) | undefined
  const findPicker = (node: ReactNode) => Children.forEach(node, child => {
    if (!isValidElement<{ children?: ReactNode; label?: string; onPick?: (entry: ContentEntry) => void }>(child)) return
    if (child.props.label === 'Change Armor') pick = child.props.onPick
    else findPicker(child.props.children)
  })
  findPicker(ArmorList({ c, entries: data, save: patch => { c = { ...c, ...patch } }, part: 'armor' }))
  pick!(armorEntry(c, data, 'Highhelm Stronghold Bastion Plate')!)
  expect(c.armors?.[0]).toMatchObject({ worn: true, strongholdWallActive: false, strongholdWallUsed: true })
  c = wall
  props().activations!['Activation 1'].toggle()
  expect(c.armors?.[0]).toMatchObject({ worn: true, strongholdWallActive: false, strongholdWallUsed: true })
  expect(props().activations!['Activation 1'].disabled).toBe(true)

  c = { ...c, armors: [owned('Immortal Bastion Plate')] }
  props().activations!['Activation 1'].toggle()
  expect(props().activations!['Activation 2'].disabled).toBe(false)
  props().activations!['Activation 2'].toggle()
  expect(c.armors?.[0]).toMatchObject({ immortalSurvivalUsed: true, immortalConditionUsed: true })
})

it('shows active Immortal Bastion temporary HP beside HP without stacking grants', () => {
  const data = [...bastionEntries, bastionFighter]
  const armor = { ...owned('Immortal Bastion Plate'), entrenchMeleeActive: true }
  const c = { ...character, className: 'Fighter', armors: [armor] }
  const render = (value: Character) => renderToStaticMarkup(<SkillsSection c={value} entries={data} save={() => {}} part="defense" />)
  expect(temporaryHpGrant(c, data)?.value).toBe(10)
  expect(render(c)).toMatch(/<small>Hit Points<\/small><b>\d+\+10/)
  expect(render(c)).not.toContain('Temporary HP granted')
  const survival = { ...c, armors: [{ ...armor, immortalSurvivalActive: true }] }
  expect(temporaryHpGrant(survival, data)?.value).toBe(100)
  expect(render(survival)).toMatch(/<small>Hit Points<\/small><b>\d+\+100/)
  expect(render(survival)).not.toContain('Temporary HP granted')
  expect(temporaryHpGrant({ ...survival, armors: [{ ...armor, worn: false, immortalSurvivalActive: true }, otherArmor] }, data)).toBeUndefined()
  expect(temporaryHpGrant({ ...c, armors: [{ ...armor, entrenchMeleeActive: false }] }, data)).toBeUndefined()
})

it('scales Ancestral Embrace weave runes and its worn Sunweave Perception bonus', () => {
  const c = { ...character, armors: [owned(ancestralArmorName)] }
  expect(effectiveArmor(c, entries, c.armors[0]).runes).toEqual(['Moonweave (Major)', 'Sunweave (Major)', 'Invisibility'])
  expect(perceptionItemBonus(c, entries)).toBe(3)
  expect(perceptionItemBonus({ ...c, armors: [{ ...c.armors[0], worn: false }, otherArmor] }, entries)).toBe(0)
  const html = renderToStaticMarkup(<ArmorList c={c} entries={entries} save={() => {}} part="armor" />)
  expect(html).toContain('>Ancestral Embrace Leather Armor (Invested)</button>')
  expect(html).not.toContain('Potency <b>+4</b>')
  expect(html).not.toContain('Resilient <b>Major</b>')
  expect(html).toContain('major resilient major moonweave major sunweave invisibility leather armor grants negative resistance 25')
  expect(html).not.toContain('<summary>Summary')
  expect(html).toContain('<summary>Ancestry Feat')
  expect(html).toContain('Moonweave (Major)')
  expect(html).toContain('Sunweave (Major)')
  expect(html).toContain('Invisibility')
  expect(html).not.toContain('Fortification')
  expect(html).not.toContain('aria-label="Remove Moonweave (Major) rune"')
  expect(html).not.toContain('aria-label="Remove Sunweave (Major) rune"')
  expect(c.armors[0].name).toBe(ancestralArmorName)
  expect(c.armors[0].runes).toEqual([])
})

it('activates and dismisses the armor avatar with its battle form and specific attacks', () => {
  const c = { ...character, armors: [owned(ancestralArmorName)], activeSpells: ['Pest Form'] }
  let patch: Partial<Character> = {}
  const armorTree = ArmorList({ c, entries, save: change => { patch = change }, part: 'armor' })
  const findAbilities = (node: ReactNode): ComponentProps<typeof NamedArmorAbilities> | undefined => {
    let result: ComponentProps<typeof NamedArmorAbilities> | undefined
    Children.forEach(node, child => {
      if (result || !isValidElement<{ children?: ReactNode }>(child)) return
      if (child.type === NamedArmorAbilities) result = child.props as ComponentProps<typeof NamedArmorAbilities>
      else result = findAbilities(child.props.children)
    })
    return result
  }
  const tree = NamedArmorAbilities(findAbilities(armorTree)!)
  const findButton = (node: ReactNode): (() => void) | undefined => {
    let result: (() => void) | undefined
    Children.forEach(node, child => {
      if (result || !isValidElement<{ children?: ReactNode; 'aria-label'?: string; onClick?: (event: { preventDefault: () => void; stopPropagation: () => void }) => void }>(child)) return
      if (child.props['aria-label'] === 'Activate Ancestral Embrace Avatar')
        result = () => child.props.onClick?.({ preventDefault: () => {}, stopPropagation: () => {} })
      else result = findButton(child.props.children)
    })
    return result
  }
  findButton(tree)!()
  expect(patch.activeSpells).toEqual([ANCESTRAL_AVATAR])
  const transformed = { ...c, ...patch }
  expect(transformed.activeSpells).toEqual([ANCESTRAL_AVATAR])
  expect(activeBattleForm(transformed, entries)).toMatchObject({ size: 'Huge', ac: 45, temporaryHp: 30, attack: 33, athletics: 35,
    note: 'Air walk; ignore difficult terrain and greater difficult terrain.' })
  expect(temporaryHpGrant(transformed, entries)?.value).toBe(30)
  expect(armorClass(transformed, entries)).toBe(45)
  expect(movementSpeeds(transformed, entries)[0].feet).toBe(70)
  const attacks = ownedWeapons(transformed, entries)
  expect(attacks.map(a => a.name)).toEqual(['Avatar Spear', 'Avatar Blowgun'])
  expect(weaponAttack(transformed, entries, attacks[0])).toMatchObject({ attack: 33, damage: '6d6+6 piercing', reach: 15, thrownRange: 50 })
  expect(weaponAttack(transformed, entries, attacks[1])).toMatchObject({ attack: 33, damage: '1d6+3 piercing', range: 120,
    additionalDamage: expect.arrayContaining([expect.objectContaining({ value: '5d6 poison' })]) })
  expect(renderToStaticMarkup(<WeaponList c={transformed} entries={entries} save={() => {}} displayOnly />)).toContain('5d6 Poison')
  expect(activeBattleForm({ ...transformed, ...spellActiveChange(transformed, ANCESTRAL_AVATAR, false) }, entries)).toBeUndefined()
  expect(activeBattleForm({ ...transformed, armors: [{ ...c.armors[0], worn: false }, otherArmor] }, entries)).toBeUndefined()
})

it('shows ordinary armor descriptions without a Summary toggle', () => {
  const described = { ...leather, description: 'Flexible leather armor.' }
  const c = { ...character, armors: [owned(described.name)] }
  const html = renderToStaticMarkup(<ArmorList c={c} entries={[described]} save={() => {}} part="armor" />)
  expect(html).toContain('<small>Flexible leather armor.</small>')
  expect(html).not.toContain('<summary>Summary</summary>')
})

it('derives named armor bases, fundamental runes, elven construction, and immutable source metadata', () => {
  const before = JSON.stringify(entries)
  expect(gearPickerEntries(entries, 'armor').filter(entry => entry.data.named_armor).map(entry => entry.name))
    .toEqual(['Ancestral Embrace Leather Armor', artifact.name])
  expect(armorEntry(character, entries, ancestralArmorName)?.data).toMatchObject({
    ac: 1, dex_cap: 4, named_armor_potency: 4, named_armor_resilient: 3,
    named_armor_rune_limit: 3, url: embrace.data.url, price: '',
  })

  expect(effectiveArmor(character, entries, owned(ancestralArmorName))).toMatchObject({ potency: 4, resilient: 3 })
  const upgraded = { ...owned(artifact.name), potency: 4, runes: ['Shadow', 'Fortification (Greater)'] }
  expect(effectiveArmor(character, entries, upgraded)).toMatchObject({
    potency: 4, resilient: 3, runes: ['Fortification (Greater)', 'Moonweave (Major)', 'Sunweave (Major)'],
  })
  const generated = armorEntry(character, entries, artifact.name)!
  expect(generated.data).toMatchObject({ ac: 2, dex_cap: 3, check_penalty: 0, strength: 2, bulk: 1.1 })
  expect(generated.traits).toContain('Flexible')
  expect(generated.traits).not.toContain('Noisy')
  expect(JSON.stringify(entries)).toBe(before)
  expect(upgraded.runes).toEqual(['Shadow', 'Fortification (Greater)'])
})

it('builds a Fortress Shield variant that retains Scale of Igroon effects and adds its profile', () => {
  const variant = makeNamedShieldEntry(entries, SCALE_OF_IGROON_FORTRESS)!
  expect(variant).toMatchObject({ name: SCALE_OF_IGROON_FORTRESS, kind: 'shield',
    data: { ac: 3, bulk: 5, speed_penalty: -10, hardness: 20, hp: 160, bt: 80, named_shield_fortress: true } })
  expect(variant.description).toContain('Fortress Shield profile')
  const shield: OwnedShield = { id: variant.id, name: variant.name, hardness: 20, hp: 160, damage: 0,
    equipped: true, raised: true, takingCover: true }
  const c = { ...character, shield }
  expect(shieldAcBonus(c, entries)).toBe(4)
  expect(shieldAcBonus({ ...c, shield: { ...shield, raised: false } }, entries)).toBe(3)
  expect(speedBonuses(c, entries)).toContainEqual({ source: 'Fortress Shield', feet: -10 })
  const markup = renderToStaticMarkup(<ArmorList c={c} entries={entries} save={() => {}} part="shield" />)
  expect(markup).toContain('aria-label="Taking Cover behind Fortress Shield"')
  expect(markup).toContain('Take Cover (+1 AC)')
  expect(markup).toContain('>Scale of Igroon Fortress Shield (Invested)</button>')
  const legacy = { ...c, shield: { ...shield, name: 'Scale of Igroon (Fortress Shield)' } }
  expect(makeNamedShieldEntry(entries, legacy.shield.name)?.name).toBe(SCALE_OF_IGROON_FORTRESS)
  expect(speedBonuses(legacy, entries)).toContainEqual({ source: 'Fortress Shield', feet: -10 })
  expect(renderToStaticMarkup(<ArmorList c={legacy} entries={entries} save={() => {}} part="shield" />))
    .toContain('>Scale of Igroon Fortress Shield (Invested)</button>')
})

it('names and alphabetizes Scale of Igroon activations for every shield variant', () => {
  const klar: ContentEntry = { ...fortressShield, id: 'klar', name: 'Klar' }
  const catalog = [...entries, klar]
  for (const name of ['Scale of Igroon', SCALE_OF_IGROON_FORTRESS, SCALE_OF_IGROON_KLAR]) {
    const entry = makeNamedShieldEntry(catalog, name)!
    const abilities = namedArmorAbilities(entry)
    expect(abilities.map(ability => ability.name)).toEqual([
      'Destruction', 'Reflect Energy', 'Reflect Light', 'Refract Light', 'Summary',
    ])
    expect(abilities.find(ability => ability.name === 'Reflect Light')?.paragraphs.join(' ')).toContain('blinded')
    expect(abilities.find(ability => ability.name === 'Refract Light')?.paragraphs.join(' ')).toContain('Stealth')
    expect(abilities.find(ability => ability.name === 'Reflect Energy')?.actions).toBe('Free Action')
    const markup = renderToStaticMarkup(<NamedArmorAbilities entry={entry} />)
    const headings = abilities.map(ability => markup.indexOf(`<summary>${ability.name}`))
    expect(headings.every(index => index >= 0)).toBe(true)
    expect(headings).toEqual([...headings].sort((a, b) => a - b))
  }
})

it('builds a Klar variant with its integrated slashing or piercing weapon', () => {
  const klar: ContentEntry = { ...fortressShield, id: 'klar', name: 'Klar',
    traits: ['Integrated 1d6 S (Versatile P)'], data: { ac: 1, bulk: 1, hands: 1 } }
  const catalog = [...entries, klar]
  const variant = makeNamedShieldEntry(catalog, SCALE_OF_IGROON_KLAR)!
  expect(variant).toMatchObject({ name: SCALE_OF_IGROON_KLAR, data: { ac: 1, bulk: 1, hardness: 10, hp: 118, bt: 59 } })
  expect(gearPickerEntries(catalog, 'shield').map(entry => entry.name)).not.toContain(SCALE_OF_IGROON_KLAR)
  const owned: OwnedShield = { id: variant.id, name: variant.name, hardness: 20, hp: 160, damage: 0, equipped: true, raised: true }
  const c = { ...character, shield: owned }
  expect(shieldAcBonus(c, catalog)).toBe(1)
  expect(shieldStats(owned, c, catalog)).toMatchObject({ hardness: 10, hp: 118 })
  const blade = ownedWeapons(c, catalog).find(weapon => weapon.name === 'Klar Blade')!
  expect(blade.attachedTo).toBe(owned.id)
  for (const [level, runes] of [
    [4, []], [5, ['Cunning']], [7, ['Cunning', 'Wounding']],
    [9, ['Cunning', 'Wounding', 'Grievous']], [16, ['Cunning', 'Wounding', 'Grievous', 'Bloodthirsty']],
  ] as const) {
    expect(effectiveWeapon({ ...c, level }, catalog, blade).runes).toEqual(runes)
  }
  expect(weaponAttack(c, catalog, blade)).toMatchObject({ traits: expect.arrayContaining(['Versatile P']) })
  expect(weaponAttack(c, catalog, blade).damage).toMatch(/slashing/i)
  const shieldMarkup = renderToStaticMarkup(<ArmorList c={c} entries={catalog} save={() => {}} part="shield" />)
  expect(shieldMarkup).not.toContain('Attached weapon')
  expect(shieldMarkup).not.toContain('aria-label="Recover 4 HP (start of wielder’s turn)"')
  expect(shieldMarkup).toContain('>Scale of Igroon Klar (Invested)</button>')
  expect(shieldMarkup).toContain('Hardness 10; Broken Threshold 59')
  expect(shieldMarkup).not.toContain('Shield material')
  expect(shieldMarkup).not.toContain('Hardness 20, HP 160, BT 80')
  const legacy = { ...c, shield: { ...owned, name: 'Scale of Igroon (Klar)' } }
  expect(makeNamedShieldEntry(catalog, legacy.shield.name)?.name).toBe(SCALE_OF_IGROON_KLAR)
  expect(shieldStats(legacy.shield, legacy, [])).toMatchObject({ hardness: 10, hp: 118 })
  expect(ownedWeapons(legacy, catalog).some(weapon => weapon.name === 'Klar Blade')).toBe(true)
  expect(effectiveWeapon(legacy, catalog, ownedWeapons(legacy, catalog).find(weapon => weapon.name === 'Klar Blade')!).material).toBe('Bone')
  expect(renderToStaticMarkup(<ArmorList c={legacy} entries={catalog} save={() => {}} part="shield" />))
    .toContain('>Scale of Igroon Klar (Invested)</button>')
  const weaponMarkup = renderToStaticMarkup(<WeaponList c={c} entries={catalog} save={() => {}} />)
  expect(weaponMarkup).toContain('Klar Blade')
  expect(weaponMarkup).toContain('Granted by Scale of Igroon')
})

it('replaces the Scale Klar blade Wounding grant with Shoving for Bloodragers', () => {
  const shield: OwnedShield = { id: 'scale-klar', name: SCALE_OF_IGROON_KLAR, hardness: 10, hp: 118, damage: 0,
    equipped: true, raised: false, attachedWeapon: { id: 'blade', name: 'Klar Blade', potency: 0, striking: 0, runes: [] } }
  const c: Character = { ...character, className: 'Barbarian', subclass: 'Bloodrager', feats: [], shield }
  const blade = ownedWeapons(c, entries).find(weapon => weapon.name === 'Klar Blade')!
  expect(effectiveWeapon({ ...c, level: 6 }, entries, blade).runes).toEqual(['Cunning'])
  expect(effectiveWeapon({ ...c, level: 7 }, entries, blade).runes).toEqual(['Cunning', 'Shoving'])
  expect(effectiveWeapon({ ...c, level: 16 }, entries, blade).runes)
    .toEqual(['Cunning', 'Shoving', 'Grievous', 'Bloodthirsty'])
  const dedication: Character = { ...c, level: 7, subclass: 'Fury',
    feats: [{ name: 'Bloodrager Dedication', type: 'Archetype Feat', level: 2 }] }
  expect(effectiveWeapon(dedication, entries, blade).runes).toEqual(['Cunning', 'Shoving'])
  const saved = { ...blade, runes: ['Wounding', 'Shoving'] }
  expect(effectiveWeapon({ ...c, level: 7 }, entries, saved).runes).toEqual(['Wounding', 'Cunning', 'Shoving'])
  expect(saved.runes).toEqual(['Wounding', 'Shoving'])
})

it('automatically applies Great Shield Mastery while eligible shields are raised', () => {
  const feat = { name: 'Great Shield Mastery', type: 'Class Feat', level: 20 }
  const tower: ContentEntry = { ...fortressShield, id: 'tower', name: 'Tower Shield', data: { ac: 2 } }
  const other: ContentEntry = { ...tower, id: 'other', name: 'Custom Cover Shield',
    description: 'Take Cover behind this shield to gain a +5 circumstance bonus to AC.' }
  const ordinary: ContentEntry = { ...tower, id: 'ordinary', name: 'Steel Shield' }
  const allEntries = [...entries, tower, other, ordinary]
  for (const [name, base, cover] of [[tower.name, 2, 4], [fortressShield.name, 3, 4],
    [SCALE_OF_IGROON_FORTRESS, 3, 4], [other.name, 2, 5], [ordinary.name, 2, 2]] as const) {
    const shield: OwnedShield = { id: name, name, hardness: 6, hp: 24, damage: 0, equipped: true, raised: true }
    const c = { ...character, shield, feats: [feat] }
    expect(shieldAcBonus(c, allEntries)).toBe(cover)
    expect(shieldAcBonus({ ...c, shield: { ...shield, raised: false } }, allEntries)).toBe(base)
    expect(shieldAcBonus({ ...c, feats: [] }, allEntries)).toBe(base)
    expect(shieldAcBonus({ ...c, level: 19 }, allEntries)).toBe(base)
    expect(armorClass(c, allEntries) - armorClass({ ...c, shield: { ...shield, raised: false } }, allEntries)).toBe(cover)
  }
  const c = { ...character, shield: { ...shield, name: SCALE_OF_IGROON_FORTRESS, raised: true }, feats: [feat] }
  expect(renderToStaticMarkup(<ArmorList c={c} entries={allEntries} save={() => {}} part="shield" />))
    .not.toContain('aria-label="Taking Cover behind Fortress Shield"')
})

it('applies passive armor defenses only while worn, including legacy equipment-only saves', () => {
  for (const [name, damage, value, resilient] of [[ancestralArmorName, 'Negative', 25, 3], [artifact.name, 'Poison', 15, 3]] as const) {
    const c = { ...character, armors: [owned(name)], equipment: [{ name, qty: 1 }] }
    expect(resistances(c, entries)).toEqual([{ damage, value, source: name }])
    expect(resistances({ ...c, armors: [{ ...owned(name), worn: false }, otherArmor] }, entries)).toEqual([])
    expect(armorSaveBonus(c, entries)).toBe(resilient)
    expect(savingThrowBreakdown(c, entries, 'Fortitude').parts.find(part => part.label.includes('resilient'))?.value).toBe(resilient)
    const legacy = { ...character, equipment: [{ name, qty: 1 }] }
    expect(ownedArmors(legacy, entries)[0]).toMatchObject({ name, worn: true, resilient })
    expect(resistances(legacy, entries)).toEqual([{ damage, value, source: name }])
    expect(armorClass(legacy, entries)).toBe(armorClass(c, entries))
  }
  const legacy = { ...character, equipment: [{ name: artifact.name, qty: 1 }, { name: embrace.name, qty: 1 }] }
  expect(ownedArmors(legacy, entries).map(armor => armor.name)).toContain(ancestralArmorName)
})

it('keeps situational effects manual and exposes source activations in expandable armor, shield, and mask details', () => {
  const c = { ...character, armors: [owned(ancestralArmorName), { ...owned(artifact.name), worn: false }], shield }
  const html = renderToStaticMarkup(<ArmorList c={c} entries={entries} save={() => {}} />)
  expect(html).not.toContain('Potency <b>+4</b>')
  expect(html).toContain('Built into Slithermaw')
  expect(html).not.toContain('High-grade dawnsilver elven chain')
  expect(html).toContain('<summary>Calistria’s Sting ')
  expect(html).toContain('<summary>Purge Toxins ')
  expect(html).toContain('Counteract rank 9th')
  expect(html).not.toContain('additional +1 item bonus only on saves versus poison')
  expect(html).not.toContain('tracked manually')
  expect(html).toContain('Hardness 20; Broken Threshold 80')
  expect(html).not.toContain('aria-label="Recover 4 HP (start of wielder’s turn)"')
  expect(namedArmorAbilities(armorEntry(c, entries, ancestralArmorName)).map(ability => ability.actions))
    .toEqual([undefined, 'Free Action', 'Two Actions', 'Free Action', undefined])
  const maskHtml = renderToStaticMarkup(<NamedArmorAbilities entry={mask} />)
  expect(maskHtml).not.toContain('Concealment applies only while wearing the mask in a jungle, not everywhere')
  expect(maskHtml).toContain('once per hour')
  expect(maskHtml).toContain('rounded up')
  expect(maskHtml).toContain('aria-label="Single Action"')
  expect(gearPickerEntries(entries, 'armor').some(entry => entry.name === mask.name)).toBe(false)
  expect(gearPickerEntries(entries, 'shield').some(entry => entry.name === scale.name)).toBe(true)
})

it('makes Calistria’s Sting rollable on both Slithermaw armors', () => {
  for (const name of [artifact.name]) {
    const html = renderToStaticMarkup(<ArmorList c={{ ...character, armors: [owned(name)] }}
      entries={entries} save={() => {}} part="armor" />)
    expect(html).toContain('aria-label="Roll Calistria’s Sting: Persistent poison"')
    expect(html).toContain('Reaction; Persistent poison: 7d6 persistent poison')
  }
})

it('uses source shield durability and preserves saved base stats without material or rune upgrades', () => {
  expect(shieldStats(shield, character, entries)).toMatchObject({ hardness: 20, hp: 160 })
  expect(shieldStats({ ...shield, hardness: 25, hp: 200 }, character, entries)).toMatchObject({ hardness: 25, hp: 200 })
  expect(shieldStats({ ...shield, material: { name: 'Custom material', hardness: 50, hp: 500 },
    reinforcingRune: 'Supreme' }, character, entries)).toMatchObject({ hardness: 20, hp: 160 })
  expect(shieldMaterialOptions(entries, shield, character.systems)).toEqual([])
  expect(shieldEntry(entries, scale.name)?.data.url).toBe(scale.data.url)
  expect(armorSaveBonus({ ...character, shield }, entries)).toBe(0)
  expect(resistances({ ...character, shield, equipment: [{ name: mask.name, qty: 1 }] }, entries)).toEqual([])
  expect(makeNamedArmorEntries([embrace], [])).toEqual([])
  expect(makeNamedArmorEntries([chain, artifact], [{ name: 'Fortification (Greater)' }])).toEqual([])
  expect(makeNamedArmorEntries([chain, elven, artifact], [{ name: 'Fortification' }])[0].data.named_armor_runes)
    .toBe('Fortification (Greater)')
  expect(makeNamedShieldEntry([{ ...scale, description: 'Unavailable rules.' }], scale.name)).toBeUndefined()
})

it('keeps only Ancestral Embrace Leather Armor', () => {
  const armors = makeNamedArmorEntries(entries, [fortification, greaterFortification])
  expect(armors.filter(a => a.name.includes('Ancestral Embrace')).map(a => a.name))
    .toEqual(['Ancestral Embrace Leather Armor'])
  const leatherEmbrace = armors.find(a => a.name === ancestralArmorName)!
  expect(leatherEmbrace.data.named_armor_base).toBe('Leather Armor')
  expect(leatherEmbrace.traits).toContain('Artifact')
  expect(leatherEmbrace.data.named_armor_runes).toBe('')
  expect(leatherEmbrace.description).toMatch(/brightly colored/i)
  expect(leatherEmbrace.description).toMatch(/leather armor/i)
  const c = { ...character, armors: [{ ...owned(ancestralArmorName), material: 'Grisantian Hide' as const }] }
  const html = renderToStaticMarkup(<ArmorList c={c} entries={entries} save={() => {}} part="armor" />)
  expect(html).toContain(`>${ancestralArmorName} (Invested)</button>`)
  expect(effectiveArmor(c, entries, { ...c.armors[0], runes: ['Shadow', 'Acid Resistant'] }).runes)
    .toEqual(['Shadow', 'Moonweave (Major)', 'Sunweave (Major)', 'Invisibility'])
})

it('keeps generic Heavy Hide Armor but removes Ancestral Embrace hide variants', () => {
  const previous = getSettings()
  onTestFinished(() => updateSettings({ heavyHideArmor: previous.heavyHideArmor }))
  updateSettings({ heavyHideArmor: true })
  const heavyName = 'Ancestral Embrace Heavy Hide Armor'
  const choices = gearPickerEntries(entries, 'armor')
  expect(choices.find(item => item.name === 'Heavy Hide Armor')).toMatchObject({ source: 'homebrew',
    data: { armor_category: 'Heavy', armor_group: 'Leather', ac: 5, dex_cap: 1, check_penalty: -3, speed_penalty: -10, strength: 3, bulk: 3, price: 1300 } })
  expect(choices.some(item => item.name === 'Ancestral Embrace Hide Armor' || item.name === heavyName)).toBe(false)
  expect(armorEntry(character, entries, 'Ancestral Embrace Hide Armor')).toBeUndefined()
  expect(armorEntry(character, entries, heavyName)).toBeUndefined()
  updateSettings({ heavyHideArmor: false })
  expect(gearPickerEntries(entries, 'armor').some(item => item.name === heavyName || item.name === 'Heavy Hide Armor')).toBe(false)
})

it('adds named hide armors with automatic Grisantian Hide and property-rune progression', () => {
  const catalog = scalingHideCatalog()
  const armors = makeNamedArmorEntries(catalog, [])
  expect(armors.map(armor => armor.name).sort()).toEqual([...scalingHideArmorNames].sort())
  expect(gearPickerEntries(catalog, 'armor').filter(armor => scalingHideArmorNames.includes(armor.name))
    .map(armor => armor.name).sort()).toEqual([...scalingHideArmorNames].sort())
  for (const armor of armors) {
    expect(armor.data).toMatchObject({
      named_armor: true, named_armor_base: 'Hide Armor', named_armor_material: 'Grisantian Hide',
      automatic_fundamentals: true,
    })
  }
  const characterAt20 = { ...character, level: 20 }
  for (const [name, builtIn] of [
    ['Aurochs Hide Armor', []],
    ['Frost Furs Hide Armor', ['Energy-Resistant (Greater): Cold']],
    ['Ghoul Hide Armor', []],
    ['Onslaught Hide Armor', []],
    ['Troll Hide Armor', []],
    ['Trollhound Hide Armor', []],
    ['Wolfjaw Hide Armor', []],
    ['Zeto Geki Hide Armor', ['Energy-Resistant (Greater): Fire']],
  ] as const) {
    const armor = effectiveArmor(characterAt20, catalog, owned(name))
    expect(armor).toMatchObject({ material: 'Grisantian Hide (High-Grade)', potency: 3, resilient: 3 })
    expect(armor.runes).toEqual([...builtIn, 'Moonweave (Major)', 'Sunweave (Major)',
      ...(builtIn.length ? [] : ['Fortification (Greater)'])])
  }
  const trollHide = armors.find(armor => armor.name === 'Troll Hide Armor')!
  expect(scaledNamedArmorDescription(trollHide, effectiveArmor(characterAt20, catalog, owned(trollHide.name))))
    .toContain('This hide armor has +3 major resilient')
  const progression = [
    [4, 0, 0, []],
    [5, 1, 0, ['Moonweave']],
    [7, 1, 0, ['Moonweave', 'Sunweave']],
    [8, 1, 1, ['Moonweave', 'Sunweave']],
    [12, 2, 1, ['Moonweave', 'Sunweave (Greater)', 'Fortification']],
    [18, 3, 2, ['Moonweave (Major)', 'Sunweave (Major)', 'Fortification (Greater)']],
    [19, 3, 2, ['Moonweave (Major)', 'Sunweave (Major)', 'Fortification (Greater)']],
    [20, 3, 3, ['Moonweave (Major)', 'Sunweave (Major)', 'Fortification (Greater)']],
  ] as const
  for (const [level, potency, resilient, runes] of progression) {
    const armor = effectiveArmor({ ...character, level }, catalog, owned(trollHide.name))
    expect(armor).toMatchObject({ potency, resilient, runes,
      material: level >= 19 ? 'Grisantian Hide (High-Grade)' : 'Grisantian Hide (Standard-Grade)' })
  }
  expect(effectiveArmor({ ...character, level: 1 }, catalog, owned('Frost Furs Hide Armor')))
    .toMatchObject({ potency: 2, resilient: 2, runes: ['Cold Resistant'] })
})

it('hides material display for scaling hide armors without changing their material', () => {
  const catalog = scalingHideCatalog()
  for (const name of scalingHideArmorNames) {
    const armor = { ...owned(name), material: 'Duskwood' as const }
    const c = { ...character, level: 20, armors: [armor] }
    expect(effectiveArmor(c, catalog, armor).material).toBe('Grisantian Hide (High-Grade)')
    const markup = renderToStaticMarkup(<ArmorList c={c} entries={catalog} save={() => {}} part="armor" />)
    expect(markup).not.toContain('Material: Grisantian Hide')
    expect(markup).not.toContain('<span>Material</span>')
    expect(markup).not.toContain('aria-label="Armor material"')
    expect(armor.material).toBe('Duskwood')
  }
})

it.each([
  ['Frost Furs Hide Armor', 'Cold'],
  ['Zeto Geki Hide Armor', 'Fire'],
])('upgrades the built-in resistance on %s at level 12', (name, damage) => {
  const catalog = scalingHideCatalog()
  for (const [level, rune, value] of [
    [11, `${damage} Resistant`, 5],
    [12, `Energy-Resistant (Greater): ${damage}`, 10],
    [20, `Energy-Resistant (Greater): ${damage}`, 10],
  ] as const) {
    const armor = { ...owned(name), runes: [`${damage} Resistant`, `Energy-Resistant: ${damage}`] }
    const c = { ...character, level, armors: [armor] }
    const effective = effectiveArmor(c, catalog, armor)
    expect(effective.runes.filter(r => r.includes('Resistant'))).toEqual([rune])
    expect(resistances(c, catalog)).toContainEqual({ damage, value, source: `${rune} rune` })
  }
})

it('scales Grisantian leather armors and skips Invisibility when an armor has a built-in property rune', () => {
  const catalog = scalingGrisantianCatalog()
  const armors = makeNamedArmorEntries(catalog, propertyRunes(catalog, 'Armor'))
  expect([...new Set(armors.map(armor => armor.name))].sort()).toEqual([...scalingGrisantianArmorNames].sort())
  expect(gearPickerEntries(catalog, 'armor').filter(armor => scalingGrisantianArmorNames.includes(armor.name))
    .map(armor => armor.name).sort()).toEqual([...scalingGrisantianArmorNames].sort())
  for (const name of scalingGrisantianArmorNames) {
    expect(armors.find(armor => armor.name === name)?.data).toMatchObject({
      named_armor: true, named_armor_base: name === "Lion's Pelt (Chain Shirt)" ? 'Chain Shirt' : 'Leather Armor',
      named_armor_material: 'Grisantian Hide',
      automatic_fundamentals: true,
    })
  }
  const level20 = { ...character, level: 20 }
  const builtInRunes: Record<string, string[]> = {
    'Electric Eelskin': ['Slick (Greater)'],
    "Lion's Pelt": ['Raiment'],
    "Lion's Pelt (Chain Shirt)": ['Raiment'],
    'Scarab Cuirass': ['Deathless'],
    'Shadow Shroud': ['Shadow'],
  }
  for (const name of scalingGrisantianArmorNames) {
    const armor = effectiveArmor(level20, catalog, owned(name))
    const builtIn = builtInRunes[name] ?? []
    expect(armor).toMatchObject({ material: name === "Lion's Pelt (Chain Shirt)" ? 'Orichalcum' : 'Grisantian Hide (High-Grade)',
      potency: name === ancestralArmorName ? 4 : 3, resilient: 3 })
    expect(armor.runes).toEqual([...builtIn, 'Moonweave (Major)', 'Sunweave (Major)',
      ...(builtIn.length ? [] : ['Invisibility'])])
  }
  const craftingLeathers = armors.find(armor => armor.name === 'Crafting Leathers')!
  expect(scaledNamedArmorDescription(craftingLeathers,
    effectiveArmor(level20, catalog, owned(craftingLeathers.name)))).toContain('This armor has +3 major resilient')
  expect(effectiveArmor({ ...character, level: 7 }, catalog, owned('Ankhrav Carapace')).runes)
    .toEqual(['Moonweave', 'Sunweave'])
  expect(effectiveArmor({ ...character, level: 8 }, catalog, owned('Ankhrav Carapace')).runes)
    .toEqual(['Moonweave', 'Sunweave', 'Invisibility'])
  expect(effectiveArmor({ ...character, level: 8 }, catalog, owned('Electric Eelskin')).runes)
    .toEqual(['Slick (Greater)', 'Moonweave', 'Sunweave'])
  expect(effectiveArmor({ ...character, level: 18 }, catalog, owned('Ankhrav Carapace')).material)
    .toBe('Grisantian Hide (Standard-Grade)')
})

it('does not grant a hide-only ritual from removed Ancestral Embrace variants', () => {
  const ritual: ContentEntry = { ...leather, id: 'collective-memories', kind: 'ritual', name: 'Collective Memories', level: 7 }
  const catalog = [...entries, ritual]
  const c = { ...character, armors: [owned('Ancestral Embrace Hide Armor')], rituals: [] }
  expect(renderToStaticMarkup(<SpellsSection c={c} entries={catalog} save={() => {}} />)).not.toContain('<h5>Rituals ')
})

it('labels Ancestral Embrace activations for leather armor and its legacy alias', () => {
  for (const name of [ancestralArmorName, 'Ancestral Embrace']) {
    const entry = armorEntry(character, entries, name)!
    const abilities = namedArmorAbilities(entry)
    expect(abilities.map(ability => ability.name)).toEqual(['Summary', 'Ancestry Feat', 'Avatar', 'Collective Memories', 'Destruction'])
    expect(abilities.find(ability => ability.name === 'Ancestry Feat')?.actions).toBe('Free Action')
    expect(abilities.some(ability => ability.name === 'Activation 1')).toBe(false)
    const activation = abilities.find(ability => ability.name === 'Collective Memories')
    expect(activation?.actions).toBe('Free Action')
    expect(activation?.paragraphs.join(' ')).toContain('legend lore')
    expect(abilities.some(ability => ability.name === 'Activation 2')).toBe(false)
    expect(abilities.find(ability => ability.name === 'Avatar')?.actions).toBe('Two Actions')
    expect(abilities.some(ability => ability.name === 'Activation 3')).toBe(false)
    const markup = renderToStaticMarkup(<NamedArmorAbilities entry={entry} avatar={{ active: false, disabled: false, toggle: () => {} }} />)
    expect(markup).toContain('Collective Memories')
    expect(markup).toContain('aria-label="Activate Ancestral Embrace Avatar"')
  }
})

it.each([
  [11, ['Moonweave', 'Sunweave (Greater)', 'Invisibility']],
  [12, ['Moonweave', 'Sunweave (Greater)', 'Invisibility']],
  [17, ['Moonweave (Major)', 'Sunweave (Greater)', 'Invisibility']],
  [18, ['Moonweave (Major)', 'Sunweave (Major)', 'Invisibility']],
] as const)('scales Ancestral Embrace runes at level %i without changing saved runes', (level, runes) => {
  const armor = { ...owned(ancestralArmorName), runes: ['Shadow'] }
  const c = { ...character, level, armors: [armor] }
  const entry = armorEntry(c, entries, armor.name)!
  expect(entry.data).toMatchObject({ bulk: 1, strength: 0, named_armor_material: 'Grisantian Hide',
    automatic_property_runes: runes.join(';') })
  expect(effectiveArmor(c, entries, armor).runes)
    .toEqual(['Shadow', ...runes])
  expect(armor.runes).toEqual(['Shadow'])
})

it('preserves displaced saved runes when changing Ancestral Embrace while Fortification is active', () => {
  const armor = { ...owned(ancestralArmorName), runes: ['Shadow'] }
  const c = { ...character, armors: [armor, { ...owned('Leather Armor'), worn: false }] }
  let patch: Partial<Character> = {}
  const tree = ArmorList({ c, entries, save: change => { patch = change }, part: 'armor' })
  const find = (node: ReactNode): (() => void) | undefined => {
    let result: (() => void) | undefined
    Children.forEach(node, child => {
      if (result || !isValidElement<{ children?: ReactNode; 'aria-label'?: string; onChange?: typeof result }>(child)) return
      if (child.type === 'button' && child.props.children === 'Wear') result = (child.props as { onClick?: typeof result }).onClick
      else result = find(child.props.children)
    })
    return result
  }
  find(tree)!()
  expect(patch.armors?.[0].runes).toContain('Shadow')
  expect(patch.armors?.[0].runes).not.toContain('Fortification (Greater)')
  expect(effectiveArmor({ ...c, level: 11 }, entries, patch.armors![0]).runes).toContain('Shadow')
})

it("labels Slithermaw's Bane as an Elven Chain Shirt", () => {
  const generated =   armorEntry(character, entries, artifact.name)!
  expect(specificMagicItemName(generated)).toBe("Slithermaw's Bane Elven Chain Shirt")
    expect(specificMagicItemName(generated, generated.name, true)).toBe("Slithermaw's Bane Elven Chain Shirt")
})

it("shows Slithermaw's Bane and investment in the armor header", () => {
  for (const name of ["Slithermaw's Bane", "Slithermaw's Bane (Artifact)"]) {
    const c = { ...character, armors: [{ ...owned(name), potency: 1 }] }
    expect(armorHeaderLabel(c, [chain, elven, bane, artifact]))
      .toBe("Slithermaw's Bane Elven Chain Shirt (Invested)")
  }
})

it("scales Slithermaw's Bane Moonweave and Sunweave runes with character level", () => {
  const cases = [
    [1, []], [5, ['Moonweave']], [7, ['Moonweave', 'Sunweave']],
    [11, ['Moonweave', 'Sunweave (Greater)']],
    [13, ['Moonweave (Greater)', 'Sunweave (Greater)']],
    [17, ['Moonweave (Major)', 'Sunweave (Greater)']],
    [18, ['Moonweave (Major)', 'Sunweave (Major)']],
  ] as const
  for (const name of [artifact.name]) {
    for (const [level, runes] of cases) {
      const armor = owned(name)
      const effective = effectiveArmor({ ...character, level, armors: [armor] }, entries, armor)
      expect(effective.runes).toEqual([...(name === artifact.name ? ['Fortification (Greater)'] : []), ...runes])
    }
  }
})

it("caps Slithermaw's Bane at three property runes, including its built-in and granted runes", () => {
  const shadow = item('Shadow', '', { item_subcategory: 'Armor Property Runes', level: 5 })
  const catalog = [...entries, shadow]
  const armor = { ...owned(artifact.name), runes: ['Shadow'] }
  const high = { ...character, armors: [armor] }
  const effective = effectiveArmor(high, catalog, armor)
  expect(effective.material).toBe('Orichalcum')
  expect(effective.runes).toEqual(['Fortification (Greater)', 'Moonweave (Major)', 'Sunweave (Major)'])
  expect(armor.runes).toEqual(['Shadow'])
  const html = renderToStaticMarkup(<ArmorList c={high} entries={catalog} save={() => {}} part="armor" />)
  for (const rune of effective.runes) expect(html).toContain(`>${rune}</button>`)
  expect(html).not.toContain('aria-label="Add property rune"')
  expect(html).not.toContain('>Shadow</button>')
  const lower = { ...high, level: 5 }
  expect(effectiveArmor(lower, catalog, armor).runes).toEqual(['Fortification (Greater)', 'Shadow', 'Moonweave'])
  const available = renderToStaticMarkup(<ArmorList c={{ ...lower, armors: [owned(artifact.name)] }}
    entries={catalog} save={() => {}} part="armor" />)
  expect(available).toContain('aria-label="Add property rune"')
  expect(effectiveArmor(high, catalog, { ...armor, runes: ['Fortification', 'Shadow'] }).runes)
    .toEqual(effective.runes)
  let saved: Partial<Character> = {}
  const withOther = { ...high, armors: [armor, { ...owned('Leather Armor'), worn: false }] }
  const tree = ArmorList({ c: withOther, entries: catalog, save: patch => { saved = patch }, part: 'armor' })
  const findWear = (node: ReactNode): (() => void) | undefined => {
    let result: (() => void) | undefined
    Children.forEach(node, child => {
      if (!isValidElement<{ children?: ReactNode; onClick?: () => void }>(child)) return
      if (child.type === 'button' && child.props.children === 'Wear') result = child.props.onClick
      result ??= findWear(child.props.children)
    })
    return result
  }
  findWear(tree)!()
  expect(saved.armors?.find(item => item.id === armor.id)?.runes).toEqual(['Shadow'])
})

it("hides Speed, material, Potency, and Resilient fields for Slithermaw's Bane", () => {
  for (const name of [artifact.name]) {
    const html = renderToStaticMarkup(<ArmorList c={{ ...character, armors: [owned(name)] }}
      entries={entries} save={() => {}} part="armor" />)
    expect(html).not.toContain('<small>Speed</small>')
    expect(html).not.toContain('High-grade dawnsilver elven chain')
    expect(html).not.toContain('aria-label="Potency"')
    expect(html).not.toContain('aria-label="Resilient"')
  }
})

it("alphabetizes Slithermaw's Bane sections and puts its summary in a dropdown", () => {
  const abilities = namedArmorAbilities({ ...artifact, data: { ...artifact.data, named_armor: true } })
  expect(abilities.map(ability => ability.name)).toEqual(['Adaptation', "Calistria’s Sting", 'Purge Toxins', 'Senses', 'Summary'])
  expect(abilities.find(ability => ability.name === 'Senses')?.paragraphs)
    .toEqual(['Perception +34; precise low-light vision and hearing within 30 feet', 'Will +34'])
  const c = { ...character, armors: [{ ...owned(artifact.name), worn: false }] }
  const html = renderToStaticMarkup(<ArmorList c={c} entries={entries} save={() => {}} part="armor" />)
  expect(html).toContain('<summary>Summary ')
  expect(html).not.toContain('aria-label="Worn ')
  expect(ownedArmors(c, entries)[0].worn).toBe(true)
  expect(resistances(c, entries)).toEqual([{ damage: 'Poison', value: 15, source: artifact.name }])
  expect(html.indexOf('<summary>Adaptation ')).toBeLessThan(html.indexOf('<summary>Calistria’s Sting '))
  expect(html.indexOf('<summary>Calistria’s Sting ')).toBeLessThan(html.indexOf('<summary>Purge Toxins '))
  expect(html.indexOf('<summary>Purge Toxins ')).toBeLessThan(html.indexOf('<summary>Senses '))
  expect(html.indexOf('<summary>Senses ')).toBeLessThan(html.indexOf('<summary>Summary '))
})

it('scales Library Robes fundamentals and Moonweave/Sunweave runes with level', () => {
  const scrollRobes: ContentEntry = { ...hide, id: 'scroll-robes', name: 'Scroll Robes', traits: [],
    data: { ...hide.data, ac: 0, dex_cap: 5, strength: 0, armor_category: 'Unarmored', bulk: 0 } }
  const robes = item('Library Robes', ['**Base Armor** [Scroll Robes](/Armor.aspx?ID=1)', '---',
    'These +1 resilient scroll robes magically store a spell for you.'].join('\n\n'), { bulk: 0 })
  const catalog = [scrollRobes, robes]
  expect(makeNamedArmorEntries(catalog, []).map(entry => entry.name)).toEqual(['Library Scroll Robes'])
  const armor = owned('Library Scroll Robes')
  for (const [level, potency, resilient, runes] of [[1, 0, 0, []], [5, 1, 0, ['Moonweave']], [8, 1, 1, ['Moonweave', 'Sunweave']],
    [13, 2, 1, ['Moonweave (Greater)', 'Sunweave (Greater)']], [18, 3, 2, ['Moonweave (Major)', 'Sunweave (Major)']]] as const) {
    expect(effectiveArmor({ ...character, level, armors: [armor] }, catalog, armor))
      .toMatchObject({ potency, resilient, runes: [...runes] })
  }
  const html = renderToStaticMarkup(<ArmorList c={{ ...character, level: 20, armors: [armor] }} entries={catalog} save={() => {}} part="armor" />)
  expect(html).toContain('up to rank 9')
  expect(html).not.toContain('aria-label="Armor material"')
  const savedMaterial = { ...armor, material: 'Orichalcum' as const }
  const materialCharacter = { ...character, level: 20, armors: [savedMaterial] }
  expect(effectiveArmor(materialCharacter, catalog, savedMaterial).material).toBeUndefined()
  expect(renderToStaticMarkup(<ArmorList c={materialCharacter} entries={catalog} save={() => {}} part="armor" />))
    .not.toContain('Material')
  expect(savedMaterial.material).toBe('Orichalcum')
  expect(effectiveArmor({ ...character, level: 20 }, catalog, owned('Library Robes')))
    .toMatchObject({ potency: 3, resilient: 3, runes: ['Moonweave (Major)', 'Sunweave (Major)'] })
  expect(classExtraSlots({ ...character, level: 20, className: 'Wizard', armors: [armor] }, catalog))
    .toContainEqual({ key: 'library-robes', rank: 9, source: 'Library Scroll Robes' })
})

it('scales Cloister Explorer\'s Clothing and Accoutrements of Bone fundamentals with level', () => {
  const clothing: ContentEntry = { ...hide, id: 'explorers-clothing', name: "Explorer's Clothing", traits: [],
    data: { ...hide.data, ac: 0, dex_cap: 5, strength: 0, armor_category: 'Unarmored', bulk: 0 } }
  const catalog = [clothing,
    item('Cloister Robe', ["**Base Armor** [Explorer's Clothing](/Armor.aspx?ID=2)", '---',
      "The robe is +1 resilient explorer's clothing."].join('\n\n'), { bulk: 1 }),
    item('Accoutrements of Bone', ["**Base Armor** [Explorer's Clothing](/Armor.aspx?ID=39)", '---',
      'This set of +1 resilient explorer’s clothing is lined with bones.'].join('\n\n'), { bulk: 0 })]
  expect(makeNamedArmorEntries(catalog, []).map(entry => entry.name))
    .toEqual(["Cloister Explorer's Clothing", 'Accoutrements of Bone'])
  for (const name of ["Cloister Explorer's Clothing", 'Accoutrements of Bone']) {
    const armor = owned(name)
    for (const [level, potency, resilient] of [[1, 0, 0], [8, 1, 1], [14, 2, 2], [20, 3, 3]] as const) {
      expect(effectiveArmor({ ...character, level, armors: [armor] }, catalog, armor)).toMatchObject({ potency, resilient })
    }
    const top = effectiveArmor({ ...character, level: 20, armors: [armor] }, catalog, armor)
    if (name === 'Accoutrements of Bone') {
      expect(top.material).toBe('Grisantian Hide (High-Grade)')
      expect(top.runes).toEqual(['Moonweave (Major)', 'Sunweave (Major)', 'Dread (Greater)'])
    } else expect(top.material).toBeUndefined()
  }
  const c = { ...character, armors: [owned('Accoutrements of Bone')] }
  expect(armorHeaderLabel(c, catalog))
    .toBe("Grisantian Hide Accoutrements of Bone Explorer's Clothing (Invested)")
  expect(armorHeaderLabel({ ...c, armors: [{ ...owned('Accoutrements of Bone'), worn: false }, otherArmor] }, catalog)).toBe('Other Armor')
})

it('imports actual Library Robes and Scroll Robes with scaling enhancements', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const catalog = mapAonHits(hits.filter(hit => hit._source?.name === 'Library Robes'
    || hit._source?.name === 'Scroll Robes'), 'pf2e')
  const armor = owned('Library Scroll Robes')
  expect(armorEntry(character, catalog, armor.name)?.data.named_armor).toBe(true)
  expect(effectiveArmor(character, catalog, armor)).toMatchObject({
    potency: 3, resilient: 3, runes: ['Moonweave (Major)', 'Sunweave (Major)'],
  })
})

it('adds Library Scroll Robes to class slots and preserves a legacy scroll', () => {
    const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
    const catalog = mapAonHits(hits.filter(hit => ['Library Robes', 'Scroll Robes', 'Wizard', 'Force Barrage'].includes(String(hit._source?.name))), 'pf2e')
    const spell = catalog.find(entry => entry.kind === 'spell' && entry.name === 'Force Barrage')!
    const wizard: Character = { ...character, className: 'Wizard', armors: [owned('Library Scroll Robes')],
      spells: [{ name: spell.name, entryId: spell.id, rank: 1, cantrip: false }],
      libraryScroll: { rank: 3, spell: spell.id, spent: true } }
    const html = renderToStaticMarkup(<SpellsSection c={wizard} entries={catalog} save={() => {}} />)
    expect(html).toContain('+1 Library Scroll Robes')
    expect(html).not.toContain('aria-label="Library Scroll Robes spell rank"')
    expect(html).not.toContain('Inscribe scroll')
    expect(html).toContain('Clear Force Barrage spell slot')
    expect(html).toContain('Spell Rank 3 (1/5)')
    const unworn = { ...wizard, armors: [ { ...owned('Library Scroll Robes'), worn: false }, otherArmor ] }
    const unwornHtml = renderToStaticMarkup(<SpellsSection c={unworn} entries={catalog} save={() => {}} />)
    expect(unwornHtml).not.toContain('+1 Library Scroll Robes')
    expect(unwornHtml).toContain('Spell Rank 3 (0/4)')
})
