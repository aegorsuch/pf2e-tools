import { OATHBOW } from './supplemental'
import { renderToStaticMarkup } from 'react-dom/server'
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'
import { expect, it, onTestFinished, vi } from 'vitest'
import { classDifficultyClass, combinationForms, combinationName, effectiveWeapon, gearPickerEntries, isFavoredWeapon, isMagicItem, movementSpeeds, oakenResilience, resistances, savingThrowBreakdown, senses, unconventionalWeaponChoice, weaponAttack, weaponEntry, weaponHands } from './builder'
import { WeaponList } from './GearSection'
import { mapAonHit, mapAonHits } from './aon'
import { RETAINED_LEGACY_EQUIPMENT_IDS } from './aonQuery'
import { itemSpells } from './itemSpells'
import pfSnapshot from '../public/data/aon-pf2e.json?raw'
import { UNHOLY_PLATE_HORNS, makeNamedWeaponEntries, namedWeaponAbilities, namedWeaponBases, namedWeaponDamage, withNamedWeaponState } from './namedWeapons'
import { specificMagicItemName } from './equipmentGroups'
import { getSettings, updateSettings } from './settings'
import { SkillsSection } from './SkillsSection'
import { activeStatusNames, StatusesContent } from './StatusesSection'
import { gearAccess } from './gearAccess'
import { CLAN_PISTOL, HAFT_STRIKER_WEAPON, HUNTERS_ARROWHEADS, IRUXI_CLAWS, homebrewWeapons } from './supplemental'
import { hunterArrowheadBonus, ownedWeapons, ranksAt } from './builder'
import type { Character, ContentEntry, OwnedWeapon } from './types'

const bow = (name: string, long: boolean, composite = true): ContentEntry => ({
  id: name, systems: ['pf2e'], kind: 'weapon', source: 'official', name, level: 0,
  traits: ['Deadly d10', ...(long ? ['Volley 30 ft.'] : []), ...(composite ? ['Propulsive'] : [])],
  description: '', data: { damage: `1d${long ? 8 : 6} piercing`, range: long ? 100 : 60,
    weapon_type: 'Ranged', weapon_category: 'Martial', weapon_group: 'Bow', hands: '1+', bulk: long ? 2 : 1 },
  effects: [], updatedAt: 0,
})
const winter: ContentEntry = {
  id: 'wintershot', systems: ['pf2e'], kind: 'item', source: 'official', name: 'Wintershot', level: 15,
  traits: ['Magical', 'Unique'], description: [
    'Base Weapon Composite Shortbow. This +2 greater striking frost composite shortbow ignores mist and precipitation.',
    'Activate\u2014Auroral Shine (cold, concentrate, light, primal) Frequency once per 10 minutes; Effect DC 34 Fortitude.',
    'Critical Success Unaffected. Success Dazzled for 2 rounds. Failure 2d6 persistent cold damage. Critical Failure 4d6 persistent cold damage.',
    'Activate\u2014Signal Flare (light, manipulate, primal) Frequency once per day; Effect Counteract rank 7 with a +26 modifier.',
  ].join('\n\n'),
  data: { item_subcategory: 'Specific Magic Weapons', rarity: 'unique', url: 'https://2e.aonprd.com/Equipment.aspx?ID=3702' },
  effects: [], updatedAt: 0,
}
const winterArtifact: ContentEntry = {
  ...winter, id: 'wintershot-artifact', name: 'Wintershot (Artifact)', level: 20,
  traits: [...winter.traits, 'Artifact'],
  data: { ...winter.data, item_subcategory: '', item_category: 'Artifacts', url: 'https://2e.aonprd.com/Equipment.aspx?ID=3703' },
  description: [
    'Base Weapon Composite Shortbow. This +3 major striking greater frost holy composite shortbow ignores mist and precipitation.',
    'Activate\u2014Auroral Shine (cold, concentrate, light, primal) Frequency once per minute; Effect DC 43 Fortitude.',
    'Critical Success Unaffected. Success Dazzled for 2 rounds. Failure 6d6 persistent cold damage. Critical Failure 6d6 persistent cold damage.',
    'Activate\u2014Signal Flare (light, manipulate, primal) Frequency once per hour; Effect Counteract rank 9 with a +25 modifier.',
    'Activate\u2014Rimecrust (cold, concentrate, incapacitation) Frequency once per day; Effect DC 43 Fortitude.',
  ].join('\n\n'),
}
const rune = (name: string): ContentEntry => ({ ...winter, id: name, name,
  data: { item_subcategory: 'Weapon Property Runes' }, description: '' })
const catalog = [bow('Composite Shortbow', false), bow('Composite Longbow', true), winterArtifact,
  rune('Frost'), rune('Greater Frost'), rune('Holy'), rune('Thundering'), rune('Greater Thundering'), rune('Astral')]
const c: Character = {
  id: 'c', systems: ['pf2e'], name: 'Bow test', level: 1, className: 'Fighter',
  abilities: { str: 14, dex: 18, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const owned = (name: string): OwnedWeapon => ({ id: 'bow', name, potency: 0, striking: 0, runes: [] })

it('applies Martial Exercise with the full Pathfinder weapon catalog', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits, 'pf2e')
  const character: Character = { ...c, className: 'Gunslinger', level: 5,
    feats: [{ name: 'Martial Exercise', type: 'Archetype Feat', level: 4, choice: 'Sword' }] }
  expect(weaponAttack(character, entries, owned('Longsword')).rank).toBe(3)
})

it('provides the four official named sawtooth sabers and their activations', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const names = ['Blood-Drinker', 'Bloodstride Blade', 'Crimson Bluff', 'Fleshrender']
  const catalog = mapAonHits(hits.filter(hit => [...names, 'Sawtooth Saber', 'Keen', 'Cunning', 'Wounding',
    'Grievous', 'Animated', 'Blur', 'Translocate'].includes(String(hit._source?.name))), 'pf2e')
  const expected = [
    { potency: 3, runes: ['Keen'], abilities: ['Drink Blood', 'Wall of Sabers'] },
    { potency: 2, runes: ['Cunning', 'Wounding'], abilities: ['Call of the Bloodthirst'] },
    { potency: 2, runes: ['Grievous'], abilities: ['Shimmer Step', 'Swap Places'] },
    { potency: 3, runes: ['Animated'], abilities: ['Set Free'] },
  ]
  const choices = gearPickerEntries(catalog, 'weapon').filter(entry => names.includes(String(entry.data.named_weapon_source)))
  expect(choices).toHaveLength(4)
  names.forEach((name, index) => {
    const entry = choices.find(item => item.data.named_weapon_source === name)!
    const weapon = owned(name)
    expect(specificMagicItemName(entry)).toBe(`${name} Sawtooth Saber`)
    expect(weaponEntry(catalog, `${name} Sawtooth Saber`)?.id).toBe(entry.id)
    expect(weaponEntry(catalog, name)?.id).toBe(entry.id)
    expect(effectiveWeapon(c, catalog, weapon)).toMatchObject({ potency: expected[index].potency, striking: 2,
      runes: expected[index].runes })
    expect(entry.traits).toEqual(expect.arrayContaining(['Agile', 'Finesse', 'Twin']))
    expect(namedWeaponAbilities(entry).map(ability => ability.name)).toEqual(expect.arrayContaining(expected[index].abilities))
    const html = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [weapon] }} entries={catalog} save={() => {}} />)
    expect(html).toContain(`${name} Sawtooth Saber`)
    for (const ability of expected[index].abilities) expect(html).toContain(ability)
    expect(html).not.toContain('Named weapon enhancement details unavailable')
  })
  expect(weaponEntry(catalog, 'Fleshrender')?.data.named_weapon_material).toBe('Dawnsilver')
  const abilities = (name: string) => namedWeaponAbilities(weaponEntry(catalog, name))
  for (const [name, action, cost] of [
    ['Blood-Drinker', 'Drink Blood', 'Reaction'], ['Blood-Drinker', 'Wall of Sabers', 'Two Actions'],
    ['Bloodstride Blade', 'Call of the Bloodthirst', 'Reaction'], ['Crimson Bluff', 'Shimmer Step', 'Two Actions'],
    ['Crimson Bluff', 'Swap Places', 'Reaction'], ['Fleshrender', 'Set Free', 'Two Actions'],
  ]) expect(abilities(name).find(ability => ability.name === action)?.actions).toBe(cost)
  expect(abilities('Blood-Drinker').find(ability => ability.name === 'Drink Blood')?.paragraphs.join(' '))
    .toContain("three times the creature's level")
  expect(abilities('Blood-Drinker').find(ability => ability.name === 'Wall of Sabers')?.paragraphs.join(' '))
    .toContain('DC 38')
  expect(abilities('Fleshrender').find(ability => ability.name === 'Set Free')?.paragraphs.join(' '))
    .toContain('+32 instead of +24')
  const crimsonHtml = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [owned('Crimson Bluff')] }} entries={catalog} save={() => {}} />)
  expect(crimsonHtml).toContain('+2 item bonus')
  const strideHtml = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [owned('Bloodstride Blade')] }} entries={catalog} save={() => {}} />)
  expect(strideHtml).toContain('+2 item bonus')
  const bloodstride = itemSpells({ ...c, weapons: [owned('Bloodstride Blade')] }, catalog)
  expect(bloodstride).toContainEqual(expect.objectContaining({ name: 'Translocate', actions: 'Reaction', frequency: 'once per hour' }))
  const crimson = itemSpells({ ...c, weapons: [owned('Crimson Bluff')] }, catalog)
  expect(crimson).toContainEqual(expect.objectContaining({ name: 'Blur', actions: 'Two Actions', frequency: 'once per day' }))
})

it('grants the Unholy Plate horns only while worn, with fixed attack effects and no rune editing', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Unholy Plate', 'Full Plate'].includes(String(hit._source?.name))), 'pf2e')
  for (const name of ['Unholy Plate', 'Unholy Full Plate']) {
    const armor = { id: 'armor', name, potency: 0, resilient: 0, runes: [], worn: true }
    const character = { ...c, armors: [armor] }
    const horns = ownedWeapons(character, entries).find(weapon => weapon.id === UNHOLY_PLATE_HORNS.id)!
    expect(horns).toBeDefined()
    expect(effectiveWeapon(character, entries, { ...horns, potency: 4, striking: 3, runes: ['Flaming'] }))
      .toMatchObject({ potency: 2, striking: 0, runes: [] })
    const attack = weaponAttack(character, entries, horns)
    expect(attack.damage).toMatch(/^2d8/)
    expect(attack.traits).toEqual(expect.arrayContaining(['Deadly d12', 'Unholy']))
    expect(weaponHands(entries, horns, character)).toBe(0)
    const markup = renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} />)
    expect(markup).toContain('Unholy Plate Horns')
    expect(markup).toContain('DC 30 Fortitude')
    expect(ownedWeapons({ ...character, armors: [] }, entries)
      .some(weapon => weapon.id === horns.id)).toBe(false)
  }
})

it('applies Personal Legend to attacks without stacking status bonuses', () => {
  const weapon = owned('Composite Shortbow')
  const baseline = weaponAttack(c, catalog, weapon).attack
  for (const name of ["Hero's Full Plate", "Hero's Full Plate (Greater)"]) {
    const armor = { id: 'hero', name, potency: 0, resilient: 0, runes: [], worn: true, namedArmorActive: ['Personal Legend'] }
    const character = { ...c, armors: [armor] }
    const attack = weaponAttack(character, catalog, weapon)
    expect(attack.attack).toBe(baseline + 1)
    expect(attack.breakdown.parts).toContainEqual({ label: "Hero's Full Plate: Personal Legend (status)", value: 1 })
    expect(weaponAttack({ ...character, armors: [] }, catalog, weapon).attack).toBe(baseline)
    expect(weaponAttack({ ...character, armors: [{ ...armor, namedArmorActive: [] }] }, catalog, weapon).attack).toBe(baseline)
    const blessed = { ...character, feats: [{ name: 'Eternal Blessing', type: 'Class Feat', level: 1 }] }
    expect(weaponAttack({ ...blessed, armors: [] }, catalog, weapon).attack).toBe(baseline + 1)
    expect(weaponAttack(blessed, catalog, weapon).attack).toBe(baseline + 1)
  }
  const greater = { ...c, level: 18, armors: [{
    id: 'hero', name: "Hero's Full Plate", potency: 0, resilient: 0, runes: [], worn: true, namedArmorActive: ['Personal Legend'],
  }] }
  expect(weaponAttack(greater, catalog, weapon).attack)
    .toBe(weaponAttack({ ...c, level: 18 }, catalog, weapon).attack + 2)
  const longsword = { ...bow('Longsword', false), data: { damage: '1d8 slashing', weapon_type: 'Melee',
    weapon_category: 'Martial', weapon_group: 'Sword', hands: 1 } }
  const sword = owned('Longsword')
  const boon = { ...c, deity: 'Iomedae', divineIntercessions: { Iomedae: ['major-boon'] } }
  const boonAttack = weaponAttack(boon, [longsword], sword).attack
  expect(boonAttack).toBe(weaponAttack({ ...boon, divineIntercessions: {} }, [longsword], sword).attack + 2)
  for (const name of ["Hero's Full Plate", "Hero's Full Plate (Greater)"]) {
    const armor = { id: 'hero', name, potency: 0, resilient: 0, runes: [], worn: true, namedArmorActive: ['Personal Legend'] }
    expect(weaponAttack({ ...boon, armors: [armor] }, [longsword], sword).attack).toBe(boonAttack)
  }
})

it('builds Skeletal Claw only as Tekko-Kagi with Bolster Undead and clean persistent void damage', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const catalog = mapAonHits(hits.filter(hit => ['Skeletal Claw', 'Tekko-Kagi', 'Tekko-kagi'].includes(String(hit._source?.name))), 'pf2e')
  const entries = [...catalog, ...homebrewWeapons(catalog)]
  const choices = gearPickerEntries(entries, 'weapon').filter(entry => entry.data.named_weapon_source === 'Skeletal Claw')
  expect(choices.map(entry => specificMagicItemName(entry))).toEqual(['Skeletal Claw Tekko-Kagi'])
  for (const entry of choices) {
    expect(entry.data).toMatchObject({ named_weapon_potency: 1, named_weapon_striking: 1 })
    expect(entry.traits).toEqual(expect.arrayContaining(['Agile', 'Finesse', 'Free-Hand', 'Parry']))
    expect(namedWeaponAbilities(entry)).toContainEqual(expect.objectContaining({ name: 'Bolster Undead', actions: 'Free Action' }))
    const weapon = { ...owned(entry.name), id: entry.id }
    const attack = weaponAttack({ ...c, level: 9 }, entries, weapon)
    expect(attack.additionalDamage).toContainEqual(expect.objectContaining({ value: '1d4 persistent void',
      note: expect.stringContaining('1d10 persistent void instead') }))
    expect(weaponHands(entries, weapon, c)).toBe(0)
    for (const displayOnly of [false, true]) {
      const markup = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [weapon] }} entries={entries} save={() => {}} displayOnly={displayOnly} />)
      expect(markup).not.toContain('title="This +1 striking tekko-kagi')
      expect(markup).toContain('1d4 Persistent Void')
      expect(markup).toContain('Bolster Undead')
    }
  }
})

it('hides Fist when a Tekko-Kagi is owned, including named and stowed variants', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Skeletal Claw', 'Tekko-Kagi'].includes(String(hit._source?.name))), 'pf2e')
  for (const displayOnly of [false, true]) {
    const render = (weapons: OwnedWeapon[]) => renderToStaticMarkup(
      <WeaponList c={{ ...c, weapons }} entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(render([])).toContain('>Fists<')
    for (const name of ['Tekko-Kagi', 'Skeletal Claw']) {
      const weapon = { ...owned(name), stowed: true }
      const html = render([weapon])
      expect(html).not.toContain('>Fists<')
      expect(html).toContain('Tekko-Kagi')
      expect(weapon.name).toBe(name)
    }
  }
})

it('merges lethal fists into tekko-kagi as versatile bludgeoning', () => {
  const previous = getSettings()
  onTestFinished(() => updateSettings(previous))
  updateSettings({ lethalFistTekkoKagi: true })
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Skeletal Claw', 'Tekko-Kagi'].includes(String(hit._source?.name))), 'pf2e')
  const iron = { name: 'Iron Fists', type: 'Ancestry Feat', level: 1 }
  for (const name of ['Tekko-Kagi', 'Skeletal Claw']) {
    const weapon = owned(name)
    const character = { ...c, feats: [iron], weapons: [weapon] }
    expect(weaponAttack(character, entries, weapon).traits).toContain('Versatile B')
    for (const displayOnly of [false, true]) {
      const markup = renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} displayOnly={displayOnly} />)
      expect(markup).not.toContain('aria-label="Roll Fists attack"')
      expect(markup).toContain('>Versatile B</button>')
    }
    expect(weaponAttack({ ...character, feats: [] }, entries, weapon).traits).not.toContain('Versatile B')
    expect(weaponAttack({ ...character, feats: [{ ...iron, level: 5 }] }, entries, weapon).traits).not.toContain('Versatile B')
  }
  updateSettings({ lethalFistTekkoKagi: false })
  const weapon = owned('Tekko-Kagi')
  const character = { ...c, feats: [iron], weapons: [weapon] }
  expect(weaponAttack(character, entries, weapon).traits).not.toContain('Versatile B')
  expect(renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} />))
    .toContain('aria-label="Roll Fists attack"')
})

it('provides Spiral Athame Dagger with scaled runes, skills, and Pharasma lifesense', () => {
  const previous = getSettings()
  onTestFinished(() => updateSettings(previous))
  updateSettings({ spiralAthameRunes: true, autoLores: false })
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Spiral Athame', 'Dagger', 'Vitalizing', 'Astral', 'Returning', 'Ghost Touch', 'Flaming']
    .includes(String(hit._source?.name))), 'pf2e')
  const entry = gearPickerEntries(entries, 'weapon').find(item => item.data.named_weapon_source === 'Spiral Athame')!
  expect(specificMagicItemName(entry)).toBe('Spiral Athame Dagger')
  expect(entry.data).toMatchObject({ named_weapon_base: 'Dagger', named_weapon_potency: 4,
    named_weapon_striking: 3, named_weapon_material: 'Silver (High-Grade)' })
  expect(String(entry.data.named_weapon_runes).split(';')).not.toContain('Grievous')
  const weapon = owned('Spiral Athame')
  for (const [level, vitalizing, astral] of [[7, 'Vitalizing', 'Ghost Touch'], [8, 'Vitalizing', 'Astral'],
    [14, 'Vitalizing (Greater)', 'Astral'], [15, 'Vitalizing (Greater)', 'Astral (Greater)']] as const) {
    const runes = String(withNamedWeaponState(entry, weapon, level)?.data.named_weapon_runes).split(';')
    expect(runes).toEqual(expect.arrayContaining([vitalizing, astral, 'Returning']))
  }
  const character: Character = { ...c, level: 15, deity: 'Pharasma', weapons: [weapon] }
  expect(senses(character, entries)).toContainEqual({ value: 'Lifesense (imprecise) 60 feet', source: 'Spiral Athame' })
  expect(senses({ ...character, weapons: [{ ...weapon, stowed: true }] }, entries))
    .not.toContainEqual(expect.objectContaining({ source: 'Spiral Athame' }))
  expect(senses({ ...character, deity: 'Desna' }, entries))
    .not.toContainEqual(expect.objectContaining({ source: 'Spiral Athame' }))
  const skills = renderToStaticMarkup(<SkillsSection c={character} entries={entries} save={() => {}} />)
  expect(skills).toContain('Midwifery Lore')
  expect(skills).not.toContain('<small>(Spiral Athame)</small>')
  const withLore = { ...character, lores: [{ name: 'Midwifery Lore', rank: 1 }] }
  const skillMarkup = (hero: Character) => renderToStaticMarkup(<SkillsSection c={hero} entries={entries} save={() => {}} part="skills" />)
  const activeSkills = skillMarkup(withLore)
  const baselineSkills = skillMarkup({ ...withLore, weapons: [] })
  for (const name of ['Medicine', 'Midwifery Lore']) {
    const total = (markup: string) => {
      const start = markup.indexOf(`class="skill-name">${name} `)
      expect(start).toBeGreaterThan(-1)
      return Number(markup.slice(start, markup.indexOf('class="skill-row', start)).match(/<b>([+-]\d+)/)?.[1])
    }
    expect(Number.isFinite(total(activeSkills))).toBe(true)
    expect(total(activeSkills)).toBe(total(baselineSkills) + 4)
  }
  const attack = weaponAttack(character, entries, weapon)
  expect(attack.additionalDamage).not.toContainEqual(expect.objectContaining({ source: 'Spiral Athame' }))
  for (const displayOnly of [false, true]) {
    const markup = renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(markup).toContain('Spiral Athame Dagger')
    expect(markup).toContain('2d6 Persistent Vitality')
    expect(markup).toContain('Vitalizing (Greater): Target is enfeebled 1 and stupefied 1 while the persistent damage lasts.')
    expect(markup).not.toContain('1d8 Vitality vs. eligible targets')
    expect(markup).toContain('Ward Against Undead')
    expect(markup).not.toContain('aria-label="Spiral Athame note"')
    expect(markup).toMatch(/<details><summary>Summary\s*<\/summary>[\s\S]*?The pommel of this[\s\S]*?worshippers of Urgathoa[\s\S]*?<\/details>/)
    const headings = ['Destruction', 'Peaceful Rest', 'Summary', 'Ward Against Undead']
      .map(name => markup.indexOf(`<details><summary>${name}`))
    expect(headings.every(index => index >= 0)).toBe(true)
    expect(headings).toEqual([...headings].sort((a, b) => a - b))
  }
  const cappedWeapon = { ...weapon, runes: ['Flaming'] }
  const topLevel = { ...character, level: 20, weapons: [cappedWeapon] }
  expect(effectiveWeapon(topLevel, entries, cappedWeapon).runes)
    .toEqual(['Vitalizing (Greater)', 'Astral (Greater)', 'Returning'])
  expect(renderToStaticMarkup(<WeaponList c={{ ...topLevel, weapons: [weapon] }} entries={entries} save={() => {}} />))
    .not.toContain('aria-label="Add property rune"')
  updateSettings({ spiralAthameRunes: false })
  expect(String(withNamedWeaponState(entry, weapon, 20)?.data.named_weapon_runes)).not.toContain('Returning')
})

it('grants trained Midwifery Lore and applies automatic Lore advancement when enabled', () => {
  const previous = getSettings()
  onTestFinished(() => updateSettings(previous))
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Spiral Athame', 'Dagger', 'Pharasma'].includes(String(hit._source?.name))), 'pf2e')
  const weapon = owned('Spiral Athame')
  const hero: Character = { ...c, weapons: [weapon] }
  updateSettings({ autoLores: false, pharasmaSpiralAthame: true })
  expect(ranksAt({ ...hero, level: 20 }, entries)['Midwifery Lore']).toBe(1)
  expect(ranksAt({ ...hero, level: 20, weapons: [] }, entries)['Midwifery Lore'] ?? 0).toBe(0)
  expect(ranksAt({ ...hero, level: 20, lores: [{ name: 'Midwifery Lore', rank: 3 }] }, entries)['Midwifery Lore']).toBe(3)
  updateSettings({ autoLores: true })
  for (const [level, rank] of [[1, 1], [3, 2], [7, 3], [15, 4], [20, 4]]) {
    expect(ranksAt({ ...hero, level }, entries)['Midwifery Lore']).toBe(rank)
  }
  const vindicator: Character = { ...c, className: 'Ranger', subclass: 'Vindication', deity: 'Pharasma',
    weapons: [owned('Dagger')] }
  expect(ranksAt({ ...vindicator, level: 19 }, entries)['Midwifery Lore'] ?? 0).toBe(0)
  expect(ranksAt({ ...vindicator, level: 20 }, entries)['Midwifery Lore']).toBe(4)
})

it('upgrades one Pharasma vindicator dagger to Spiral Athame at level 20', () => {
  const previous = getSettings()
  onTestFinished(() => updateSettings(previous))
  updateSettings({ pharasmaSpiralAthame: true, spiralAthameRunes: true })
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Spiral Athame', 'Dagger', 'Pharasma', 'Vitalizing', 'Astral', 'Returning']
    .includes(String(hit._source?.name))), 'pf2e')
  const dagger: OwnedWeapon = { id: 'my-dagger', name: 'Dagger', potency: 2, striking: 1, runes: ['Wounding'], stowed: false }
  const other: OwnedWeapon = { ...dagger, id: 'other-dagger', stowed: true }
  const hero: Character = { ...c, className: 'Ranger', subclass: 'Vindication', deity: 'Pharasma',
    level: 20, weapons: [dagger, other] }
  const result = ownedWeapons(hero, entries)
  const upgraded = result.find(weapon => weapon.id === dagger.id)!
  expect(upgraded).toMatchObject({ ...dagger, name: 'Spiral Athame', pharasmaDagger: true })
  expect(result.find(weapon => weapon.id === other.id)?.name).toBe('Dagger')
  expect(dagger.name).toBe('Dagger')
  expect(effectiveWeapon(hero, entries, upgraded)).toMatchObject({ potency: 4, striking: 3,
    material: 'Silver (High-Grade)', runes: expect.arrayContaining(['Vitalizing (Greater)', 'Astral (Greater)', 'Returning']) })
  expect(effectiveWeapon(hero, entries, upgraded).runes).not.toContain('Grievous')
  expect(senses(hero, entries)).toContainEqual({ value: 'Lifesense (imprecise) 60 feet', source: 'Spiral Athame' })
  const skills = renderToStaticMarkup(<SkillsSection c={hero} entries={entries} save={() => {}} />)
  expect(skills).toContain('Midwifery Lore')
  expect(skills).not.toContain('<small>(Spiral Athame)</small>')
  expect(renderToStaticMarkup(<WeaponList c={hero} entries={entries} save={() => {}} />)).toContain('Spiral Athame Dagger')
  const preyMarkup = renderToStaticMarkup(<WeaponList c={{ ...hero, huntPreyActive: true }} entries={entries} save={() => {}} />)
  expect(preyMarkup).toContain('1d6+4 Persistent Bleed')
  expect(renderToStaticMarkup(<WeaponList c={hero} entries={entries} save={() => {}} />))
    .not.toContain('1d6+4 Persistent Bleed')
  const mundane = { ...hero, level: 5, huntPreyActive: true, weapons: [dagger] }
  expect(renderToStaticMarkup(<WeaponList c={mundane} entries={entries} save={() => {}} />))
    .toContain('1d6+2 Persistent Bleed')
  expect(renderToStaticMarkup(<WeaponList c={{ ...mundane, level: 4 }} entries={entries} save={() => {}} />))
    .not.toContain('1d6+2 Persistent Bleed')
  for (const ineligible of [{ ...hero, level: 19 }, { ...hero, deity: 'Desna' }, { ...hero, subclass: 'Outwit' }])
    expect(ownedWeapons(ineligible, entries).find(weapon => weapon.id === dagger.id)?.name).toBe('Dagger')
  expect(renderToStaticMarkup(<SkillsSection c={{ ...hero, level: 19 }} entries={entries} save={() => {}} />))
    .not.toContain('aria-label="Midwifery Lore proficiency"')
  expect(senses({ ...hero, weapons: [{ ...dagger, stowed: true }] }, entries))
    .not.toContainEqual(expect.objectContaining({ source: 'Spiral Athame' }))
  expect(ownedWeapons({ ...hero, weapons: [] }, entries).some(weapon => weapon.name === 'Spiral Athame')).toBe(false)
  expect(ownedWeapons(hero, entries.filter(entry => entry.name !== 'Spiral Athame'))
    .find(weapon => weapon.id === dagger.id)?.name).toBe('Dagger')
  expect(ownedWeapons({ ...hero, weapons: [dagger, { ...owned('Spiral Athame'), id: 'existing-artifact' }] }, entries)
    .find(weapon => weapon.id === dagger.id)?.name).toBe('Dagger')
  const saved = { ...hero, weapons: [upgraded] }
  expect(ownedWeapons({ ...saved, level: 19 }, entries).find(weapon => weapon.id === dagger.id))
    .toMatchObject({ ...dagger, pharasmaDagger: true })
  updateSettings({ pharasmaSpiralAthame: false })
  expect(ownedWeapons(saved, entries).find(weapon => weapon.id === dagger.id)?.name).toBe('Dagger')
})

it('merges Animal Feature claws into tekko-kagi and combines critical damage and effects', () => {
  const previous = getSettings()
  onTestFinished(() => updateSettings(previous))
  updateSettings({ animalFeatureTekkoKagi: true, skeletalClawEnhancements: true, gauntletHandwrapRunes: true })
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = [...mapAonHits(hits.filter(hit => ['Skeletal Claw', 'Tekko-Kagi', 'Fighter'].includes(String(hit._source?.name))), 'pf2e'), IRUXI_CLAWS]
  const feats = [{ name: 'Advanced Warden', type: 'Class Feat', level: 4, choice: 'Animal Feature' },
    { name: 'Animal Strength', type: 'Class Feat', level: 6 }]
  const saved = owned('Skeletal Claw')
  const hero: Character = { ...c, level: 9, classKeyAbility: 'str', feats,
    weapons: [saved], activeSpells: ['Animal Feature'], animalFeature: 'Claws' }
  const attack = weaponAttack(hero, entries, saved)
  expect(attack.entry?.data.damage).toBe('1d6 S')
  expect(attack.damage).toMatch(/^2d6/)
  expect(attack.animalStrengthCritical).toBe(true)
  expect(attack.traits).not.toContain('Unarmed')
  expect(ownedWeapons(hero, entries).some(item => item.name === 'Claws (Animal Feature)')).toBe(false)
  expect(weaponAttack(hero, entries, owned('Tekko-Kagi')).entry?.data.damage).toBe('1d6 S')
  for (const displayOnly of [false, true]) {
    const markup = renderToStaticMarkup(<WeaponList c={hero} entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(markup).toContain('Skeletal Claw Tekko-Kagi')
    expect(markup).not.toContain('aria-label="Roll Claws attack"')
    expect(markup).toContain('Crit Damage: 1d6 Persistent Bleed + 1d10 Persistent Void.')
    expect(markup).toContain(`Fortitude DC ${classDifficultyClass(hero, entries)}`)
    expect(markup).toContain('or slowed 1 until the end of your next turn')
    expect(markup).not.toContain('Brawling critical specialization (when available)')
    expect(markup).not.toContain('Skeletal Claw: Against living creatures only')
    expect(markup).not.toContain('Animal Strength: 1d6 persistent bleed on a critical hit.')
  }
  expect(hero.weapons).toEqual([saved])
  const claws = { ...owned('Claws'), id: IRUXI_CLAWS.id }
  const withClaws = { ...hero, weapons: [saved, claws] }
  expect(renderToStaticMarkup(<WeaponList c={withClaws} entries={entries} save={() => {}} />))
    .not.toContain('aria-label="Roll Claws attack"')
  expect(renderToStaticMarkup(<WeaponList c={{ ...withClaws, activeSpells: [] }} entries={entries} save={() => {}} />))
    .toContain('aria-label="Roll Claws attack"')
  expect(withClaws.weapons).toEqual([saved, claws])
  const inactive = { ...hero, activeSpells: [] }
  expect(weaponAttack(inactive, entries, saved).entry?.data.damage).toBe('1d4 S')
  expect(weaponAttack(inactive, entries, saved).animalStrengthCritical).toBe(false)
  expect(weaponAttack({ ...hero, feats: feats.slice(0, 1) }, entries, saved).animalStrengthCritical).toBe(false)
  updateSettings({ animalFeatureTekkoKagi: false })
  expect(weaponAttack(hero, entries, saved).entry?.data.damage).toBe('1d4 S')
  expect(ownedWeapons(hero, entries).some(item => item.name === 'Claws (Animal Feature)')).toBe(true)
})

it('keeps greater frost critical effect without a cold resistance note', () => {
  const weapon = { ...owned('Tekko-Kagi'), runes: ['Frost (Greater)'] }
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => hit._source?.name === 'Tekko-Kagi'), 'pf2e')
  const markup = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [weapon] }} entries={entries} save={() => {}} />)
  expect(markup).toContain('Critical hit: DC 34 Fortitude or slowed 1')
  expect(markup).not.toContain('Cold damage from this weapon ignores cold resistance.')
})

it('shows Animal Strength critical bleed on unmerged claws and jaws only while active', () => {
  const hero: Character = { ...c, level: 9, feats: [
    { name: 'Advanced Warden', type: 'Class Feat', level: 4, choice: 'Animal Feature' },
    { name: 'Animal Strength', type: 'Class Feat', level: 6 },
  ], activeSpells: ['Animal Feature'], animalFeature: 'Claws', weapons: [] }
  for (const feature of ['Claws', 'Jaws'] as const) {
    const character = { ...hero, animalFeature: feature }
    const attack = ownedWeapons(character, []).find(item => item.name === `${feature} (Animal Feature)`)!
    expect(weaponAttack(character, [], attack).animalStrengthCritical).toBe(true)
    expect(renderToStaticMarkup(<WeaponList c={character} entries={[]} save={() => {}} />))
      .toContain('Crit Damage: 1d6 Persistent Bleed.')
    expect(weaponAttack({ ...character, feats: hero.feats.slice(0, 1) }, [], attack).animalStrengthCritical).toBe(false)
  }
})

it('scales Skeletal Claw runes on Orichalcum and inherits handwrap Grapple and Shove on Tekko-Kagi', () => {
  const before = getSettings()
  onTestFinished(() => updateSettings(before))
  updateSettings({ skeletalClawEnhancements: true, gauntletHandwrapRunes: true })
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Skeletal Claw', 'Tekko-Kagi'].includes(String(hit._source?.name))), 'pf2e')
  const entry = weaponEntry(entries, 'Skeletal Claw')!
  for (const [level, runes] of [
    [6, []], [7, ['Wounding']], [12, ['Wounding']], [13, ['Wounding']],
    [15, ['Wounding']], [16, ['Wounding', 'Bloodthirsty']],
  ] as const) {
    expect(withNamedWeaponState(entry, owned(entry.name), level)?.data).toMatchObject({
      named_weapon_material: 'Orichalcum', named_weapon_runes: runes.join(';'),
    })
  }
  const character = { ...c, level: 16 }
  for (const name of ['Tekko-Kagi', 'Skeletal Claw']) {
    const weapon = owned(name)
    const enhanced = effectiveWeapon(character, entries, weapon)
    expect(enhanced.runes).toEqual(expect.arrayContaining(['Grappling', 'Shoving']))
    expect(enhanced.runes).not.toContain('Keen')
    expect(effectiveWeapon({ ...character, handwraps: { potency: 3, striking: 3, runes: ['Keen'] } },
      entries, weapon).runes).not.toContain('Keen')
    expect(weaponAttack(character, entries, weapon).traits).toEqual(expect.arrayContaining(['Grapple', 'Shove']))
    const markup = renderToStaticMarkup(<WeaponList c={{ ...character, weapons: [weapon] }} entries={entries} save={() => {}} />)
    expect(markup).toContain('Inherited from Handwraps of Mighty Blows')
    expect(weapon.runes).toEqual([])
  }
  updateSettings({ gauntletHandwrapRunes: false })
  expect(effectiveWeapon(character, entries, owned(entry.name)).runes).not.toContain('Grappling')
  expect(weaponAttack(character, entries, owned(entry.name)).traits).not.toContain('Shove')
  updateSettings({ skeletalClawEnhancements: false })
  const native = withNamedWeaponState(entry, owned(entry.name), 20)!
  expect(native.data).toMatchObject({ named_weapon_potency: 1, named_weapon_striking: 1 })
  expect(native.data.named_weapon_material || undefined).toBeUndefined()
  expect(native.data.named_weapon_runes || '').toBe('')
})

it('counts Skeletal Claw inherited runes against its four property slots', () => {
  const before = getSettings()
  onTestFinished(() => updateSettings(before))
  updateSettings({ skeletalClawEnhancements: true, gauntletHandwrapRunes: true })
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Skeletal Claw', 'Tekko-Kagi'].includes(String(hit._source?.name))), 'pf2e')
  const weapon = { ...owned('Skeletal Claw'), runes: ['Flaming'] }
  const character = { ...c, level: 20, weapons: [weapon] }
  expect(effectiveWeapon(character, entries, weapon).runes).toEqual(['Wounding', 'Bloodthirsty', 'Grappling', 'Shoving'])
  expect(weapon.runes).toEqual(['Flaming'])
  for (const displayOnly of [false, true]) {
    const markup = renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(markup).not.toContain('aria-label="Add property rune"')
    expect(markup).not.toContain('>Grappling *</button>')
    expect(markup).not.toContain('>Shoving *</button>')
    expect(markup).not.toContain('>Flaming</button>')
    for (const rune of ['Bloodthirsty', 'Grappling', 'Shoving', 'Wounding']) expect(markup).toContain(`>${rune}</button>`)
  }
  const duplicate = { ...weapon, runes: ['Grappling', 'Flaming'] }
  expect(effectiveWeapon({ ...character, weapons: [duplicate] }, entries, duplicate).runes)
    .toEqual(['Wounding', 'Bloodthirsty', 'Grappling', 'Shoving'])
  expect(duplicate.runes).toEqual(['Grappling', 'Flaming'])
  updateSettings({ gauntletHandwrapRunes: false })
  expect(effectiveWeapon(character, entries, weapon).runes).toContain('Flaming')
  expect(renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} />))
    .toContain('aria-label="Add property rune"')
})

it('implements both named spiked gauntlets and scales Cinderclaw enhancements without losing its critical reaction', () => {
  const before = getSettings().cinderclawEnhancements
  onTestFinished(() => updateSettings({ cinderclawEnhancements: before }))
  updateSettings({ cinderclawEnhancements: true })
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Cinderclaw Gauntlet', "Ugly Cute's Gift", 'Spiked Gauntlet']
    .includes(String(hit._source?.name))), 'pf2e')
  const gauntlet = weaponEntry(entries, 'Cinderclaw Gauntlet')!
  expect(specificMagicItemName(gauntlet)).toBe('Cinderclaw Spiked Gauntlet')
  expect(specificMagicItemName(gauntlet, 'Cinderclaw Gauntlet', true)).toBe('Cinderclaw Spiked Gauntlet')
  expect(gauntlet.data).toMatchObject({ named_weapon_base: 'Spiked Gauntlet', named_weapon_potency: 1, named_weapon_striking: 1 })
  expect(gauntlet.traits).toContain('Versatile S')
  expect(gearPickerEntries(entries, 'weapon').map(entry => entry.name)).toEqual(expect.arrayContaining(['Cinderclaw Gauntlet', "Ugly Cute's Gift"]))
  for (const [level, runes] of [
    [5, []], [7, ['Wounding']], [8, ['Wounding', 'Flaming']], [9, ['Wounding', 'Flaming', 'Ashen']],
    [15, ['Wounding', 'Flaming (Greater)', 'Ashen']], [16, ['Wounding', 'Flaming (Greater)', 'Ashen (Greater)']],
    [18, ['Wounding', 'Flaming (Greater)', 'Ashen (Greater)']],
  ] as const) {
    const enhanced = withNamedWeaponState(gauntlet, owned(gauntlet.name), level)!
    expect(enhanced.data.named_weapon_runes).toBe(runes.join(';'))
    expect(enhanced.data.named_weapon_material || undefined).toBe(level >= 18 ? 'Orichalcum' : undefined)
  }
  updateSettings({ cinderclawEnhancements: false })
  expect(withNamedWeaponState(gauntlet, owned(gauntlet.name), 20)?.data).toMatchObject({
    named_weapon_potency: 1, named_weapon_striking: 1, named_weapon_runes: '',
  })
  const ugly = weaponEntry(entries, "Ugly Cute's Gift")!
  expect(specificMagicItemName(ugly)).toBe("Ugly Cute's Gift Spiked Gauntlet")
  expect(ugly.data).toMatchObject({ named_weapon_base: 'Spiked Gauntlet', bulk: 1, named_weapon_potency: 1, named_weapon_striking: 0 })
  expect(namedWeaponAbilities(ugly)).toContainEqual(expect.objectContaining({ name: "Ugly Cute's Favor", actions: 'Two Actions' }))
  const weapon = owned(ugly.name)
  expect(weaponAttack(c, entries, weapon).additionalDamage).not.toContainEqual(expect.objectContaining({ source: "Ugly Cute's Favor" }))
  const active = { ...weapon, uglyCuteFavorActive: true }
  expect(effectiveWeapon(c, entries, active).runes).not.toContain('Ghost Touch')
  expect(weaponAttack(c, entries, active).additionalDamage).toContainEqual(expect.objectContaining({
    source: "Ugly Cute's Favor", value: '2 spirit', note: expect.stringContaining('Ghost Touch'),
  }))
})

it.each(['Bloodletting Kukri', "Shadow's Heart"])('scales %s runes and material while preserving named abilities', name => {
  const settings = { ...getSettings() }
  onTestFinished(() => updateSettings(settings))
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['weapon-413', 'equipment-2862', 'equipment-1786'].includes(String(hit._id))), 'pf2e')
  const entry = gearPickerEntries(entries, 'weapon').find(candidate => candidate.name === name)!
  expect(entry).toMatchObject({ kind: 'weapon', data: { named_weapon_base: 'Kukri', named_weapon_rules_missing: false } })
  expect(entry.traits).toEqual(expect.arrayContaining(['Agile', 'Finesse', 'Trip']))
  expect(entry.description).toContain(name === 'Bloodletting Kukri' ? 'temporary Hit Points' : 'teleport')
  for (const [level, runes] of [
    [6, []], [7, ['Wounding']], [10, ['Wounding', 'Serrating']],
    [13, ['Wounding', 'Serrating', 'Keen']], [16, ['Wounding', 'Serrating', 'Keen', 'Bloodthirsty']],
  ] as const) {
    expect(withNamedWeaponState(entry, owned(name), level)?.data.named_weapon_runes).toBe(runes.join(';'))
  }
  const weapon = { ...owned(name), runes: ['Flaming'] }
  const character = { ...c, level: 20, weapons: [weapon] }
  expect(effectiveWeapon(character, entries, weapon)).toMatchObject({
    material: 'Orichalcum', potency: 3, striking: 3, runes: ['Wounding', 'Serrating', 'Keen', 'Bloodthirsty', 'Flaming'],
  })
  const markup = renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} />)
  for (const rune of ['Wounding', 'Serrating', 'Keen', 'Bloodthirsty']) {
    expect(markup).toContain(`>${rune}</button>`)
    expect(markup).not.toContain(`aria-label="Remove ${rune} rune"`)
  }
  expect(weapon).toMatchObject({ runes: ['Flaming'], potency: 0 })
  updateSettings({ kukriEnhancements: false })
  expect(effectiveWeapon(character, entries, weapon).material).toBeUndefined()
  expect(effectiveWeapon(character, entries, weapon).runes).toEqual(['Flaming'])
})

it('shows Bloodletting Kukri critical bleed without a duplicate strike note', () => {
  const previous = getSettings()
  onTestFinished(() => updateSettings(previous))
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['weapon-413', 'equipment-2862', 'equipment-1786']
    .includes(String(hit._id))), 'pf2e')
  for (const enabled of [false, true]) {
    updateSettings({ kukriEnhancements: enabled })
    for (const displayOnly of [false, true]) {
      const weapon = owned('Bloodletting Kukri')
      const character = { ...c, className: 'Wizard', level: 8, weapons: [weapon] }
      const markup = renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} displayOnly={displayOnly} />)
      expect(markup).not.toContain('aria-label="Bloodletting Kukri note"')
      expect(markup).toContain('1d8 Persistent Bleed')
      if (enabled) expect(markup).toContain('1d6 Persistent Bleed')
    }
  }
})

it('implements Faultline Hammer and tracks conditional razing against its affected object', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-3659', 'weapon-281', 'weapon-379'].includes(String(hit._id))), 'pf2e')
  const item = gearPickerEntries(entries, 'weapon').find(entry => entry.name === 'Faultline Hammer')!
  expect(item).toMatchObject({ data: { named_weapon_base: 'Earthbreaker', named_weapon_rules_missing: false } })
  expect(effectiveWeapon(c, entries, owned(item.name))).toMatchObject({ potency: 1, striking: 1 })
  expect(namedWeaponAbilities(item).find(ability => ability.name === 'Create Faultline'))
    .toMatchObject({ actions: 'Free Action', paragraphs: [expect.stringContaining('Until the end of your next turn')] })
  const hammer = { ...owned(item.name), id: 'hammer' }
  const sword = { ...owned('Greatsword'), id: 'sword', stowed: true }
  let character: Character = { ...c, weapons: [hammer, sword] }
  const save = (patch: Partial<Character>) => { character = { ...character, ...patch } }
  expect(weaponAttack(character, entries, hammer).traits).toContain('Razing')
  expect(effectiveWeapon(character, entries, hammer)).toMatchObject({ material: 'Orichalcum',
    runes: ['Crushing (Greater)', 'Grievous', 'Impactful', 'Shockwave'] })
  expect(weaponAttack(character, entries, sword).traits).not.toContain('Razing')
  const weaponTree = () => WeaponList({ c: character, entries, save })
  expect(renderToStaticMarkup(weaponTree())).toMatch(/<summary>[\s\S]*aria-label="Hands: Faultline Earthbreaker"[\s\S]*<\/summary>/)
  const toggle = findControl(weaponTree(), 'Create Faultline active')
  expect(toggle?.props.disabled).toBe(false)
  if (typeof toggle?.props.onChange !== 'function') throw new Error('Missing Create Faultline toggle')
  toggle.props.onChange({ target: { checked: true } })
  expect(weaponAttack(character, entries, sword).traits).toContain('Razing')
  expect(weaponAttack(character, entries, hammer).traits.filter(trait => trait === 'Razing')).toHaveLength(1)
  expect(renderToStaticMarkup(<WeaponList c={character} entries={entries} save={save} />)).toContain('Create Faultline')
  expect(renderToStaticMarkup(<WeaponList c={character} entries={entries} save={save} />))
    .not.toContain('Razing damage applies only when striking the object affected by Create Faultline')
  expect(renderToStaticMarkup(<StatusesContent c={character} entries={entries} save={save} />))
    .toContain('aria-label="Create Faultline active (statuses)" checked=""')
  expect(activeStatusNames({ c: character, entries })).toContain('Create Faultline')
  const pip = findControl(weaponTree(), 'Spend Create Faultline use')
  if (typeof pip?.props.onClick !== 'function') throw new Error('Missing Create Faultline use')
  pip.props.onClick()
  expect(character.weapons?.[0]).toMatchObject({ faultlineActive: true, faultlineUsed: true })
  const status = findControl(StatusesContent({ c: character, entries, save }), 'Create Faultline active (statuses)')
  if (typeof status?.props.onChange !== 'function') throw new Error('Missing status toggle')
  status.props.onChange({ target: { checked: false } })
  expect(weaponAttack(character, entries, sword).traits).not.toContain('Razing')
  expect(character.weapons?.[0].faultlineUsed).toBe(true)
})

it('provides specific greatswords and their built-in enhancements', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const ids = ['equipment-4187', 'equipment-896', 'equipment-1432', 'equipment-1432-1349', 'equipment-1432-1350',
    'equipment-4066', 'weapon-379', 'weapon-370', 'weapon-386', 'weapon-398',
    'equipment-2847', 'equipment-2847-2680', 'equipment-2850']
  const entries = mapAonHits(hits.filter(hit => ids.includes(String(hit._id))), 'pf2e')
  const choices = gearPickerEntries(entries, 'weapon')
  const find = (name: string) => choices.find(entry => entry.name === name)!
  for (const [name, potency, striking, runes, display] of [
    ['Calamity', 1, 1, [], 'Calamity Greatsword'],
    ['Gearblade (Greatsword)', 2, 2, [], 'Gearblade Greatsword'],
    ['Skyrider Sword', 2, 2, ['Shock'], 'Skyrider Greatsword'],
    ['Skyrider Sword (Greater)', 3, 2, ['Shock (Greater)'], 'Skyrider Greatsword (Greater)'],
    ['Thundering Fury Dadao', 2, 1, ['Thundering'], 'Thundering Fury Dadao Greatsword'],
  ] as const) {
    expect(find(name)).toBeDefined()
    expect(specificMagicItemName(find(name))).toBe(display)
    expect(effectiveWeapon(c, entries, owned(name))).toMatchObject({ potency, striking, runes })
  }
  expect(choices.filter(entry => entry.data.named_weapon_source === 'Skyrider Sword')).toHaveLength(1)
  expect(find('Skyrider Sword')).toMatchObject({ id: 'aon:pf2e:equipment-1432-1349', data: { price: 450000 } })
  const greaterFlight = namedWeaponAbilities(find('Skyrider Sword (Greater)')).find(ability => ability.name === 'Flight')!
  expect(greaterFlight.paragraphs.join(' ')).toContain('Frequency unlimited')
  expect(greaterFlight.paragraphs.join(' ')).not.toContain('10 minutes')
  expect(find('Gearblade (Greatsword)').traits).toEqual(expect.arrayContaining(['Disarm', 'Versatile B']))
  expect(find('Gearblade (Greatsword)').traits).not.toContain('Versatile P')
  expect(choices.filter(entry => entry.data.named_weapon_source === 'Gearblade')).toHaveLength(4)
  expect(namedWeaponAbilities(find('Calamity')).map(ability => ability.name)).toContain('Shatter Legions')
  const flying = { ...owned('Skyrider Sword'), skyriderFlightActive: true }
  const flyingCharacter = { ...c, weapons: [flying] }
  expect(movementSpeeds(flyingCharacter, entries).find(speed => speed.name === 'Fly')).toMatchObject({ feet: 25 })
  expect(movementSpeeds({ ...flyingCharacter, weapons: [{ ...flying, stowed: true }] }, entries)
    .find(speed => speed.name === 'Fly')).toBeUndefined()
  for (const [size, speed, expected] of [['Medium', 20, 20], ['Medium', 30, 25], ['Large', 25, undefined]] as const) {
    const ancestry: ContentEntry = { ...winter, id: `ancestry-${size}-${speed}`, kind: 'ancestry', name: 'Test Ancestry',
      data: { size, speed }, description: '' }
    expect(movementSpeeds({ ...flyingCharacter, ancestry: ancestry.name }, [...entries, ancestry])
      .find(movement => movement.name === 'Fly')?.feet).toBe(expected)
  }
  const dancing = { ...owned('Thundering Fury Dadao'), thunderDanceActive: true }
  expect(weaponAttack({ ...c, weapons: [dancing] }, entries, dancing).traits).toEqual(expect.arrayContaining(['Agile', 'Forceful']))
  expect(weaponAttack({ ...c, weapons: [{ ...dancing, stowed: true }] }, entries, { ...dancing, stowed: true }).traits)
    .not.toContain('Agile')
  const markup = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [owned('Calamity'), flying, dancing] }}
    entries={entries} save={() => {}} />)
  expect(markup).toContain('Calamity Shatter Legions')
  expect(markup).toContain('Skyrider flight active')
  expect(markup).toContain('Thunder Dance active')
})

it('retains legacy Frost Brand and applies fire resistance only while held', () => {
  expect(RETAINED_LEGACY_EQUIPMENT_IDS).toContain('equipment-387')
  const greatsword: ContentEntry = { ...bow('Greatsword', true), kind: 'weapon',
    data: { damage: '1d12 slashing', weapon_type: 'Melee', weapon_group: 'Sword', hands: 2, bulk: 2 } }
  const frost: ContentEntry = { ...winter, id: 'equipment-387', name: 'Frost Brand',
    description: 'Base Weapon Greatsword. This +2 greater striking greater frost greatsword grants fire resistance 5 while wielded.',
    data: { item_subcategory: 'Specific Magic Weapons' } }
  const entries = [greatsword, frost, rune('Frost (Greater)')]
  const weapon = owned('Frost Brand')
  expect(specificMagicItemName(weaponEntry(entries, weapon.name))).toBe('Frost Brand Greatsword')
  expect(effectiveWeapon(c, entries, weapon)).toMatchObject({ potency: 2, striking: 2, runes: ['Frost (Greater)'] })
  expect(resistances({ ...c, weapons: [weapon] }, entries)).toContainEqual({ damage: 'Fire', value: 5, source: 'Frost Brand' })
  expect(resistances({ ...c, weapons: [{ ...weapon, stowed: true }] }, entries))
    .not.toContainEqual(expect.objectContaining({ source: 'Frost Brand' }))
  expect(resistances({ ...c, equipment: [{ name: 'Frost Brand', qty: 1 }] }, entries))
    .toContainEqual({ damage: 'Fire', value: 5, source: 'Frost Brand' })
})

it('preserves existing greatsword artifacts and Ovinrbaane spell activations', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const ids = ['equipment-3852', 'equipment-1748', 'equipment-1473', 'weapon-379', 'equipment-2854',
    'equipment-2844', 'equipment-2851', 'spell-1451', 'spell-1732', 'spell-1493', 'spell-1692']
  const entries = mapAonHits(hits.filter(hit => ids.includes(String(hit._id))), 'pf2e')
  for (const name of ['Lamentation of the Faithless', 'Ovinrbaane', 'Ridill']) {
    const entry = gearPickerEntries(entries, 'weapon').find(candidate => candidate.name === name)
    expect(entry).toBeDefined()
    expect(specificMagicItemName(entry)).toBe(`${name} Greatsword`)
  }
  const spells = itemSpells({ ...c, weapons: [owned('Ovinrbaane')] }, entries)
  expect(spells.map(spell => spell.name).sort()).toEqual(['Bless', 'Dispel Magic', 'Subconscious Suggestion', 'Unfettered Movement'])
  expect(spells.every(spell => spell.condition?.includes('foe of your level or higher'))).toBe(true)
  expect(spells.find(spell => spell.name === 'Dispel Magic')).toMatchObject({ rank: 8, note: 'Counteract modifier +31.' })
  expect(spells.find(spell => spell.name === 'Unfettered Movement')).toMatchObject({ rank: 8, frequency: 'three times per day' })
})

it("implements South Wind's Scorch Song with Warming Zephyr and striking-based fire damage", () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-5030', 'weapon-393', 'equipment-2838']
    .includes(String(hit._id))), 'pf2e')
  const name = "South Wind's Scorch Song"
  const choices = gearPickerEntries(entries, 'weapon').filter(entry => entry.name === name)
  expect(choices).toHaveLength(1)
  expect(choices[0]).toMatchObject({ data: { named_weapon_base: 'Scimitar', named_weapon_rules_missing: false } })
  expect(effectiveWeapon(c, entries, owned(name))).toMatchObject({ potency: 1, striking: 1, runes: ['Flaming'] })
  const weapon = owned(name)
  const active = { ...c, weapons: [{ ...weapon, warmingZephyrActive: true }] }
  expect(movementSpeeds(active, entries, { includeStatus: true }).find(speed => speed.name === 'Land')).toMatchObject({ status: 10 })
  expect(weaponAttack(c, entries, weapon).additionalDamage.some(damage => damage.source.includes('Scorch Song'))).toBe(false)
  for (const [striking, bonus] of [[1, 2], [2, 3], [3, 4], [4, 4]]) {
    expect(weaponAttack(active, entries, { ...weapon, striking }).additionalDamage).toContainEqual(
      expect.objectContaining({ source: "South Wind's Scorch Song (status)", value: `${bonus} fire` }))
  }
  const markup = renderToStaticMarkup(<WeaponList c={active} entries={entries} save={() => {}} />)
  expect(markup).toContain('Warming Zephyr')
  expect(markup).toContain('aria-label="Warming Zephyr active"')
  const statuses = renderToStaticMarkup(<StatusesContent c={active} entries={entries} save={() => {}} />)
  expect(statuses).toContain('aria-label="Warming Zephyr active (statuses)" checked=""')
  const summary = activeStatusNames({ c: active, entries })
  expect(summary).toContain('Warming Zephyr')
  const inactive = { ...active, weapons: [weapon] }
  expect(activeStatusNames({ c: inactive, entries })).not.toContain('Warming Zephyr')
  const dancer = { ...active, className: 'Cleric', deity: 'Sarenrae',
    feats: [{ name: 'Dervish Dance', type: 'Class Feat', level: 1 }] }
  expect(weaponAttack(dancer, entries, dancer.weapons[0]).traits).toContain('Finesse')
  const stacked = { ...active, level: 8, spells: [{ name: 'Tailwind', rank: 2, cantrip: false },
    { name: 'Embodiment of Battle', rank: 4, cantrip: false }], activeSpells: ['Tailwind', 'Embodiment of Battle'] }
  expect(movementSpeeds(stacked, entries).find(speed => speed.name === 'Land')?.feet).toBe(35)
  const damage = weaponAttack(stacked, entries, weapon).additionalDamage
  expect(damage.filter(item => item.source.includes('Scorch Song') || item.source.includes('Embodiment of Battle')))
    .toEqual([expect.objectContaining({ source: 'Embodiment of Battle (status)', value: '2' })])
})

it("adds Emblazon Armament's damage bonus to South Wind's Scorch Song", () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-5030', 'weapon-393', 'deity-292']
    .includes(String(hit._id))), 'pf2e')
  const weapon = owned("South Wind's Scorch Song")
  const cleric: Character = { ...c, className: 'Cleric', deity: 'Sarenrae', level: 20, weapons: [weapon],
    feats: [{ name: 'Emblazon Armament', type: 'Class Feat', level: 2 }] }
  const attack = weaponAttack(cleric, entries, weapon)
  expect(attack.emblazon).toEqual({ type: 'normal' })
  const baseline = weaponAttack({ ...cleric, feats: [] }, entries, weapon)
  expect(attack.damage).not.toBe(baseline.damage)
  const zephyr = { ...cleric, weapons: [{ ...weapon, warmingZephyrActive: true }] }
  const zephyrAttack = weaponAttack(zephyr, entries, zephyr.weapons[0])
  expect(zephyrAttack.emblazonDamage).toBe(0)
  expect(zephyrAttack.additionalDamage).toContainEqual(expect.objectContaining({ source: "South Wind's Scorch Song (status)" }))
})

it("uses Avenger's master weapon proficiency for Scorch Song at level 20", () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-5030', 'weapon-393', 'deity-292', 'class-37',
    'class-feature-751', 'class-feature-761'].includes(String(hit._id))), 'pf2e')
  const weapon = owned("South Wind's Scorch Song")
  const avenger: Character = { ...c, className: 'Rogue', subclass: 'Avenger', deity: 'Sarenrae', level: 20,
    abilities: { ...c.abilities, str: 10, dex: 24 },
    feats: [{ name: 'Dervish Dance (Avenger)', type: 'Archetype Feat', level: 2 }],
    weapons: [weapon] }
  expect(weaponAttack(avenger, entries, weapon)).toMatchObject({ rank: 3, attack: 36 })
})

it("displays Scorch Song as a scimitar and marks it favored only for a matching deity", () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-5030', 'weapon-393', 'deity-292']
    .includes(String(hit._id))), 'pf2e')
  const name = "South Wind's Scorch Song"
  const weapon = owned(name)
  const item = gearPickerEntries(entries, 'weapon').find(entry => entry.name === name)!
  expect(specificMagicItemName(item)).toBe(`${name} Scimitar`)
  for (const displayOnly of [false, true]) {
    const render = (deity?: string) => renderToStaticMarkup(<WeaponList
      c={{ ...c, className: 'Cleric', deity, weapons: [weapon] }} entries={entries} save={() => {}} displayOnly={displayOnly} />)
    const favored = render('Sarenrae')
    const ordinary = render()
    expect(favored).toContain('South Wind&#x27;s Scorch Song Scimitar (Favored)')
    expect(ordinary).toContain('South Wind&#x27;s Scorch Song Scimitar')
    expect(ordinary).not.toContain('South Wind&#x27;s Scorch Song Scimitar (Favored)')
    const living = renderToStaticMarkup(<WeaponList c={{ ...c, className: 'Cleric', deity: 'Sarenrae',
      feats: [{ name: 'Living Weapon', type: 'Class Feat', level: 1 }],
      weapons: [{ ...weapon, livingWeapon: true }] }} entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(living).toContain('South Wind&#x27;s Scorch Song Scimitar (Living) (Favored)')
  }
})

it("hides Scorch Song's orichalcum material without changing its effects", () => {
  const previous = getSettings().scimitarScaling
  onTestFinished(() => updateSettings({ scimitarScaling: previous }))
  updateSettings({ scimitarScaling: true })
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-5030', 'weapon-393']
    .includes(String(hit._id))), 'pf2e')
  const character = { ...c, level: 20 }
  const weapon = owned("South Wind's Scorch Song")
  expect(effectiveWeapon(character, entries, weapon).material).toBe('Orichalcum')
  expect(effectiveWeapon(character, entries, weapon).runes).toEqual(
    expect.arrayContaining(['Flaming (Greater)', 'Ashen (Greater)', 'Grievous', 'Serrating']))
  for (const displayOnly of [false, true]) {
    const render = (name: string, level: number, material?: string) => renderToStaticMarkup(<WeaponList
      c={{ ...character, level, weapons: [{ ...weapon, name, material }] }}
      entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(render(weapon.name, 20)).not.toContain('<span>Material</span>')
    if (!displayOnly) {
      expect(render('Scimitar', 20)).not.toContain('<span>Material</span>')
      expect(render(weapon.name, 10, 'Peachwood')).toContain('>Peachwood (Standard-Grade)</button>')
    }
  }
})

it('grants Sarenrae clerics and Avengers a scimitar that becomes Scorch Song at level 10', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-5030', 'weapon-393', 'equipment-2838']
    .includes(String(hit._id))), 'pf2e')
  for (const [className, subclass] of [['Cleric', undefined], ['Rogue', 'Avenger']] as const) {
    const character = { ...c, className, subclass, deity: 'Sarenrae' }
    const first = ownedWeapons(character, entries).find(weapon => weapon.name === 'Scimitar')!
    expect(first).toBeDefined()
    const upgraded = ownedWeapons({ ...character, level: 10, weapons: [first] }, entries)
      .find(weapon => weapon.id === first.id)!
    expect(upgraded.name).toBe("South Wind's Scorch Song")
    expect(effectiveWeapon({ ...character, level: 10, weapons: [first] }, entries, upgraded))
      .toMatchObject({ potency: 2, striking: 1 })
    const saved = { ...first, id: 'my-sword', runes: ['Serrating'], material: 'Silver' }
    expect(ownedWeapons({ ...character, level: 10, weapons: [saved] }, entries).find(weapon => weapon.id === saved.id))
      .toMatchObject({ ...saved, name: "South Wind's Scorch Song" })
    const converted = ownedWeapons({ ...character, level: 10, weapons: [saved] }, entries)
      .find(weapon => weapon.id === saved.id)!
    expect(ownedWeapons({ ...character, level: 1, weapons: [converted] }, entries).find(weapon => weapon.id === saved.id))
      .toMatchObject({ ...saved, name: 'Scimitar' })
  }
  expect(ownedWeapons({ ...c, className: 'Cleric', deity: 'Desna' }, entries)
    .some(weapon => weapon.name === 'Scimitar')).toBe(false)
})

it('scales both scimitars and Scorch Song without duplicating Flaming', () => {
  const previous = getSettings().scimitarScaling
  onTestFinished(() => updateSettings({ scimitarScaling: previous }))
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-5030', 'weapon-393', 'equipment-2838']
    .includes(String(hit._id))), 'pf2e')
  for (const name of ['Scimitar', "South Wind's Scorch Song"]) {
    const weapon = owned(name)
    const enhanced = effectiveWeapon({ ...c, level: 18 }, entries, weapon)
    expect(enhanced.material).toBe('Orichalcum')
    expect(enhanced.runes).toEqual(expect.arrayContaining(['Flaming (Greater)', 'Ashen (Greater)', 'Grievous', 'Serrating']))
    expect(enhanced.runes.filter(rune => /flaming/i.test(rune))).toHaveLength(1)
  }
  const sarenrae: ContentEntry = { ...bow('Sarenrae', false, false), kind: 'deity',
    data: { favored_weapon: 'Scimitar', sanctification: 'Holy', sanctification_required: true } }
  const avenger = { ...c, className: 'Rogue', subclass: 'Avenger', deity: 'Sarenrae', level: 20 }
  expect(effectiveWeapon(avenger, [...entries, sarenrae], owned("South Wind's Scorch Song")).runes)
    .toEqual(expect.arrayContaining(['Flaming (Greater)', 'Ashen (Greater)', 'Grievous', 'Serrating']))
  const avengerRunes = effectiveWeapon(avenger, [...entries, sarenrae], owned("South Wind's Scorch Song")).runes
  expect(avengerRunes).not.toContain('Holy')
  expect(avengerRunes).not.toContain('Astral (Greater)')
  const otherDeity = { ...sarenrae, name: 'Other Deity' }
  const otherRunes = effectiveWeapon({ ...avenger, deity: otherDeity.name }, [...entries, otherDeity], owned("South Wind's Scorch Song")).runes
  expect(otherRunes).toEqual(expect.arrayContaining(['Holy', 'Astral (Greater)']))
  updateSettings({ scimitarScaling: false })
  expect(effectiveWeapon({ ...c, level: 18 }, entries, owned('Scimitar')).runes).toEqual([])
  expect(effectiveWeapon({ ...c, level: 18 }, entries, owned("South Wind's Scorch Song")).runes).toEqual(['Flaming'])
})

it('implements Stoneraiser Javelin and Heat-seeking Harpoon from their official entries', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-648', 'equipment-5238', 'weapon-429', 'weapon-336']
    .includes(String(hit._id))), 'pf2e')
  const javelin = 'Stoneraiser Javelin'
  const harpoon = 'Heat-seeking Harpoon'
  const options = gearPickerEntries(entries, 'weapon')
  expect(options.find(entry => entry.name === javelin)).toMatchObject({
    level: 11, data: { named_weapon_base: 'Javelin', named_weapon_rules_missing: false },
  })
  expect(options.find(entry => entry.name === harpoon)).toMatchObject({
    level: 5, data: { named_weapon_base: 'Harpoon', named_weapon_rules_missing: false },
  })
  expect(effectiveWeapon(c, entries, owned(javelin))).toMatchObject({ potency: 2, striking: 1, runes: ['Returning', 'Grievous', 'Impossible'] })
  const withMaterial = { ...owned(javelin), material: 'Cold Iron' }
  expect(effectiveWeapon(c, entries, withMaterial).material).toBe('Orichalcum')
  expect(withMaterial.material).toBe('Cold Iron')
  expect(effectiveWeapon(c, entries, { ...owned(javelin), runes: ['Grievous', 'Impossible'] }).runes)
    .toEqual(['Returning', 'Grievous', 'Impossible'])
  for (const [level, impactful] of [[9, undefined], [10, 'Impactful'], [16, 'Impactful'], [17, 'Impactful (Greater)']] as const) {
    const runes = effectiveWeapon({ ...c, level }, entries, owned(javelin)).runes
    expect(runes.filter(name => /Impactful/.test(name))).toEqual(impactful ? [impactful] : [])
  }
  for (const savedRune of ['Impactful', 'Impactful (Greater)', 'Greater Impactful']) {
    const saved = { ...owned(javelin), runes: [savedRune] }
    const runes = effectiveWeapon({ ...c, level: 17 }, entries, saved).runes
    expect(runes.filter(name => /Impactful/.test(name))).toEqual(['Impactful (Greater)'])
    expect(saved.runes).toEqual([savedRune])
  }
  expect(effectiveWeapon({ ...c, level: 10 }, entries, { ...owned(javelin), runes: ['Greater Impactful'] }).runes)
    .toContain('Impactful (Greater)')
  expect(effectiveWeapon(c, entries, owned(harpoon))).toMatchObject({ potency: 1, striking: 1 })
  expect(weaponAttack(c, entries, owned(javelin))).toMatchObject({ range: 60, damage: '2d6+2 P' })
  expect(weaponAttack(c, entries, owned(harpoon))).toMatchObject({ range: 30, damage: '2d8+2 P' })
  for (const displayOnly of [false, true]) {
    const render = (name: string) => renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [owned(name)] }}
      entries={entries} save={() => {}} displayOnly={displayOnly} />)
    const javelinMarkup = render(javelin)
    expect(javelinMarkup).not.toContain('aria-label="Weapon material"')
    expect(javelinMarkup).not.toContain('Add one Stoneraiser Javelin to stack')
    expect(javelinMarkup).toContain('>Returning</button>')
    expect(javelinMarkup).toContain('>Grievous</button>')
    expect(javelinMarkup).toContain('>Impossible</button>')
    expect(javelinMarkup).toContain('Raise Stalagmites')
    expect(javelinMarkup).toContain('aria-label="Roll Stoneraiser Javelin stalagmites: Damage"')
    expect(javelinMarkup).toContain('4d4 piercing')
    expect(javelinMarkup).toContain('DC 28 Reflex')
    expect(javelinMarkup).toContain('Spend Stoneraiser Javelin use 1')
    const huntedMarkup = renderToStaticMarkup(<WeaponList c={{ ...c, className: 'Ranger', level: 10, huntPreyActive: true, weapons: [owned(javelin)] }}
      entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(huntedMarkup).toContain('1d6+2 Persistent Bleed')
    const unhuntedMarkup = renderToStaticMarkup(<WeaponList c={{ ...c, className: 'Ranger', level: 10, weapons: [owned(javelin)] }}
      entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(unhuntedMarkup).toContain('Against your hunted prey: 1d6+2 persistent bleed damage.')
    expect(unhuntedMarkup).not.toContain('1d6+2 Persistent Bleed')
    const scaledMarkup = renderToStaticMarkup(<WeaponList c={{ ...c, level: 17, weapons: [owned(javelin)] }}
      entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(scaledMarkup).toContain('>Impactful (Greater)</button>')
    expect(scaledMarkup).toContain('1d6 Force')
    const harpoonMarkup = render(harpoon)
    expect(harpoonMarkup).toContain('>Tethered</button>')
    expect(harpoonMarkup).toContain('warm-blooded targets')
    expect(harpoonMarkup).toContain('concealment from visual barriers')
    expect(harpoonMarkup).not.toContain('Named weapon enhancement details unavailable')
  }
})

it('implements Debilitating Dart as a returning dart with its conditional saving throw penalty', () => {
  const item = mapAonHit({ _id: 'equipment-5017', _source: {
    name: 'Debilitating Dart', category: 'equipment', level: 9, price: 65000, bulk: 0.1,
    item_subcategory: 'Specific Magic Weapons', trait: ['Magical'],
    markdown: '**Base Weapon** [Dart](/Weapons.aspx?ID=426)\n\n---\n\nForged from black steel, this _[+1 striking ](/Equipment.aspx?ID=2861) [returning ](/Equipment.aspx?ID=2845) [dart](/Weapons.aspx?ID=426)_ is etched with runes.',
  } }, 'pf2e')!
  const dart: ContentEntry = { ...bow('Dart', false, false), traits: ['Agile', 'Thrown'],
    data: { weapon_type: 'Ranged', weapon_category: 'Simple', weapon_group: 'Dart', hands: 1, range: 20, damage: '1d4 piercing' } }
  for (const entries of [[item, dart], [item, dart, rune('Returning')]]) {
    const choices = gearPickerEntries(entries, 'weapon').filter(entry => entry.name === item.name)
    expect(choices).toHaveLength(1)
    expect(choices[0]).toMatchObject({ level: 9, data: { price: 65000, named_weapon_base: 'Dart', named_weapon_rules_missing: false } })
    expect(effectiveWeapon(c, entries, owned(item.name))).toMatchObject({ potency: 1, striking: 1, material: 'Orichalcum', runes: ['Returning'] })
    expect(weaponAttack(c, entries, owned(item.name))).toMatchObject({ range: 20, damage: '2d4+2 piercing', item: 1 })
    const level19 = { ...c, level: 19 }
    const level20 = { ...c, level: 20 }
    expect(effectiveWeapon({ ...c, level: 9 }, entries, owned(item.name)).runes).toEqual(['Returning'])
    expect(effectiveWeapon({ ...c, level: 10 }, entries, owned(item.name)).runes).toEqual(['Returning'])
    expect(effectiveWeapon({ ...c, level: 16 }, entries, owned(item.name)).runes).toEqual(['Returning'])
    expect(effectiveWeapon(level19, entries, owned(item.name)).runes).toEqual(['Returning'])
    expect(effectiveWeapon(level20, entries, owned(item.name))).toMatchObject({ material: 'Orichalcum', runes: ['Returning', 'Impossible'] })
    expect(weaponAttack(level20, entries, owned(item.name)).range).toBe(40)
    expect(effectiveWeapon(level20, entries, { ...owned(item.name), runes: ['Impossible'] }).runes).toEqual(['Returning', 'Impossible'])
    expect(effectiveWeapon({ ...c, level: 10 }, entries, { ...owned(item.name), runes: ['Greater Impactful'] }).runes)
      .toEqual(['Returning', 'Greater Impactful'])
    for (const displayOnly of [false, true]) {
      const html = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [owned(item.name)] }} entries={entries} save={() => {}} displayOnly={displayOnly} />)
      expect(html).toContain('>Returning</button>')
      expect(html).toContain('>Thrown 20</button>')
      expect(html).toContain('-2 status penalty to its next saving throw against a magical effect within 1 round')
      expect(html).toContain('immune to this effect for 24 hours')
      expect(html).not.toContain('Named weapon enhancement details unavailable')
      expect(html).toContain('<summary>Debilitating</summary><p>A creature struck and damaged takes a -2 status penalty')
      expect(html).not.toContain('aria-label="Debilitating Dart note"')
      expect(html).not.toContain('<summary>Summary')
      const maxLevel = renderToStaticMarkup(<WeaponList c={{ ...level20, weapons: [owned(item.name)] }} entries={entries} save={() => {}} displayOnly={displayOnly} />)
      expect(maxLevel).toContain('>Impossible</button>')
      expect(maxLevel).not.toContain('>Cunning</button>')
      expect(maxLevel).not.toContain('>Impactful</button>')
      expect(maxLevel).not.toContain('>Impactful (Greater)</button>')
      expect(maxLevel).not.toContain('1d6 Force')
      expect(maxLevel).not.toContain(' + Cunning')
      expect(maxLevel).toContain('>Thrown 40</button>')
      expect(maxLevel).not.toContain('>Orichalcum</button>')
    }
  }
  expect(gearPickerEntries([item], 'weapon').some(entry => entry.name === item.name)).toBe(false)
})

it('places passive strike effects beside damage and hides duplicate summaries', () => {
  const item: ContentEntry = { ...winter, id: 'hunter', name: 'Splithead Bow', description: [
    'Base Weapon Composite Longbow. A +1 magic composite longbow.',
    'A creature struck by this bow is dazzled for 1 round.',
    'Activate\u2014Dazzling Arrow (light) Frequency once per day; Effect Fire an arrow.',
  ].join('\n\n') }
  const entries = [item, bow('Composite Longbow', true)]
  for (const displayOnly of [false, true]) {
    const html = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [owned(item.name)] }} entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(html).toMatch(/Damage 1d8\+1 Piercing<\/button><\/span><\/span><button[^>]*aria-label="Splithead Bow note"/)
    expect(html).toContain('A creature struck by this bow is dazzled for 1 round.')
    expect(html).toContain('<summary>Dazzling Arrow ')
    expect(html).not.toContain('<summary>Summary')
  }
})

it.each([
  [1, 1, 1, 'Standard'], [10, 2, 1, 'Standard'], [12, 2, 2, 'Standard'],
  [16, 3, 2, 'Standard'], [18, 3, 2, 'High'], [19, 3, 3, 'High'],
] as const)("locks every Hunter's Dawn form to Peachwood and scales fundamentals at level %i", (level, potency, striking, grade) => {
  const item: ContentEntry = { ...winter, id: 'dawn', name: "Hunter's Dawn", level: 5,
   description: "Base Weapon Club. _Hunter's Dawn_ is a _+3 [greater striking](/Equipment.aspx?ID=280) [speed](/Equipment.aspx?ID=304) [ghost touch](/Equipment.aspx?ID=297) [club](/Weapons.aspx?ID=2)_. " }
  const bases: ContentEntry[] = ['Club', 'Gaff', 'War Gavel', 'Javelin'].map(name => ({
    ...bow(name, false), data: { damage: '1d6 piercing', weapon_type: name === 'Javelin' ? 'Ranged' : 'Melee',
      weapon_category: 'Simple', hands: 1, range: name === 'Javelin' ? 30 : 0 },
  }))
  const entries = [item, ...bases, rune('Astral'), rune('Astral (Greater)'), rune('Ghost Touch'), rune('Returning')]
  const options = gearPickerEntries(entries, 'weapon').filter(entry => entry.data.named_weapon_source === item.name)
  expect(options.map(entry => entry.name)).toEqual(["Hunter's Dawn (Gaff)", "Hunter's Dawn (War Gavel)"])
  const forms = makeNamedWeaponEntries(entries, entries.filter(entry => entry.data.item_subcategory === 'Weapon Property Runes'))
    .filter(entry => entry.data.named_weapon_source === item.name && !entry.data.named_weapon_resolver_only)
  expect(forms).toHaveLength(2)
  expect(makeNamedWeaponEntries(entries, entries.filter(entry => entry.data.item_subcategory === 'Weapon Property Runes'))
    .find(entry => entry.name === "Hunter's Dawn (Javelin)")?.data).toMatchObject({ named_weapon_base: 'Javelin', range: 60 })
    for (const form of forms) {
    expect(form.description).toContain('Returning')
    expect(form.description.toLowerCase()).not.toContain('ghost touch')
    expect(form.data.named_weapon_runes).toContain('Returning')
    expect(form.data.named_weapon_runes).not.toContain('Ghost Touch')
  }
  for (const entry of forms) {
    const weapon: OwnedWeapon = { ...owned(entry.name), material: 'Orichalcum', runes: ['Flaming'] }
    const character = { ...c, level, weapons: [weapon] }
    const before = JSON.stringify(character)
    const effective = effectiveWeapon(character, entries, weapon)
    expect(effective).toMatchObject({
      material: `Peachwood (${grade}-Grade)`, potency: Math.max(potency, 3), striking: Math.max(striking, 2),
      runes: expect.arrayContaining(['Flaming']),
    })
    expect(effective.runes).toContain(level >= 15 ? 'Astral (Greater)' : 'Astral')
    expect(effective.runes).toContain('Returning')
    expect(effective.runes).not.toContain('Ghost Touch')
    expect(effectiveWeapon(character, entries, weapon)?.runes).not.toContain('Quickstrike')
    const markup = renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} />)
    expect(markup).not.toContain(`>Peachwood (${grade}-Grade)</button>`)
    expect(markup).not.toContain('aria-label="Weapon material"')
    expect(markup).not.toContain(`aria-label="Remove Peachwood (${grade}-Grade) material"`)
    expect(markup).not.toContain('<label>Potency')
    expect(markup).not.toContain('<label>Striking')
    expect(markup).not.toContain('aria-label="Fundamental runes"')
    expect(markup).toContain('[Astral](/Equipment.aspx?ID=2832)')
    expect(markup).toContain('Ranged (60) Attack')
    const javelinAttack = weaponAttack(character, entries, { ...owned("Hunter's Dawn (Javelin)"), id: weapon.id })
    expect(javelinAttack).toMatchObject({
      range: 60,
      damage: expect.stringContaining(`${level >= 19 ? 4 : 3}d6`),
    })
    if (level === 19) expect(javelinAttack.damage).toContain('4d6')
    expect(markup).not.toContain('[speed](/Equipment.aspx?ID=304)')
    expect(JSON.stringify(character)).toBe(before)
  }
})

it.each([
  ["Horselord's Longbow", 6, 25000, 2, '+1 striking', 1, [], 100],
  ['Splithead Bow', 7, 36000, 2, '+1 striking hauling', 1, ['Hauling'], 100],
  ["Hunter's Anthem", 11, 130000, 2, '+2 striking', 2, [], 100],
  ['Mammoth Bow', 12, 200000, 4, '+2 striking', 2, [], 180],
] as const)('implements %s among the four composite longbows without changing its price or magic', (name, level, price, bulk, magic, potency, runes, range) => {
  const item = mapAonHit({ _id: name, _source: {
    name, category: 'equipment', level, price, bulk, item_subcategory: 'Specific Magic Weapons',
    markdown: `**Base Weapon** [${name === 'Mammoth Bow' ? 'Composite Longbow' : 'Longbow'}](/Weapons.aspx?ID=1)\n\nA ${magic} longbow.`,
  } }, 'pf2e')!
  const entries = [...catalog, bow('Longbow', true, false), item, rune('Hauling')]
  const choices = gearPickerEntries(entries, 'weapon').filter(entry => entry.data.named_weapon_source === name)
  expect(choices).toHaveLength(1)
  expect(choices[0]).toMatchObject({ name, level, data: { price, bulk, named_weapon_base: 'Composite Longbow' } })
  expect(choices[0].traits).toContain('Propulsive')
  expect(weaponAttack(c, entries, owned(name))).toMatchObject({ damage: '2d8+1 piercing', range })
  expect(effectiveWeapon(c, entries, owned(name))).toMatchObject({ potency, striking: 1, runes: [...runes] })
  if (name === 'Mammoth Bow') {
    expect(specificMagicItemName(choices[0])).toBe('Mammoth Composite Longbow')
    const runesAt = (level: number) => effectiveWeapon({ ...c, level }, entries, owned(name)).runes
    expect(runesAt(9)).toEqual(['Grievous'])
    expect(runesAt(10)).toEqual(['Grievous', 'Impactful'])
    expect(runesAt(17)).toEqual(['Grievous', 'Impactful (Greater)'])
    expect(runesAt(20)).toEqual(['Grievous', 'Impactful (Greater)', 'Impossible'])
    expect(weaponAttack({ ...c, level: 20 }, entries, owned(name)).range).toBe(360)
    const attack = weaponAttack(c, entries, owned(name))
    expect(attack.traits).toContain('Volley 50 ft.')
    expect(attack.traits).not.toContain('Volley 30 ft.')
    expect(attack.additionalDamage).toContainEqual(expect.objectContaining({ value: '2d6 piercing' }))
    const character = { ...c, level: 20, weapons: [owned(name)] }
    for (const displayOnly of [false, true]) {
      const markup = renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} displayOnly={displayOnly} />)
      expect(markup).toContain('Mammoth Composite Longbow (Large)')
      expect(markup).toContain('1d6 Force')
    }
    const deity: ContentEntry = { ...bow('Erastil', false), kind: 'deity',
      data: { favored_weapon: 'Composite Longbow' } }
    const vindicator = { ...character, className: 'Ranger', subclass: 'Vindication', deity: 'Erastil', level: 20 }
    const withDeity = [...entries, deity]
    expect(isFavoredWeapon(vindicator, withDeity, name)).toBe(true)
    expect(effectiveWeapon(vindicator, withDeity, owned(name)).material).toBe('Orichalcum')
    expect(renderToStaticMarkup(<WeaponList c={vindicator} entries={withDeity} save={() => {}} />))
      .toContain('aria-label="Weapon material"')
    let editing: Character = vindicator
    const save = (patch: Partial<Character>) => { editing = { ...editing, ...patch } }
    changeControl(WeaponList({ c: editing, entries: withDeity, save }), 'Weapon material', 'Peachwood')
    const chosen = editing.weapons![0]
    expect(chosen.material).toBe('Peachwood')
    expect(effectiveWeapon(vindicator, withDeity, chosen).material).toBe('Peachwood')
    expect(renderToStaticMarkup(<WeaponList c={{ ...vindicator, weapons: [chosen] }} entries={withDeity} save={() => {}} />))
      .toContain('aria-label="Remove Peachwood material"')
    const giant = { ...character, className: 'Barbarian', subclass: 'Giant', giantWeaponId: 'bow' }
    expect(effectiveWeapon(giant, entries, owned(name)).material).toBe('Orichalcum')
    expect(effectiveWeapon(giant, entries, chosen).material).toBe('Peachwood')
    expect(renderToStaticMarkup(<WeaponList c={giant} entries={entries} save={() => {}} />))
      .toContain('aria-label="Weapon material"')
    const previous = getSettings().mammothBowRunes
    onTestFinished(() => updateSettings({ mammothBowRunes: previous }))
    updateSettings({ mammothBowRunes: false })
    expect(effectiveWeapon(c, entries, owned(name)).runes).toEqual([])
    expect(weaponAttack(c, entries, owned(name)).range).toBe(180)
  }
})

it('offers Oathbow as a composite longbow with the Swear Oath action', () => {
  const entries = [...catalog, OATHBOW]
  const choices = gearPickerEntries(entries, 'weapon').filter(entry => entry.data.named_weapon_source === 'Oathbow')
  expect(choices).toHaveLength(1)
  expect(choices[0].data.named_weapon_base).toBe('Composite Longbow')
  expect(specificMagicItemName(choices[0])).toBe('Oathbow Composite Longbow')
  expect(effectiveWeapon(c, entries, owned('Oathbow'))).toMatchObject({ potency: 1, striking: 1 })
  expect(namedWeaponAbilities(weaponEntry(entries, 'Oathbow')))
    .toContainEqual(expect.objectContaining({ name: 'Swear Oath', actions: 'Single Action' }))
})

it('keeps specific bow activation costs and conditional damage rather than granting blanket bonuses', () => {
  const anthem = mapAonHit({ _id: 'anthem', _source: {
    name: "Hunter's Anthem", category: 'equipment', item_subcategory: 'Specific Magic Weapons',
    markdown: '**Base Weapon** [Longbow](/Weapons.aspx?ID=1)\n\nA +2 striking longbow.\n\n'
      + '**Activate\u2014Song of the Bow** <actions string="Two Actions" /> **Frequency** once per day; **Effect** DC 28 basic Fortitude save.',
  } }, 'pf2e')!
  const entries = [...catalog, anthem]
  const attack = weaponAttack(c, entries, owned(anthem.name))
  expect(attack.additionalDamage).not.toContainEqual(expect.objectContaining({ value: '1d6 sonic vs. hunted prey' }))
  expect(effectiveWeapon(c, entries, owned(anthem.name)).runes).not.toContain('Thundering')
  const savedWeapon = { ...owned(anthem.name), material: 'Orichalcum' }
  for (const [level, material] of [[11, 'Peachwood (Standard-Grade)'], [18, 'Peachwood (High-Grade)']] as const) {
    const character = { ...c, level, weapons: [savedWeapon] }
    expect(effectiveWeapon(character, entries, savedWeapon).material).toBe(material)
    for (const displayOnly of [false, true]) {
      const markup = renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} displayOnly={displayOnly} />)
      expect(markup).not.toContain('aria-label="Weapon material"')
      expect(markup).not.toContain('aria-label="Remove Peachwood')
      expect(markup).not.toContain('>Peachwood')
    }
  }
  const giant = { ...c, level: 20, className: 'Barbarian', subclass: 'Giant', giantWeaponId: savedWeapon.id }
  expect(effectiveWeapon(giant, entries, savedWeapon).material).toBe('Peachwood (High-Grade)')
  expect(savedWeapon.material).toBe('Orichalcum')
  const hunting = { ...c, huntPreyActive: true }
  for (const [level, dc, rune] of [[11, 24, 'Thundering'], [15, 34, 'Thundering (Greater)']] as const) {
    const markup = renderToStaticMarkup(<WeaponList c={{ ...hunting, level, weapons: [owned(anthem.name)] }} entries={entries} save={() => {}} />)
    expect(markup).toContain(`DC ${dc} Fortitude or deafened`)
    expect(markup).toContain(`${rune} *</button>`)
  }
  const inactive = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [owned(anthem.name)] }} entries={entries} save={() => {}} />)
  expect(inactive).not.toContain('Thundering *</button>')
  expect(effectiveWeapon(hunting, entries, owned(anthem.name)).runes).toContain('Thundering')
  expect(effectiveWeapon({ ...hunting, level: 15 }, entries, owned(anthem.name)).runes).toContain('Thundering (Greater)')
  expect(namedWeaponAbilities(weaponEntry(entries, anthem.name)))
    .toContainEqual(expect.objectContaining({ name: 'Song of the Bow', actions: 'Two Actions' }))
})

it('offers only artifact Wintershot as a composite longbow and suppresses non-artifact Wintershot', () => {
  const choices = gearPickerEntries(catalog, 'weapon').filter(entry => entry.data.named_weapon)
  expect(choices.map(entry => entry.name)).toEqual(['Wintershot (Artifact)'])
  expect(choices[0].data.named_weapon_base).toBe('Composite Longbow')
  const attack = weaponAttack(c, catalog, owned(choices[0].name))
  expect(attack.range).toBe(200)
  expect(attack.damage).toBe('4d8+1 piercing')
  expect(attack.traits).toContain('Propulsive')
  expect(attack.traits).toContain('Volley 30 ft.')
  expect(choices.every(isMagicItem)).toBe(true)
  expect(choices[0].source).toBe('homebrew')
  expect(gearPickerEntries([...catalog, winter], 'weapon').filter(entry => entry.data.named_weapon_source === 'Wintershot'))
    .toEqual([])
  expect(winter.kind).toBe('item')
  expect(catalog[0].traits).toEqual(['Deadly d10', 'Propulsive'])
  expect(weaponAttack(c, catalog, JSON.parse(JSON.stringify(owned('Wintershot')))).damage).toBe(attack.damage)
})

it('applies Wintershot fundamental and Frost runes, preserves upgrades, and shows its manual activations in both views', () => {
  const weapon = owned('Wintershot (Artifact)')
  expect(effectiveWeapon(c, catalog, weapon)).toMatchObject({ potency: 3, striking: 3, material: 'Orichalcum', runes: ['Frost (Greater)', 'Holy', 'Impossible', 'Grievous'] })
  expect(effectiveWeapon(c, catalog, { ...weapon, potency: 3, striking: 3, runes: ['Frost', 'Holy'] }))
    .toMatchObject({ potency: 3, striking: 3, runes: expect.arrayContaining(['Frost (Greater)', 'Holy', 'Grievous', 'Impossible', 'Frost']) })
  for (const displayOnly of [false, true]) {
    const markup = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [weapon] }} entries={catalog} save={() => {}} displayOnly={displayOnly} />)
    expect(markup).toContain('1d6 Cold')
    expect(markup).toContain('Frost (Greater): DC 34 Fortitude or slowed 1')
    const huntedMarkup = renderToStaticMarkup(<WeaponList c={{ ...c, className: 'Ranger', level: 10, huntPreyActive: true, weapons: [weapon] }}
      entries={catalog} save={() => {}} displayOnly={displayOnly} />)
    expect(huntedMarkup).toContain('Bow: If the target is adjacent to a surface')
    const unhuntedMarkup = renderToStaticMarkup(<WeaponList c={{ ...c, className: 'Ranger', level: 10, weapons: [weapon] }}
      entries={catalog} save={() => {}} displayOnly={displayOnly} />)
    expect(unhuntedMarkup).toContain('Bow: Against your hunted prey: If the target is adjacent to a surface')
    const activations = [...markup.matchAll(/<details>([\s\S]*?)<\/details>/g)].map(match => match[1])
      .filter(text => !text.startsWith('<summary>Summary '))
    expect(activations).toHaveLength(3)
    expect(activations[0]).toContain('<summary>Auroral Shine ')
    expect(activations[0]).toContain('aria-label="Single Action"')
    expect(activations[0]).toContain('once per minute')
    expect(activations[0]).toContain('DC 43 Fortitude')
    expect(activations[0]).toContain('<p>Critical Success Unaffected.</p>')
    expect(activations[0]).not.toContain('Signal Flare')
    expect(activations[1]).toContain('<summary>Rimecrust ')
    expect(activations[1]).toContain('once per day')
    expect(activations[1]).toContain('DC 43 Fortitude')
    expect(activations[2]).toContain('<summary>Signal Flare ')
    expect(activations[2]).toContain('Counteract rank 9')
    expect(markup).not.toContain('Wintershot activation details unavailable.')
    expect(markup).not.toContain('aria-label="Wintershot note"')
    expect(markup).toContain('1 (hold)')
    expect(markup).toContain('2 (shoot)')
    if (!displayOnly) {
      expect(markup).toContain('Built into Wintershot')
      expect(markup).not.toContain('aria-label="Remove Frost"')
    }
  }
  expect(weapon.runes).toEqual([])
})

it('omits the Wintershot summary strike asterisk while retaining its abilities', () => {
  const artifact = { ...winterArtifact, description: winterArtifact.description.replace(
    'This +3 major striking greater frost holy composite shortbow ignores mist and precipitation.',
    'Wintershot is a +3 major striking greater frost holy composite shortbow. When making a Strike with Wintershot, targets don’t gain concealment from the effects of mist or precipitation, and circumstance penalties to attacks imparted from strong winds are negated.') }
  const entries = catalog.map(entry => entry.id === artifact.id ? artifact : entry)
  for (const displayOnly of [false, true]) {
    const markup = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [owned('Wintershot (Artifact)')] }}
      entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(markup).not.toContain('Wintershot (Artifact) note')
    expect(markup).not.toContain('aria-label="Wintershot note"')
    expect(markup).toContain('Auroral Shine')
  }
})

it('resolves former Wintershot bow names to the artifact composite longbow', () => {
  const artifact = { ...winter, name: 'Wintershot (Artifact)', id: 'wintershot-artifact', level: 20,
    traits: [...winter.traits, 'Artifact'],
    data: { ...winter.data, item_subcategory: '', item_category: 'Artifacts' },
    description: 'Wintershot is a +3 major striking greater frost holy composite shortbow. Auroral Shine requires DC 43 Fortitude.' }
  const entries = [...catalog.filter(entry => entry !== winterArtifact), artifact]
  expect(effectiveWeapon(c, entries, owned('Wintershot (Artifact) (Shortbow)')))
    .toMatchObject({ potency: 3, striking: 3, material: 'Orichalcum', runes: ['Frost (Greater)', 'Holy', 'Impossible', 'Grievous'] })
  expect(weaponAttack(c, entries, owned('Wintershot (Artifact) (Longbow)')).damage).toBe('4d8+1 piercing')
  expect(weaponAttack(c, entries, owned('Wintershot (Longbow)')).damage).toBe('4d8+1 piercing')
  expect(weaponEntry(entries, 'Wintershot (Artifact)')?.level).toBe(20)
  expect(gearPickerEntries(entries, 'weapon').filter(entry => entry.data.named_weapon_source === 'Wintershot (Artifact)'))
    .toHaveLength(1)
  expect(specificMagicItemName(gearPickerEntries(entries, 'weapon')
    .find(entry => entry.data.named_weapon_source === 'Wintershot (Artifact)'))).toBe('Wintershot Composite Longbow')
  for (const displayOnly of [false, true]) {
    const html = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [owned('Wintershot (Artifact) (Longbow)')] }}
      entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(html).toContain('>Wintershot Composite Longbow</button>')
    expect(html).not.toContain('>Wintershot (Artifact)')
    expect(html).not.toContain('aria-label="Remove Grievous rune"')
  }
})

it.each(['Shortbow', 'Longbow'])('shows all artifact activations and outcomes for %s without using standard-bow rules', type => {
  const artifact = mapAonHit({ _id: 'artifact', _source: {
    name: 'Wintershot (Artifact)', category: 'equipment', level: 20,
    markdown: [
      'Wintershot is a +3 major striking greater frost holy composite shortbow.',
      '**Activate\u2014Auroral Shine** <actions string="Single Action" /> (cold, concentrate, light) **Frequency** once per minute; **Effect** Wintershot can\u2019t use this activation. Fire an arrow; on a hit, attempt a DC 43 Fortitude save instead of damage.',
      '**Critical Success** Unaffected.<br /> **Success** Dazzled for 2 rounds; invisible becomes concealed.<br /> **Failure** 6d6 persistent cold damage; lights last 1 minute.<br /> **Critical Failure** 6d6 persistent cold damage; lights last 10 minutes.',
      '**Activate\u2014Signal Flare** <actions string="Single Action" /> (light, manipulate) **Frequency** once per hour; **Effect** Wintershot fires a beacon 500 feet upward. Counteract rank 9 with a +25 modifier (+30 against a fiend\u2019s darkness).',
      '**Activate\u2014Rimecrust** <actions string="Two Actions" /> (cold, concentrate, incapacitation) **Effect** One creature within 30 feet attempts a DC 43 Fortitude save, then becomes temporarily immune for 24 hours.',
      '**Critical Success** Unaffected.<br /> **Success** Off-guard until its next turn; cold immunity applies.<br /> **Failure** Slowed 1 and off-guard for 1 minute, or until it Escapes (DC 43).<br /> **Critical Failure** Slowed 1 and restrained until it Escapes (DC 43), then slowed 1 and off-guard for 1 minute.',
      '_Nethys Note: unrelated reference._',
    ].join('\n\n'),
  } }, 'pf2e')!
  const entries = [...catalog.filter(entry => entry !== winterArtifact), artifact]
  const name = `Wintershot (Artifact) (${type})`
  const parsed = namedWeaponAbilities(weaponEntry(entries, name))
  expect(parsed.map(activation => activation.name)).toEqual(['Summary', 'Auroral Shine', 'Rimecrust', 'Signal Flare'])
  expect(parsed[1].paragraphs).toHaveLength(5)
  expect(parsed[2].paragraphs).toHaveLength(5)
  for (const displayOnly of [false, true]) {
    const markup = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [owned(name)] }}
      entries={entries} save={() => {}} displayOnly={displayOnly} />)
    const activations = [...markup.matchAll(/<details>([\s\S]*?)<\/details>/g)].map(match => match[1])
      .filter(text => !text.startsWith('<summary>Summary '))
    expect(activations).toHaveLength(3)
    expect(activations[0]).toContain('once per minute')
    expect(activations[0]).toContain('DC 43 Fortitude')
    expect(activations[0]).toContain('Wintershot can\u2019t use this activation')
    expect(activations[0]).toContain('<p>Failure 6d6 persistent cold damage; lights last 1 minute.</p>')
    expect(activations[0]).toContain('<p>Critical Failure 6d6 persistent cold damage; lights last 10 minutes.</p>')
    expect(activations[2]).toContain('once per hour')
    expect(activations[2]).toContain('Counteract rank 9')
    expect(activations[2]).toContain('+25 modifier (+30')
    expect(activations[1]).toContain('aria-label="Two Actions"')
    expect(activations[1]).toContain('temporarily immune for 24 hours')
    expect(activations[1]).toContain('Escapes (DC 43)')
    expect(activations[1]).toContain('restrained')
    expect(activations.join('')).not.toMatch(/Nethys Note|DC 34|once per 10 minutes|rank 7/)
  }
})

it('reports missing Wintershot activation text instead of silently hiding its abilities', () => {
  const incomplete = { ...winterArtifact, description: 'Base Weapon Composite Shortbow. A +3 major striking composite shortbow.' }
  const markup = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [owned(winter.name)] }}
    entries={catalog.map(entry => entry.id === winterArtifact.id ? incomplete : entry)} save={() => {}} displayOnly />)
  expect(markup).toContain('Wintershot activation details unavailable. Sync content or open its item description.')
})

it('uses each named tier rather than applying the stronger family version to every bow', () => {
  const description = 'Base Weapon Composite Shortbow. A +2 greater striking thundering composite shortbow.\n\nSinging Shortbow\n\nPrice 4500 gp.\n\nGreater Singing Shortbow\n\nThe weapon is a +3 greater striking greater thundering composite shortbow.'
  const base = { ...winter, name: 'Singing Shortbow', id: 'singing', description }
  const greater = { ...base, name: 'Greater Singing Shortbow', id: 'singing-greater', level: 18 }
  const entries = [...catalog, base, greater]
  expect(effectiveWeapon(c, entries, owned('Singing Shortbow (Shortbow)')))
    .toMatchObject({ potency: 2, striking: 2, runes: ['Thundering'] })
  expect(effectiveWeapon(c, entries, owned('Greater Singing Shortbow (Longbow)')))
    .toMatchObject({ potency: 3, striking: 2, runes: ['Thundering (Greater)'] })
})

it('makes named bow versions composite longbows without creating crossbow variants', () => {
  const hunter = { ...winter, name: "Hunter's Bow", id: 'hunter',
    description: 'Base Weapon Shortbow. A +1 magic shortbow.' }
  const crossbow = { ...hunter, name: 'Tidal Crossbow', id: 'crossbow', description: 'Base Weapon Crossbow. A +2 striking crossbow.' }
  const entries = [...catalog, bow('Shortbow', false, false), bow('Longbow', true, false), hunter, crossbow]
  const variant = weaponEntry(entries, "Hunter's Bow (Longbow)")
  expect(variant?.data.named_weapon_base).toBe('Composite Longbow')
  expect(variant?.traits).toContain('Propulsive')
  expect(effectiveWeapon(c, entries, owned("Hunter's Bow (Longbow)"))).toMatchObject({ potency: 1, striking: 0 })
  expect(gearPickerEntries(entries, 'weapon').some(entry => entry.name.startsWith('Tidal Crossbow'))).toBe(false)
})

it('applies Erastil moderate boon to the artifact composite longbow and saved native magic longbows', () => {
  const native = { ...winter, id: 'native-longbow', name: "Hunter's Anthem",
    description: 'Base Weapon Composite Longbow. A +2 greater striking composite longbow.' }
  const entries = [...catalog, native]
  const blessed = { ...c, deity: 'Erastil', divineIntercessions: { Erastil: ['moderate-boon'] } }
  for (const name of ['Wintershot (Artifact)', 'Wintershot (Shortbow)', native.name]) {
    const attack = weaponAttack(blessed, entries, owned(name))
    expect(attack.range).toBe(name === native.name ? 200 : 400)
    expect(attack.traits).toContain('Volley (if beneficial)')
    expect(attack.traits).not.toContain('Volley 30 ft.')
  }
})

it('reports missing fixed rune data in both views instead of silently omitting its effects', () => {
  const entries = catalog.filter(entry => entry.name !== 'Greater Frost')
  for (const displayOnly of [false, true]) {
    const markup = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [owned('Wintershot')] }}
      entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(markup).toContain('Named weapon enhancement details unavailable.')
  }
})

const melee = (name: string, damage: string, traits: string[] = [], hands = 1): ContentEntry => ({
  ...catalog[0], id: name, name, traits,
  data: { damage, hands, bulk: 1, weapon_type: 'Melee', weapon_category: 'Martial', weapon_group: 'Sword' },
})
const specific = (name: string, base: string, enchantment: string, rules: string[]): ContentEntry => ({
  ...winter, id: name, name, level: 23, traits: ['Artifact', 'Magical', 'Unique'],
  data: { item_category: 'Artifacts', rarity: 'unique', url: `https://example.test/${encodeURIComponent(name)}` },
  description: [`Base Weapon ${base}. A ${enchantment} ${base.toLowerCase()}.`, ...rules].join('\n\n'),
})
const shadowpiercer = specific('Shadowpiercer', 'Spear', '+4 major striking ghost touch', [
  'Shadowpiercer adds 2d6 precision damage against incorporeal or shadow creatures and ignores their precision immunity and resistance.',
  'While wielding it, gain +2 status to saves against darkness and shadow; allies within 60 feet benefit. Zon-Kuthon worshippers are drained 4 and enfeebled 4 while carrying or wielding it.',
  'Activate\u2014Absorb Shadows (concentrate, healing, manipulate, occult) Frequency once per day; Effect Gain temporary HP equal to four times the effect counteract rank for 1 hour.',
  'Activate\u2014Rebuff Gloom (concentrate, occult) Frequency Not currently drained; Trigger A darkness or shadow effect targets you or an ally within 60 feet; Effect Counteract rank 10, +46; spend a Mythic Point or become drained 2.',
  'Destruction A worshipper of Zon-Kuthon casts rank-10 darkness daily for a month.',
])
const callooh = specific('Callooh Callay', 'Longsword', '+3 major striking vorpal', [
  'Strikes deal 2d6 persistent bleed to Tane and linnorms. Snicker-Snack uses DC 40 and counteracts death-triggered abilities after decapitation.',
  'Activate\u2014One, Two! ; Frequency once per day; Effect Make two Strikes against the same target, then trigger Snicker-Snack if both hit.',
  'Activate\u2014Rest Thee by the Tumtum (concentrate) Frequency once per 10 minutes; Effect Recall Knowledge; on success, Strike or Stride.',
  'Destruction Dissolves after being swallowed by a Tane for a year.',
])
const melothBase = specific("Meloth's Lifedrinker", 'Longsword', '+2 striking', [])
const melothImproved = specific("Meloth's Lifedrinker (Improved)", 'Longsword', '+3 major striking', [])
const fallenStars = specific('Blade of Fallen Stars', 'Gun Sword', '+4 major striking greater frost', [
  'Made from high-grade cold siccatite.',
  'Activate Interact; Effect Unfold a bipod to negate the kickback penalty; reverse it before moving or using melee.',
  'Activate command, Interact; Requirements Exposed to starlight for at least 1 hour; Effect Next ranged Strike adds 6d8 cold and faerie fire in a 5-foot emanation.',
  'Destruction Seven years, seven months, and seven days without light.',
])
const finalStand = specific('Final Stand', 'Rapier', '+3 greater striking', [
  'While wielding Final Stand, attempt a DC 11 flat check when damage would reduce you to 0 HP without killing you. On success, stay at 1 HP and cannot regain HP for the encounter.',
  'When conscious with no perceived nearby enemies, drop to 0 HP and dying 1. Use other ferocity abilities first.',
  'Destruction Surrendering while allies stand increases the flat-check DC by 2; it shatters above DC 20.',
])
const gunMelee = { ...melee('Gun Sword (Melee)', '1d8 slashing', ['Combination', 'Critical Fusion', 'Versatile P'], 2),
  data: { ...melee('', '').data, hands: 2, damage: '1d8 slashing', url: 'https://2e.aonprd.com/Weapons.aspx?ID=218' } }
const gunRanged: ContentEntry = { ...gunMelee, id: 'gun-ranged', name: 'Gun Sword (Ranged)',
  traits: ['Combination', 'Concussive', 'Kickback'],
  data: { ...gunMelee.data, weapon_type: 'Ranged', weapon_group: 'Firearm', damage: '1d10 piercing', range: 30, reload: 1 } }
const namedCatalog: ContentEntry[] = [...catalog, rune('Ghost Touch'), rune('Vorpal'),
  { ...melee('Spear', '1d6 piercing', ['Thrown 20 ft.']),
    data: { ...melee('', '').data, damage: '1d6 piercing', weapon_category: 'Simple', weapon_group: 'Spear', thrown_range: 20 } },
  { ...melee("Dancer's Spear", '1d6 piercing', ['Backswing', 'Finesse', 'Reach', 'Sweep', 'Versatile B'], 2),
    data: { ...melee('', '').data, damage: '1d6 piercing', hands: 2, weapon_group: 'Spear' } },
  { ...melee('Broadspear', '1d10 piercing', ['Reach', 'Sweep', 'Versatile S'], 2),
    data: { ...melee('', '').data, damage: '1d10 piercing', hands: 2, weapon_category: 'Advanced', weapon_group: 'Spear' } },
  melee('Longsword', '1d8 slashing', ['Versatile P']),
  melee('Shortsword', '1d6 piercing', ['Agile', 'Finesse', 'Versatile S']),
  melee('Bastard Sword', '1d8 slashing', ['Two-Hand d12']),
  melee('Elven Curve Blade', '1d8 slashing', ['Elf', 'Finesse', 'Forceful'], 2),
  melee('Rapier', '1d6 piercing', ['Finesse', 'Deadly d8', 'Disarm']),
  gunMelee, gunRanged, shadowpiercer, callooh, fallenStars, finalStand,
]

it.each([false, true])('alphabetizes named weapon sections in both views (%s)', displayOnly => {
  const markup = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [owned('Shadowpiercer')] }}
    entries={namedCatalog} save={() => {}} displayOnly={displayOnly} />)
  const headings = ['Absorb Shadows', 'Destruction', 'Rebuff Gloom']
    .map(name => markup.indexOf(`<details><summary>${name}`))
  expect(headings.every(index => index >= 0)).toBe(true)
  expect(headings).toEqual([...headings].sort((a, b) => a - b))
})

it.each([false, true])('locks four runes on every Serithtial blade form (%s)', displayOnly => {
  const serithtial = specific('Serithtial', 'Bastard Sword', '+4 major striking holy', [])
  const entries = [...namedCatalog, serithtial, rune('Astral (Greater)'), rune('Grievous')]
  expect(weaponEntry(entries, 'Serithtial')?.data.named_weapon_base).toBe('Longsword')
  expect(namedWeaponBases(weaponEntry(entries, 'Serithtial'))[0]).toBe('Longsword')
  const forms = gearPickerEntries(entries, 'weapon').filter(entry => entry.data.named_weapon_source === serithtial.name)
  expect(forms).toHaveLength(1)
  for (const name of ['Serithtial', 'Serithtial (Longsword)', 'Serithtial (Rapier)']) {
    const weapon = { ...owned(name), runes: ['Flaming'] }
    expect(effectiveWeapon(c, entries, weapon).runes).toEqual(['Holy', 'Astral (Greater)', 'Grievous', 'Serrating'])
    expect(effectiveWeapon(c, entries, { ...weapon, runes: ['Astral (Greater)'] }).runes)
      .toEqual(['Holy', 'Astral (Greater)', 'Grievous', 'Serrating'])
    const markup = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [weapon] }} entries={entries}
      save={() => {}} displayOnly={displayOnly} />)
    if (!displayOnly) {
      for (const name of ['Astral (Greater)', 'Grievous', 'Serrating', 'Holy']) {
        expect(markup).toContain(`>${name}</button>`)
        expect(markup).not.toContain(`aria-label="Remove ${name} rune"`)
      }
      expect(markup).not.toContain('aria-label="Add property rune"')
      expect(markup).not.toContain('>Flaming</button>')
    }
    expect(weapon.runes).toEqual(['Flaming'])
  }
})

it('gives favored Serithtial a separate Blessed Armament rune with feat-limited options', () => {
  const serithtial = specific('Serithtial', 'Bastard Sword', '+4 major striking holy', [])
  const deity: ContentEntry = { ...serithtial, id: 'iomedae', name: 'Iomedae', kind: 'deity',
    data: { favored_weapon: 'Longsword', sanctification: 'holy', sanctification_required: true } }
  const entries = [...namedCatalog, serithtial, deity, rune('Serrating'), rune('Fearsome'), rune('Brilliant'), rune('Keen')]
  const weapon = owned('Serithtial')
  const champion: Character = { ...c, className: 'Champion', deity: 'Iomedae', level: 20,
    blessing: 'Blessed Armament', weapons: [weapon] }
  const render = (character: Character) => renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} />)
  const ordinary = render(champion)
  expect(ordinary).toContain('aria-label="Add blessed armament rune"')
  expect(ordinary).toContain('>Fearsome</option>')
  expect(ordinary).not.toContain('>Brilliant</option>')
  expect(ordinary).not.toContain('aria-label="Add property rune"')
  const radiant = { ...champion, feats: [{ name: 'Radiant Armament', type: 'Class Feat', level: 10 }] }
  expect(render(radiant)).toContain('>Brilliant</option>')
  expect(render(radiant)).not.toContain('>Keen</option>')
  const paragon = { ...radiant, feats: [...radiant.feats, { name: 'Armament Paragon', type: 'Class Feat', level: 20 }] }
  expect(render(paragon)).toContain('>Keen</option>')
  expect(effectiveWeapon({ ...paragon, blessedArmament: { weaponId: weapon.id, rune: 'Keen' } }, entries, weapon).runes)
    .toEqual(['Holy', 'Astral (Greater)', 'Grievous', 'Serrating', 'Keen'])
  const selected = { ...radiant, blessedArmament: { weaponId: weapon.id, rune: 'Brilliant' } }
  expect(effectiveWeapon(selected, entries, weapon).runes).toEqual(['Holy', 'Astral (Greater)', 'Grievous', 'Serrating', 'Brilliant'])
  expect(render(selected)).toContain('aria-label="Remove Brilliant rune"')
  expect(render({ ...champion, deity: undefined })).not.toContain('aria-label="Add blessed armament rune"')
  expect(effectiveWeapon({ ...champion, blessedArmament: { weaponId: weapon.id, rune: 'Flaming' } }, entries, weapon).runes)
    .toEqual(['Holy', 'Astral (Greater)', 'Grievous', 'Serrating'])
  expect(effectiveWeapon({ ...paragon, blessedArmament: { weaponId: weapon.id, rune: 'Grievous' } }, entries, weapon).runes)
    .toEqual(['Holy', 'Astral (Greater)', 'Grievous', 'Serrating'])
})

it('keeps Serithtial blade selection and item abilities in Equipment only', () => {
  const serithtial = specific('Serithtial', 'Bastard Sword', '+4 major striking holy', [
    'Activate\u2014Grace of the Inheritor (divine) Frequency once per day; Effect Restore Hit Points.',
    'Destruction The sword can be destroyed only by its ancient enemy.',
  ])
  serithtial.description = `Serithtial\n\n---\n\nPerception +20; darkvision\n\n---\n\n${serithtial.description}`
  const entries = [...namedCatalog, serithtial]
  const character = { ...c, weapons: [owned('Serithtial')] }
  const render = (displayOnly: boolean) => renderToStaticMarkup(
    <WeaponList c={character} entries={entries} save={() => {}} displayOnly={displayOnly} />)
  const equipment = render(false)
  const offense = render(true)
  for (const heading of ['Senses', 'Grace of the Inheritor', 'Destruction']) {
    expect(equipment).toContain(`<summary>${heading} `)
    expect(offense).not.toContain(`<summary>${heading} `)
  }
  expect(equipment).not.toContain('<summary>Summary ')
  expect(offense).toContain('Damage ')
})

it('offers only Soulcutter artifact, labeled with its base weapon', () => {
  const name = 'Soulcutter (Artifact)'
  const item = specific(name, 'Elven Curve Blade', '+3 major striking greater astral holy', [
    'As long as you carry Soulcutter, you gain its potency bonus as an item bonus to all saving throws against mental effects. This bonus increases by 2 against possession effects.',
    'Activate\u2014Soothe Souls (concentrate, healing, manipulate, vitality) Frequency once per hour; Effect Restore the living and damage fiends and undead in a 30-foot emanation.',
    'Activate\u2014Soulcutting Storm (concentrate, manipulate, spirit) Frequency once per hour; Effect Cast a 9th-rank weapon storm as spirit damage.',
    'Activate\u2014Shame Demon (concentrate) Effect Trigger a demon’s sin vulnerability.',
  ])
  const ordinary = specific('Soulcutter', 'Elven Curve Blade', '+2 greater striking astral', [])
  ordinary.traits = ['Magical', 'Unique']
  const entries = [...namedCatalog, ordinary, item, rune('Astral (Greater)'), rune('Grievous')]
  const soulcutters = gearPickerEntries(entries, 'weapon')
    .filter(candidate => String(candidate.data.named_weapon_source).startsWith('Soulcutter'))
  expect(soulcutters).toHaveLength(1)
  const entry = soulcutters[0]
  expect(entry.data.named_weapon_source).toBe(name)
  expect(specificMagicItemName(entry)).toBe('Soulcutter Elven Curve Blade')
  expect(entry).toMatchObject({ name, traits: expect.arrayContaining(['Artifact']),
    data: { named_weapon_base: 'Elven Curve Blade' } })
  expect(effectiveWeapon(c, entries, owned(name))).toMatchObject({
    potency: 3, runes: expect.arrayContaining(['Astral (Greater)', 'Holy', 'Grievous']),
  })
  const abilities = namedWeaponAbilities(entry)
  expect(abilities.map(ability => ability.name)).toEqual(expect.arrayContaining(['Soothe Souls', 'Soulcutting Storm', 'Shame Demon']))
  const character = { ...c, weapons: [owned(name)] }
  const defense = renderToStaticMarkup(<SkillsSection c={character} entries={entries} save={() => {}} part="defense" />)
  expect(defense).toContain('+3 item to saves against mental effects; +5 against possession effects.')
  expect(savingThrowBreakdown(character, entries, 'Will').total).toBe(savingThrowBreakdown(c, entries, 'Will').total)
})

it.each([false, true])('includes full base weapon names in specific weapon titles (%s)', displayOnly => {
  const briar = specific('Briar', 'Bastard Sword', '+3 greater striking cold iron', [])
  const weapons = [{ ...owned('Briar'), id: 'briar' }, owned('Wintershot (Longbow)')]
  const html = renderToStaticMarkup(<WeaponList c={{ ...c, weapons }} entries={[...namedCatalog, briar]}
    save={() => {}} displayOnly={displayOnly} />)
  expect(html).toContain('>Briar Bastard Sword</button>')
  expect(html).toContain('>Wintershot Composite Longbow</button>')
  expect(weapons.map(weapon => weapon.name)).toEqual(['Briar', 'Wintershot (Longbow)'])
})

it('uses the canonical Axe of the Dwarven Lords name and fixed Orichalcum', () => {
  const name = 'Axe of the Dwarven Lords'
  const axe = specific(name, 'Dwarven Waraxe', '+4 major striking', [])
  const entries = [...namedCatalog, melee('Dwarven Waraxe', '1d8 slashing'), axe]
  const weapon = { ...owned(name), material: 'Cold Iron' as const }
  const entry = gearPickerEntries(entries, 'weapon').find(candidate => candidate.name === name)!
  expect(specificMagicItemName(entry)).toBe(name)
  expect(effectiveWeapon(c, entries, weapon).material).toBe('Orichalcum')
  expect(weapon.material).toBe('Cold Iron')
  for (const displayOnly of [false, true]) {
    const html = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [weapon] }} entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(html).toContain(`>${name}</button>`)
    expect(html).not.toContain(`${name} Dwarven Waraxe`)
    expect(html).not.toContain('>Orichalcum</button>')
  }
})

it.each([undefined, 'Paired', 'Merged', 'Flame', 'Frost'] as const)(
  'names Coldstar forms and their individual attachment source correctly (%s)', coldstarForm => {
    const pistol: ContentEntry = { ...melee('Dueling Pistol', '1d6 piercing'),
      data: { ...melee('', '').data, damage: '1d6 piercing', hands: 1, weapon_type: 'Ranged',
        weapon_group: 'Firearm', range: 60, reload: 1 } }
    const coldstar = specific('Coldstar Pistols', 'Dueling Pistol', '+3 greater striking', [])
    const bayonet = { ...melee('Bayonet', '1d4 piercing'), traits: ['Attached to Crossbow or Firearm'] }
    const weapon: OwnedWeapon = { ...owned(coldstar.name), coldstarForm, attachedWeapon: 'Bayonet' }
    expect(effectiveWeapon(c, [pistol, coldstar], weapon)).toMatchObject({
      material: 'Orichalcum', runes: expect.arrayContaining(['Impossible']),
    })
    for (const displayOnly of [false, true]) {
      const html = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [weapon] }}
        entries={[pistol, coldstar, bayonet]} save={() => {}} displayOnly={displayOnly} />)
      const name = !coldstarForm || coldstarForm === 'Paired' ? 'Coldstar Dueling Pistols' : 'Coldstar Dueling Pistol'
      expect(html).toContain(`>${name}</button>`)
      expect(html).not.toContain('Bayonet (Attached to Coldstar Dueling Pistol)')
      expect(html).toContain(`Roll ${name} Bayonet Melee attack`)
    }
    expect(weapon.name).toBe('Coldstar Pistols')
    expect(weapon.coldstarForm).toBe(coldstarForm)
  },
)

it('offers Coldstar Pistols with Clan Pistol base traits and Impossible rune', () => {
  const dueling = { ...melee('Dueling Pistol', '1d6 piercing'),
    data: { ...melee('', '').data, damage: '1d6 piercing', hands: 1, weapon_type: 'Ranged',
      weapon_group: 'Firearm', range: 60, reload: 1 } }
  const coldstar = specific('Coldstar Pistols', 'Dueling Pistol', '+3 greater striking', [])
  const entries = [dueling, CLAN_PISTOL, coldstar]
  const variant = gearPickerEntries(entries, 'weapon').find(entry =>
    entry.data.named_weapon_source === 'Coldstar Pistols' && entry.data.named_weapon_base === 'Clan Pistol')
  if (!variant) throw Error('Missing Coldstar Clan Pistol variant')
  expect(variant.name).toBe('Coldstar Pistols (Clan Pistol)')
  expect(variant.traits).toEqual(expect.arrayContaining(['Agile', 'Concussive', 'Dwarf', 'Fatal d10']))
  expect(namedWeaponBases(variant)).toEqual(['Dueling Pistol', 'Clan Pistol'])
  expect(specificMagicItemName(variant)).toBe('Coldstar Clan Pistols')
  expect(unconventionalWeaponChoice(entries, variant.name)).toBe('Clan Pistol')
  expect(effectiveWeapon(c, entries, owned(variant.name))).toMatchObject({
    material: 'Orichalcum', runes: expect.arrayContaining(['Impossible']),
  })
  expect(weaponAttack(c, entries, owned(variant.name))).toMatchObject({ range: 160 })
  expect(weaponAttack(c, entries, { ...owned(variant.name), coldstarForm: 'Merged' })).toMatchObject({ range: 320 })
})

it('provides Pact-Bound and Tiger\'s Claw dueling pistols with their printed enhancements and damage', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['equipment-1176', 'equipment-1186', 'weapon-201'].includes(String(hit._id))
    || ['Fearsome', 'Fearsome (Greater)'].includes(String(hit._source?.name))), 'pf2e')
  const pact = weaponEntry(entries, 'Pact-Bound Pistol')!
  const tiger = weaponEntry(entries, "Tiger's Claw")!
  expect(specificMagicItemName(pact)).toBe('Pact-Bound Dueling Pistol')
  expect(specificMagicItemName(tiger)).toBe("Tiger's Claw Dueling Pistol")
  expect(effectiveWeapon(c, entries, owned('Pact-Bound Pistol'))).toMatchObject({ potency: 1, striking: 1, runes: ['Fearsome'] })
  expect(effectiveWeapon(c, entries, owned("Tiger's Claw"))).toMatchObject({ potency: 2, striking: 1, runes: ['Fearsome'] })
  expect(weaponAttack(c, entries, owned("Tiger's Claw")).damage).toMatch(/\bS$/)
  const html = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [owned("Tiger's Claw")] }} entries={entries} save={() => {}} />)
  expect(html).toContain('1d6 persistent bleed')
  expect(namedWeaponAbilities(tiger).some(ability => ability.paragraphs.some(text => text.includes('phantasmal killer')))).toBe(true)
})

it('capitalizes Coldstar activation names', () => {
  const pistol = { ...melee('Dueling Pistol', '1d6 piercing'), data: { ...melee('', '').data, weapon_type: 'Ranged' } }
  const coldstar = specific('Coldstar Pistols', 'Dueling Pistol', '+3 greater striking', [
    'Activate Single Action; Effect Switch form.',
    'Activate Single Action; Effect Make two Strikes.',
  ])
  const entry = makeNamedWeaponEntries([pistol, coldstar], [])[0]
  expect(namedWeaponAbilities(entry).map(ability => ability.name)).toEqual(expect.arrayContaining(['Switch Form and Feint', 'Twin Shots']))
})

function findControl(node: ReactNode, label: string): ReactElement<Record<string, unknown>> | undefined {
  let found: ReactElement<Record<string, unknown>> | undefined
  Children.forEach(node, child => {
    if (found || !isValidElement<Record<string, unknown>>(child)) return
    found = child.props['aria-label'] === label ? child : findControl(child.props.children as ReactNode, label)
  })
  return found
}

function changeControl(tree: ReactNode, label: string, value: string) {
  const control = findControl(tree, label)
  if (typeof control?.props.onChange !== 'function') throw new Error(`Missing control: ${label}`)
  control.props.onChange({ target: { value, valueAsNumber: value ? Number(value) : NaN } })
}

it.each([false, true])('persists Briar points, rejects invalid inputs, and removes only earned powers on downgrade (%s)', displayOnly => {
  const previous = getSettings().briarMaxSharpness
  updateSettings({ briarMaxSharpness: false })
  onTestFinished(() => updateSettings({ briarMaxSharpness: previous }))
  const briar = specific('Briar', 'Bastard Sword', '+3 greater striking cold iron', [
    '1 Sharpness Point Briar gains shifting.',
    '4 Sharpness Points Briar gains major striking.',
    '8 Sharpness Points Briar gains +4 potency.',
    '14 Sharpness Points Briar gains conditional vorpal.',
    '20 Sharpness Points Briar gains vorpal.',
  ])
  const entries = [...namedCatalog, rune('Keen'), briar]
  let saved = { ...c, weapons: [owned('Briar')] }
  const save = vi.fn((patch: Partial<Character>) => { saved = { ...saved, ...patch } })
  const render = () => WeaponList({ c: saved, entries, save, displayOnly })
  for (const invalid of ['-1', '1.5', '', '9007199254740992']) changeControl(render(), 'Briar Sharpness Points', invalid)
  expect(save).not.toHaveBeenCalled()
  changeControl(render(), 'Briar Sharpness Points', '25')
  saved = JSON.parse(JSON.stringify(saved))
  expect(saved.weapons[0].briarSharpness).toBe(20)
  expect(effectiveWeapon(saved, entries, saved.weapons[0]).runes).toEqual(['Keen', 'Vorpal', 'Serrating', 'Grievous'])
  saved.weapons[0].briarSharpness = 25
  expect(findControl(render(), 'Briar Sharpness Points')?.props).toMatchObject({ value: 20, max: 20 })
  changeControl(render(), 'Briar Sharpness Points', '19')
  expect(saved.weapons[0].briarSharpness).toBe(19)
  changeControl(render(), 'Briar Sharpness Points', '0')
  expect(effectiveWeapon(saved, entries, saved.weapons[0])).toMatchObject({ potency: 3, striking: 2, runes: ['Serrating', 'Grievous'] })
  expect(saved.weapons[0]).toMatchObject({ id: 'bow', potency: 0, striking: 0, runes: [] })
})

it.each([false, true])('locks both Briar variants at maximum sharpness and hides the counter (%s)', displayOnly => {
  const previous = getSettings().briarMaxSharpness
  onTestFinished(() => updateSettings({ briarMaxSharpness: previous }))
  const briar = specific('Briar', 'Bastard Sword', '+3 greater striking cold iron', [1, 4, 8, 14, 20]
    .map(points => `${points} Sharpness Point${points === 1 ? '' : 's'} Briar gains shifting.`))
  const entries = [...namedCatalog, melee('Greatsword', '1d12 slashing'), briar]
  for (const name of ['Briar', 'Briar (Greatsword)']) {
    const weapon = { ...owned(name), briarSharpness: 4 }
    const character = { ...c, weapons: [weapon] }
    updateSettings({ briarMaxSharpness: true })
    expect(effectiveWeapon(character, entries, weapon)).toMatchObject({ potency: 4, striking: 3,
      runes: ['Keen', 'Vorpal', 'Serrating', 'Grievous'] })
    expect(withNamedWeaponState(weaponEntry(entries, name), weapon)?.data).toMatchObject({
      named_weapon_oaken_rank: 8, artifact_activation_actions: 'Single Action;Reaction;Reaction;Reaction',
    })
    expect(renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} displayOnly={displayOnly} />))
      .not.toContain('Briar Sharpness Points')
    updateSettings({ briarMaxSharpness: false })
    expect(effectiveWeapon(character, entries, weapon).potency).toBe(3)
    expect(renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} displayOnly={displayOnly} />))
      .toContain('Briar Sharpness Points')
    expect(weapon.briarSharpness).toBe(4)
  }
})

it('replaces Briar Shifting with Keen at every earned tier without changing saved runes', () => {
  const previous = getSettings()
  updateSettings({ briarMaxSharpness: false })
  onTestFinished(() => updateSettings({ briarKeen: previous.briarKeen, briarMaxSharpness: previous.briarMaxSharpness }))
  const briar = specific('Briar', 'Bastard Sword', '+3 greater striking cold iron', [1, 4, 8, 14, 20]
    .map(points => `${points} Sharpness Point${points === 1 ? '' : 's'} Briar gains shifting.`))
  const entries = [...namedCatalog, melee('Greatsword', '1d12 slashing'), briar, rune('Keen'), rune('Shifting')]
  for (const name of ['Briar', 'Briar (Greatsword)']) {
    for (const points of [0, 1, 4, 8, 14, 20]) {
      const weapon = { ...owned(name), briarSharpness: points }
      updateSettings({ briarKeen: true })
      const entry = withNamedWeaponState(weaponEntry(entries, name), weapon)!
      const runes = effectiveWeapon({ ...c, weapons: [weapon] }, entries, weapon).runes
      expect(runes.includes('Keen')).toBe(points >= 1)
      expect(runes).not.toContain('Shifting')
      if (points >= 1) expect(entry.description).toMatch(/gains keen/i)
      updateSettings({ briarKeen: false })
      expect(effectiveWeapon({ ...c, weapons: [weapon] }, entries, weapon).runes.includes('Shifting')).toBe(points >= 1)
      expect(weapon.runes).toEqual([])
    }
  }
})

it.each([false, true])('toggles remastered Briar Oaken Resilience at each earned rank without affecting a familiar (%s)', displayOnly => {
  const previous = getSettings()
  updateSettings({ innateAutoHeighten: false, briarMaxSharpness: false })
  onTestFinished(() => updateSettings({ innateAutoHeighten: previous.innateAutoHeighten, briarMaxSharpness: previous.briarMaxSharpness }))
  const briar = specific('Briar', 'Bastard Sword', '+3 greater striking cold iron', [
    '1 Sharpness Point Briar gains shifting.',
    ...[[4, ''], [8, 'a 4th-level '], [14, 'a 6th-level '], [20, 'an 8th-level ']].flatMap(([points, heightening]) => [
      `${points} Sharpness Points Briar gains powers.`,
      `Activate command; Frequency three times per day; Effect Briar casts ${heightening}barkskin on its partner.`,
    ]),
  ])
  const entries = [...namedCatalog, rune('Shifting'), briar]
  for (const [points, rank] of [[4, 2], [8, 4], [14, 6], [20, 8]]) {
    let saved: Character = { ...c, weapons: [{ ...owned('Briar'), briarSharpness: points }] }
    const render = () => WeaponList({ c: saved, entries, save: patch => { saved = { ...saved, ...patch } }, displayOnly })
    const toggle = (checked: boolean) => {
      const control = findControl(render(), 'Briar Oaken Resilience active')
      if (typeof control?.props.onChange !== 'function') throw new Error('Missing Briar Oaken Resilience toggle')
      control.props.onChange({ target: { checked } })
    }
    expect(oakenResilience(saved, entries)).toBeUndefined()
    const markup = renderToStaticMarkup(render())
    expect(markup).not.toMatch(/barkskin/i)
    expect(markup).toContain(`casts rank ${rank} Oaken Resilience`)
    expect(markup).toContain('Frequency three times per day')
    expect(markup).toContain('aria-label="Single Action"')
    expect(markup).toContain('For 10 minutes')
    toggle(true)
    saved = JSON.parse(JSON.stringify(saved))
    expect(oakenResilience(saved, entries)).toEqual({ rank, resistance: rank, fireWeakness: rank * 3 / 2 })
    expect(resistances(saved, entries)).toEqual([
      { damage: 'Bludgeoning', value: rank, source: 'Oaken Resilience' },
      { damage: 'Piercing', value: rank, source: 'Oaken Resilience' },
    ])
    expect(oakenResilience(saved, entries, 'familiar')).toBeUndefined()
    expect(oakenResilience({ ...saved, weapons: saved.weapons?.map(weapon => ({ ...weapon, stowed: true })) }, entries))
      .toMatchObject({ rank })
    toggle(false)
    expect(oakenResilience(saved, entries)).toBeUndefined()
    if (rank === 8) {
      saved = { ...saved, spells: [{ name: 'Oaken Resilience', rank: 4, cantrip: false }],
        activeSpells: ['Oaken Resilience'], oakenResilienceRank: 4 }
      toggle(true)
      expect(oakenResilience(saved, entries)).toMatchObject({ rank: 8 })
      expect(oakenResilience(saved, entries, 'familiar')).toMatchObject({ rank: 4 })
      toggle(false)
      expect(oakenResilience(saved, entries)).toMatchObject({ rank: 4 })
    }
  }
})

it.each([[9, 5, 4], [20, 10, 10]])('heightens earned Briar spells and their actual resistance at level %i', (level, rank, resistance) => {
  const previous = getSettings()
  updateSettings({ innateAutoHeighten: true, briarMaxSharpness: false })
  onTestFinished(() => updateSettings({ innateAutoHeighten: previous.innateAutoHeighten, briarMaxSharpness: previous.briarMaxSharpness }))
  const briar = specific('Briar', 'Bastard Sword', '+3 greater striking cold iron', [
    '1 Sharpness Point Briar gains shifting.',
    '4 Sharpness Points Briar gains powers.',
    'Activate command; Frequency three times per day; Effect Briar casts barkskin on its partner.',
    '8 Sharpness Points Briar gains powers.',
    '14 Sharpness Points Briar gains powers.',
    '20 Sharpness Points Briar gains powers.',
  ])
  const entries = [...namedCatalog, rune('Shifting'), briar]
  const character: Character = { ...c, level,
    weapons: [{ ...owned('Briar'), briarSharpness: 4, briarOakenResilienceActive: true }] }
  expect(oakenResilience(character, entries)).toEqual({ rank, resistance, fireWeakness: resistance * 3 / 2 })
  const markup = renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} />)
  expect(markup).toContain(`casts rank ${rank} Oaken Resilience`)
  expect(markup).toContain(`resistance ${resistance} to bludgeoning and piercing damage and weakness ${resistance * 3 / 2} to fire`)
  expect(oakenResilience({ ...character, weapons: [{ ...character.weapons![0], briarSharpness: 0 }] }, entries)).toBeUndefined()
})

it('resolves saved Callooh Callay variants to its only longsword form', () => {
  const weapon: OwnedWeapon = { ...owned('Callooh Callay (Shortsword)'), runes: ['Flaming'], stowed: true }
  let saved = { ...c, weapons: [weapon],
    gearAccessOverrides: [`${callooh.id}:longsword`] }
  expect(namedWeaponBases(weaponEntry(namedCatalog, weapon.name))).toEqual([])
  expect(weaponAttack(saved, namedCatalog, weapon).damage).toBe('4d8+2 slashing')
  const html = renderToStaticMarkup(<WeaponList c={saved} entries={namedCatalog} save={() => {}} />)
  expect(html).not.toContain('aria-label="Callooh Callay weapon type"')
  expect(gearAccess(saved, namedCatalog, weaponEntry(namedCatalog, saved.weapons[0].name)!)?.approved).toBe(true)
})

it("offers only Meloth's improved Lifedrinker as the canonical Longsword", () => {
  const entries = [...namedCatalog, melothBase, melothImproved]
  const choices = gearPickerEntries(entries, 'weapon')
    .filter(entry => entry.data.named_weapon_source === "Meloth's Lifedrinker")
  expect(choices.map(entry => entry.name)).toEqual(["Meloth's Lifedrinker"])
  expect(choices[0].data.named_weapon_base).toBe('Longsword')
  expect(namedWeaponBases(choices[0])).toEqual([])
  expect(weaponEntry(entries, "Meloth's Lifedrinker (Improved)")?.data.named_weapon_source).toBe("Meloth's Lifedrinker")
  expect(specificMagicItemName(choices[0], choices[0].name, true)).toBe("Meloth's Lifedrinker Longsword")
})

it('creates stronger arrowheads with conditional nonstacking bonuses and unchanged daily reaction', () => {
  const carried = { ...c, equipment: HUNTERS_ARROWHEADS.map(entry => ({ name: entry.name, qty: 1 })) }
  expect(hunterArrowheadBonus(carried, HUNTERS_ARROWHEADS)).toEqual({ source: "Hunter's Arrowhead (Major)", value: 3 })
  expect(hunterArrowheadBonus({ ...carried, equipment: carried.equipment.map(item => ({ ...item, qty: 0 })) }, HUNTERS_ARROWHEADS)).toBeUndefined()
  const bow = owned('Wintershot (Longbow)')
  const char = { ...carried, weapons: [bow] }
  const entries = [...namedCatalog, ...HUNTERS_ARROWHEADS]
  expect(weaponAttack(char, entries, bow).attack).toBe(weaponAttack(c, entries, bow).attack)
  for (const displayOnly of [false, true]) {
    const markup = renderToStaticMarkup(<WeaponList c={char} entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(markup).not.toContain('Against your Hunt Prey target')
    expect(markup).not.toContain("Hunter&#x27;s Arrowhead (Major) note")
  }
  expect(HUNTERS_ARROWHEADS.map(entry => entry.level)).toEqual([9, 17])
  expect(HUNTERS_ARROWHEADS.every(entry => entry.source === 'homebrew')).toBe(true)
})

it.each([
  ['Shadowpiercer', ['Shadowpiercer (Spear)'], 'Spear'],
  ['Callooh Callay', ['Callooh Callay'], 'Longsword'],
  ['Blade of Fallen Stars', ['Blade of Fallen Stars (Melee)', 'Blade of Fallen Stars (Ranged)'], 'Gun Sword (Melee)'],
  ['Final Stand', ['Final Stand'], 'Rapier'],
] as const)('offers requested %s variants, resolves saved original names, and preserves their source records', (name, names, base) => {
  const choices = gearPickerEntries(namedCatalog, 'weapon').filter(entry => entry.data.named_weapon_source === name)
  expect(choices.map(entry => entry.name)).toEqual([...names])
  expect(choices.every(isMagicItem)).toBe(true)
  expect(weaponEntry(namedCatalog, name)?.data.named_weapon_base).toBe(base)
  expect(weaponEntry(namedCatalog, name)?.kind).toBe('weapon')
  expect(namedCatalog.find(entry => entry.name === name)?.kind).toBe('item')
  expect(choices.filter(entry => entry.source === 'homebrew').length).toBe(0)
})

it('preserves Wintershot artifact access approvals', () => {
  const choice = gearPickerEntries(namedCatalog, 'weapon').find(entry => entry.name === 'Wintershot (Artifact)')!
  const saved = { ...c, gearAccessOverrides: [winterArtifact.id] }
  expect(gearAccess(saved, namedCatalog, choice)?.approved).toBe(true)
})

it('does not duplicate Grievous when already present in an artifact source or saved rune list', () => {
  const source = { ...shadowpiercer,
    description: shadowpiercer.description.replace('+4 major striking ghost touch', '+4 major striking grievous ghost touch') }
  const entries = [...namedCatalog.filter(entry => entry !== shadowpiercer), source, rune('Grievous')]
  const weapon = { ...owned('Shadowpiercer'), runes: ['Grievous', 'Flaming'] }
  expect(effectiveWeapon(c, entries, weapon).runes).toEqual(['Grievous', 'Astral', 'Parrying', 'Returning', 'Flaming'])
  expect(weapon.runes).toEqual(['Grievous', 'Flaming'])
})

it('preserves saved Shadowpiercer spear variants and their base weapons', () => {
  for (const name of ['Shadowpiercer (Spear)', 'Shadowpiercer']) {
    const weapon = owned(name)
    expect(effectiveWeapon(c, namedCatalog, weapon)).toMatchObject({ potency: 4, striking: 3, material: 'Orichalcum', runes: ['Grievous', 'Astral', 'Parrying', 'Returning'] })
    const attack = weaponAttack(c, namedCatalog, weapon)
    expect(attack.damage).toBe('4d6+2 piercing')
    expect(attack.additionalDamage[0].value).toBe('2d6 precision vs. incorporeal or shadow creatures')
    expect(attack.additionalDamage[0].note).toBeUndefined()
    expect(weaponHands(namedCatalog, weapon)).toBe(1)
    expect(attack.thrownRange).toBe(20)
    expect(attack.traits).not.toContain('Reach')
    for (const displayOnly of [false, true]) {
      const markup = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [weapon] }}
        entries={namedCatalog} save={() => {}} displayOnly={displayOnly} />)
      expect(markup).not.toContain('>Throwing</button>')
    }
  }
  const dancer = owned("Shadowpiercer (Dancer's Spear)")
  expect(weaponHands(namedCatalog, dancer)).toBe(2)
  expect(weaponAttack(c, namedCatalog, dancer).traits).toContain('Reach')
  expect(weaponAttack(c, namedCatalog, dancer).thrownRange).toBe(10)
  expect(weaponAttack(c, namedCatalog, dancer, { thrown: true }).range).toBe(10)
  const enhanced = effectiveWeapon(c, namedCatalog, { ...owned('Shadowpiercer'), striking: 3, runes: ['Flaming'] })
  expect(enhanced.runes).toEqual(['Grievous', 'Astral', 'Parrying', 'Returning', 'Flaming'])
})

it('hides alternate Shadowpiercer variants while preserving saved weapons and scaling Astral', () => {
  const entries = [...namedCatalog, melee('Broad Spear', '1d10 piercing'),
    melee('Shadowpiercer Broadspear', '1d10 piercing'), melee('Shadow Piercer Broad Spear', '1d10 piercing'),
    melee("Shadowpiercer Dancer's Spear", '1d6 piercing'), melee("Shadow Piercer Dancer’s Spear", '1d6 piercing')]
  const choices = gearPickerEntries(entries, 'weapon').filter(entry => entry.data.named_weapon_source === 'Shadowpiercer')
  expect(choices.map(entry => entry.data.named_weapon_base)).toEqual(['Spear'])
  const names = gearPickerEntries(entries, 'weapon').map(entry => entry.name)
  for (const name of ['Shadowpiercer Broadspear', 'Shadow Piercer Broad Spear',
    "Shadowpiercer Dancer's Spear", "Shadow Piercer Dancer’s Spear"])
    expect(names).not.toContain(name)
  const weapon = owned('Shadowpiercer (Broadspear)')
  expect(weaponEntry(entries, 'Shadowpiercer (Broad Spear)')?.data.named_weapon_base).toBe('Broadspear')
  expect(weaponEntry(entries, weapon.name)?.data.named_weapon_base).toBe('Broadspear')
  expect(namedWeaponBases(weaponEntry(entries, weapon.name))).toEqual([])
  expect(namedWeaponBases(weaponEntry(entries, "Shadowpiercer (Dancer's Spear)"))).toEqual([])
  for (const [level, astral] of [[14, 'Astral'], [15, 'Astral (Greater)']] as const) {
    const character = { ...c, level, weapons: [weapon] }
    expect(effectiveWeapon(character, entries, weapon)).toMatchObject({
      material: 'Orichalcum', runes: ['Grievous', astral, 'Parrying', 'Throwing', 'Returning'],
    })
    for (const displayOnly of [false, true]) {
      const markup = renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} displayOnly={displayOnly} />)
      expect(markup).not.toContain('aria-label="Shadowpiercer weapon type"')
      expect(markup).toContain(`>${astral}</button>`)
      expect(markup).toContain('>Parrying</button>')
      expect(markup).toContain('>Throwing</button>')
      expect(markup).toContain('>Returning</button>')
      expect(markup).toMatch(/Melee Attack[\s\S]*?Thrown \(10\) Attack/)
    }
  }
  expect(effectiveWeapon({ ...c, level: 14 }, entries, { ...weapon, runes: ['Greater Astral'] }).runes)
    .toEqual(['Grievous', 'Astral (Greater)', 'Parrying', 'Throwing', 'Returning'])
})

it('labels Haft Striker as Haft without displaying inherited material', () => {
  const stance: ContentEntry = { ...shadowpiercer, id: 'haft-stance', kind: 'feat', name: 'Haft Striker Stance',
    level: 4, traits: ['Stance'], data: {} }
  const weapon = owned('Shadowpiercer (Broadspear)')
  const character: Character = { ...c, level: 15, activeStance: stance.name, weapons: [weapon],
    feats: [{ name: stance.name, type: 'Class Feat', level: 4 }] }
  const entries = [...namedCatalog, stance]
  const haft = ownedWeapons(character, entries).find(item => item.name === HAFT_STRIKER_WEAPON.name)!
  expect(weaponAttack(character, entries, haft).thrownRange).toBe(0)
  expect(weaponAttack(character, entries, haft).traits.some(trait => /^thrown\b/i.test(trait))).toBe(false)
  expect(effectiveWeapon(character, entries, haft).runes).not.toContain('Throwing')
  expect(effectiveWeapon(character, entries, haft).runes).not.toContain('Returning')
  for (const displayOnly of [false, true]) {
    const markup = renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(markup).toContain('aria-haspopup="dialog">Haft</button>')
    expect(markup).not.toContain('Haft (from Shadowpiercer Broadspear)')
    expect(markup).not.toContain('Material: Orichalcum (from Shadowpiercer (Broadspear))')
  }
})

it('uses Callooh Callay base dice, finesse and two-hand traits, preserves Vorpal, and applies matching deity boons', () => {
  const longsword = owned('Callooh Callay (Longsword)')
  expect(effectiveWeapon(c, namedCatalog, longsword)).toMatchObject({ potency: 3, striking: 3, runes: ['Vorpal', 'Grievous'] })
  expect(weaponAttack(c, namedCatalog, longsword).damage).toBe('4d8+2 slashing')
  for (const savedName of ['Callooh Callay (Shortsword)', 'Callooh Callay (Bastard Sword)']) {
    expect(weaponAttack(c, namedCatalog, owned(savedName)).damage).toBe('4d8+2 slashing')
  }
  const blessed = { ...c, deity: 'Iomedae', divineIntercessions: { Iomedae: ['major-boon'] } }
  expect(weaponAttack(blessed, namedCatalog, longsword).attack).toBe(weaponAttack(c, namedCatalog, longsword).attack + 2)
  const deity: ContentEntry = { ...winter, id: 'iomedae', name: 'Iomedae', kind: 'deity', data: { favored_weapon: 'Longsword' } }
  expect(isFavoredWeapon(blessed, [...namedCatalog, deity], longsword.name)).toBe(true)
  expect(isFavoredWeapon(blessed, [...namedCatalog, deity], 'Callooh Callay (Bastard Sword)')).toBe(true)
})

it('supports both Blade of Fallen Stars forms and saved unsuffixed names with shared +4 Greater Frost enhancements', () => {
  for (const name of ['Blade of Fallen Stars', 'Blade of Fallen Stars (Melee)', 'Blade of Fallen Stars (Ranged)']) {
    expect(combinationForms(namedCatalog, name)).toHaveLength(2)
    expect(combinationName(namedCatalog, name)).toBe('Blade of Fallen Stars')
    for (const combinationForm of ['Melee', 'Ranged'] as const) {
      const weapon = { ...owned(name), combinationForm }
      expect(effectiveWeapon(c, namedCatalog, weapon)).toMatchObject({ potency: 4, striking: 3, runes: ['Frost (Greater)', 'Grievous'] })
      const attack = weaponAttack(c, namedCatalog, weapon)
      expect(attack.damage).toBe(combinationForm === 'Melee' ? '4d8+2 slashing' : '4d10 piercing')
      expect(attack.range).toBe(combinationForm === 'Melee' ? 0 : 30)
      expect(attack.traits).toContain(combinationForm === 'Melee' ? 'Critical Fusion' : 'Kickback')
    }
  }
})

it('shows both Blade of Fallen Stars attacks and lets inventory switch its active form', () => {
  let saved: Character = { ...c, weapons: [owned('Blade of Fallen Stars (Melee)')] }
  const save = (patch: Partial<Character>) => { saved = { ...saved, ...patch } }
  const meleeMarkup = renderToStaticMarkup(<WeaponList c={saved} entries={namedCatalog} save={save} />)
  expect(meleeMarkup).toContain('Melee Attack')
  expect(meleeMarkup).toMatch(/Melee Attack[\s\S]*?Ranged \(30\) Attack/)
  expect(meleeMarkup).not.toContain('(inactive)')
  const label = meleeMarkup.match(/aria-label="(Combination form: [^"]+)"/)?.[1]
  expect(label).toBeTruthy()
  changeControl(WeaponList({ c: saved, entries: namedCatalog, save }), label!, 'Ranged')
  expect(saved.weapons?.[0]).toMatchObject({ combinationForm: 'Ranged' })
  const rangedMarkup = renderToStaticMarkup(<WeaponList c={saved} entries={namedCatalog} save={save} />)
  expect(rangedMarkup).toContain('Ranged (30) Attack')
  expect(rangedMarkup).toMatch(/Melee Attack[\s\S]*?Ranged \(30\) Attack/)
  expect(rangedMarkup).not.toContain('(inactive)')
})

it.each([false, true])('shows named weapon properties, action costs, reactions and destruction rules in both views (displayOnly=%s)', displayOnly => {
  const render = (name: string) => renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [owned(name)] }}
    entries={namedCatalog} save={() => {}} displayOnly={displayOnly} />)
  const shadow = render('Shadowpiercer (Spear)')
  expect(shadow).toContain('<summary>Absorb Shadows ')
  expect(shadow).toContain('<summary>Rebuff Gloom ')
  expect(shadow).toContain('aria-label="Reaction"')
  expect(shadow).toContain('+46')
  if (!displayOnly) expect(shadow).toContain('Zon-Kuthon worshippers are drained 4')
  expect(shadow).toContain('2d6 Precision vs. incorporeal or shadow creatures')
  expect(shadow).not.toContain('aria-label="Shadowpiercer note"')
  const sword = render('Callooh Callay (Shortsword)')
  expect(sword).not.toContain(' + Vorpal')
  expect(sword).toContain('<summary>One, Two! ')
  expect(sword).toContain('<summary>Rest Thee by the Tumtum ')
  expect(sword).toContain('Snicker-Snack uses DC 40')
  expect(sword).toContain('2d6 Persistent Bleed vs. Tane or linnorms')
  const gun = render('Blade of Fallen Stars')
  expect(gun).toContain('<summary>Deploy bipod ')
  expect(gun).toContain('<summary>Starlight shot ')
  expect(gun).toContain('aria-label="Two Actions"')
  expect(gun).toContain('6d8 cold')
  if (!displayOnly) expect(gun).toContain('high-grade cold siccatite')
  const last = render('Final Stand')
  expect(last).not.toContain('<summary>Summary ')
  if (!displayOnly) {
    expect(last).toContain('DC 11 flat check')
    expect(last).toContain('cannot regain HP')
  }
  expect(last).toContain('<summary>Destruction ')
  expect(last).toContain('shatters above DC 20')
  for (const markup of [shadow, sword, gun, last]) expect(markup).not.toContain('Named weapon enhancement details unavailable.')
  if (!displayOnly) {
    expect(shadow).not.toContain('Potency <b>+4</b>')
    expect(shadow).not.toContain('aria-label="Remove Ghost Touch"')
    expect(sword).not.toContain('aria-label="Remove Vorpal"')
  }
  if (displayOnly) {
    expect(shadow).toContain('>Astral</button>')
    expect(sword).toContain('>Vorpal</button>')
  }
})

it('shows Shadowpiercer conditional save bonus only while held without adding it to ordinary saves', () => {
  const weapon = owned('Shadowpiercer (Spear)')
  const character = { ...c, weapons: [weapon] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={namedCatalog} save={() => {}} part="defense" />)
  expect(render(character)).toContain('against darkness and shadow effects while wielding Shadowpiercer (+2 status)')
  expect(render({ ...character, weapons: [{ ...weapon, stowed: true }] })).not.toContain('against darkness and shadow effects while wielding Shadowpiercer (+2 status)')
  for (const save of ['Fortitude', 'Reflex', 'Will'] as const)
    expect(savingThrowBreakdown(character, namedCatalog, save).total).toBe(savingThrowBreakdown(c, namedCatalog, save).total)
})

it("implements Clear Cutter's Axe as a +1 striking returning hatchet", () => {
  const hatchet: ContentEntry = { ...bow('Hatchet', false, false), traits: ['Agile', 'Sweep', 'Thrown 10 ft.'],
    data: { damage: '1d6 slashing', range: 0, thrown_range: 10, weapon_type: 'Melee', weapon_category: 'Martial', weapon_group: 'Axe', hands: 1, bulk: 'L' } }
  const item: ContentEntry = { ...winter, id: 'clear-cutter', name: "Clear Cutter's Axe", level: 9, traits: ['Magical', 'Rare'],
    description: 'Base Weapon Hatchet\n\nThis +1 striking returning hatchet has an axe head resembling a roaring lion\u2019s head.',
    data: { item_subcategory: 'Specific Magic Weapons', rarity: 'rare', url: 'https://2e.aonprd.com/Equipment.aspx?ID=3598' } }
  const [entry] = makeNamedWeaponEntries([hatchet, item], [{ name: 'Returning' }])
  expect(entry).toMatchObject({ name: "Clear Cutter's Hatchet", data: { named_weapon_base: 'Hatchet', named_weapon_potency: 1,
    named_weapon_striking: 1, named_weapon_runes: 'Returning', named_weapon_material: 'Orichalcum', named_weapon_rules_missing: false } })
  const character: Character = { ...c, level: 12, className: 'Fighter' }
  const weapon = effectiveWeapon(character, [hatchet, item, ...makeNamedWeaponEntries([hatchet, item], [{ name: 'Returning' }])],
    owned("Clear Cutter's Hatchet"))
  expect(weapon).toMatchObject({ potency: 2, striking: 2 })
  const runes = (level: number) => withNamedWeaponState(entry, owned("Clear Cutter's Hatchet"), level)?.data.named_weapon_runes
  expect([7, 8, 15, 16, 20].map(runes)).toEqual(['Returning;Ashen', 'Returning;Ashen;Flaming', 'Returning;Ashen;Flaming (Greater)', 'Returning;Ashen (Greater);Flaming (Greater)', 'Returning;Ashen (Greater);Flaming (Greater);Impossible'])
})

it('implements Fungicidal Hatchet with scaling Peachwood, Returning, Grievous and poison damage', () => {
  const hatchet: ContentEntry = { ...bow('Hatchet', false, false), traits: ['Agile', 'Sweep', 'Thrown 10 ft.'],
    data: { damage: '1d6 slashing', range: 0, thrown_range: 10, weapon_type: 'Melee', weapon_category: 'Martial', weapon_group: 'Axe', hands: 1, bulk: 'L' } }
  const item: ContentEntry = { ...winter, id: 'fungicidal', name: 'Fungicidal Hatchet', level: 5, traits: ['Magical', 'Uncommon'],
    description: 'Base Weapon Hatchet\n\nThis +1 striking hatchet deals an additional 1 poison damage.',
    data: { item_subcategory: 'Specific Magic Weapons', rarity: 'uncommon', url: 'https://2e.aonprd.com/Equipment.aspx?ID=5294' } }
  const [entry] = makeNamedWeaponEntries([hatchet, item], [])
  expect(entry.name).toBe('Fungicidal Hatchet')
  const at = (level: number) => withNamedWeaponState(entry, owned('Fungicidal Hatchet'), level)?.data
  expect(at(5)).toMatchObject({ named_weapon_runes: 'Returning;Grievous', named_weapon_material: 'Peachwood (Standard-Grade)' })
  expect(at(18)?.named_weapon_material).toBe('Peachwood (High-Grade)')
  expect(namedWeaponDamage(entry)[0].value).toContain('poison')
})

it('implements Bloody Fang with Orichalcum, Grievous and Bloodthirsty alongside Wounding and Returning', () => {
  const dagger: ContentEntry = { ...bow('Dagger', false, false), traits: ['Agile', 'Finesse', 'Thrown 10 ft.', 'Versatile S'],
    data: { damage: '1d4 piercing', range: 0, thrown_range: 10, weapon_type: 'Melee', weapon_category: 'Simple', weapon_group: 'Knife', hands: 1, bulk: 'L' } }
  const item: ContentEntry = { ...winter, id: 'bloody-fang', name: 'Bloody Fang', level: 15, traits: ['Magical', 'Rare'],
    description: 'Base Weapon Dagger\n\nThe bladed inner curve of this +2 greater striking keen wounding dagger has a jagged edge.',
    data: { item_subcategory: 'Specific Magic Weapons', rarity: 'rare', url: 'https://2e.aonprd.com/Equipment.aspx?ID=3486' } }
  const [entry] = makeNamedWeaponEntries([dagger, item], [{ name: 'Keen' }, { name: 'Wounding' }])
  expect(entry).toMatchObject({ name: 'Bloody Fang', data: { named_weapon_potency: 2, named_weapon_striking: 2, named_weapon_runes: 'Wounding;Keen' } })
  const at = (level: number) => withNamedWeaponState(entry, owned('Bloody Fang'), level)?.data
  expect(at(14)?.named_weapon_runes).toBe('Wounding;Returning;Grievous;Bloodthirsty')
  expect(at(15)).toMatchObject({ named_weapon_runes: 'Wounding;Returning;Grievous;Bloodthirsty' })
  expect(at(20)?.named_weapon_runes).toBe('Wounding;Returning;Grievous;Bloodthirsty')
  expect(at(15)?.named_weapon_material).toBe('')
  expect([at(17)?.named_weapon_material, at(18)?.named_weapon_material]).toEqual(['Orichalcum', 'Orichalcum'])
})

it('implements Blade of the Black Sovereign as a Greatsword or Bastard Sword with scaling Shock, Grievous and Adamantine', () => {
  const sword = (name: string): ContentEntry => ({ ...bow(name, false, false), traits: ['Versatile P'],
    data: { damage: '1d12 slashing', range: 0, weapon_type: 'Melee', weapon_category: 'Martial', weapon_group: 'Sword', hands: 2, bulk: 2 } })
  const item: ContentEntry = { ...winter, id: 'black-sovereign', name: 'Blade of the Black Sovereign', level: 15, traits: ['Electricity', 'Magical', 'Unique'],
    description: 'Base Weapon Greatsword\n\nThis +2 greater striking shock greatsword is forged from standard-grade adamantine.',
    data: { item_subcategory: 'Specific Magic Weapons', url: 'https://2e.aonprd.com/Equipment.aspx?ID=775' } }
  const found = makeNamedWeaponEntries([sword('Greatsword'), sword('Bastard Sword'), item], [{ name: 'Shock' }])
  expect(found.map(entry => entry.name)).toContain('Blade of the Black Sovereign (Bastard Sword)')
  const entry = found.find(candidate => candidate.name === 'Blade of the Black Sovereign (Greatsword)')!
  const at = (level: number) => withNamedWeaponState(entry, owned(entry.name), level)?.data
  expect(at(10)).toMatchObject({ named_weapon_runes: 'Shock;Grievous;Serrating', named_weapon_material: 'Adamantine (Standard-Grade)' })
  expect(at(17)).toMatchObject({ named_weapon_runes: 'Shock (Greater);Grievous;Serrating', named_weapon_material: 'Adamantine (High-Grade)' })
  expect(effectiveWeapon({ ...c, level: 12 }, [...found, sword('Greatsword')], owned(entry.name))).toMatchObject({ potency: 2, striking: 2 })
  const entries = [sword('Greatsword'), sword('Bastard Sword'), item]
  const variants = gearPickerEntries(entries, 'weapon').filter(candidate => candidate.data.named_weapon_source === item.name)
  expect(variants.map(variant => specificMagicItemName(variant)).sort()).toEqual([
    'Bastard Sword of the Black Sovereign', 'Greatsword of the Black Sovereign',
  ])
  for (const [saved, display] of [
    ['Blade of the Black Sovereign', 'Greatsword of the Black Sovereign'],
    ['Blade of the Black Sovereign (Greatsword)', 'Greatsword of the Black Sovereign'],
    ['Blade of the Black Sovereign (Bastard Sword)', 'Bastard Sword of the Black Sovereign'],
  ]) {
    for (const displayOnly of [false, true]) {
      const markup = renderToStaticMarkup(<WeaponList c={{ ...c, weapons: [owned(saved)] }} entries={entries}
        save={() => {}} displayOnly={displayOnly} />)
      expect(markup).toContain(`>${display}</button>`)
      expect(markup).not.toContain('aria-label="Blade of the Black Sovereign weapon type"')
      if (display.startsWith('Bastard Sword')) {
        expect(markup).not.toContain('aria-label="Weapon material"')
        expect(markup).not.toContain('<span>Material</span>')
        expect(effectiveWeapon({ ...c, weapons: [owned(saved)] }, entries, owned(saved)).material)
          .toMatch(/^Adamantine/)
      }
    }
  }
})

it('adds Briar Greatsword while retaining its saved Bastard Sword and sharpness powers', () => {
  const previous = getSettings().briarGreatsword
  onTestFinished(() => updateSettings({ briarGreatsword: previous }))
  updateSettings({ briarGreatsword: true })
  const bastard: ContentEntry = { ...bow('Bastard Sword', false), data: { damage: '1d8 slashing', hands: 1, weapon_category: 'Martial' } }
  const greatsword: ContentEntry = { ...bastard, id: 'greatsword', name: 'Greatsword', data: { ...bastard.data, damage: '1d12 slashing', hands: 2, bulk: 2 } }
  const baseBriar = specific('Briar', 'Bastard Sword', '+3 greater striking cold iron', [
    '1 Sharpness Point Briar gains shifting.', '4 Sharpness Points Briar gains major striking.',
  ])
  const briar = { ...baseBriar, data: { ...baseBriar.data, bulk: 1 } }
  const entries = [bastard, greatsword, briar]
  const variant = gearPickerEntries(entries, 'weapon').find(entry => entry.data.named_weapon_source === 'Briar' && entry.data.named_weapon_base === 'Greatsword')!
  expect(variant).toMatchObject({ source: 'homebrew', data: { damage: '1d12 slashing', hands: 2, bulk: 2 } })
  expect(specificMagicItemName(variant)).toBe('Briar Greatsword')
  expect(withNamedWeaponState(variant, { ...owned(variant.name), briarSharpness: 4 })?.data.named_weapon_striking).toBe(3)
  expect(weaponEntry(entries, 'Briar')?.data.named_weapon_base).toBe('Bastard Sword')
  updateSettings({ briarGreatsword: false })
  expect(gearPickerEntries(entries, 'weapon').some(entry => entry.name === variant.name)).toBe(false)
  expect(weaponEntry(entries, variant.name)?.data.named_weapon_base).toBe('Greatsword')
})

it.each([false, true])('includes Serrating damage on Briar and both Black Sovereign blades (%s)', displayOnly => {
  const briar = specific('Briar', 'Bastard Sword', '+3 greater striking cold iron', [
    '1 Sharpness Point Briar gains shifting.',
    '4 Sharpness Points Briar gains major striking.',
    '8 Sharpness Points Briar gains +4 potency.',
    '14 Sharpness Points Briar gains conditional vorpal.',
    '20 Sharpness Points Briar gains vorpal.',
  ])
  const blackSovereign: ContentEntry = { ...winter, id: 'black-sovereign', name: 'Blade of the Black Sovereign', level: 15,
    description: 'Base Weapon Greatsword\n\nThis +2 greater striking shock greatsword is forged from standard-grade adamantine.',
    data: { item_subcategory: 'Specific Magic Weapons' } }
  const greatsword = melee('Greatsword', '1d12 slashing')
  const entries = [...namedCatalog, greatsword, briar, blackSovereign]
  for (const name of ['Briar', 'Blade of the Black Sovereign (Greatsword)', 'Blade of the Black Sovereign (Bastard Sword)']) {
    const weapon = { ...owned(name), briarSharpness: 20 }
    const character = { ...c, weapons: [weapon] }
    expect(effectiveWeapon(character, entries, weapon).runes.filter(rune => rune === 'Serrating')).toHaveLength(1)
    expect(effectiveWeapon(character, entries, { ...weapon, runes: ['Serrating'] }).runes.filter(rune => rune === 'Serrating')).toHaveLength(1)
    const html = renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(html).toContain(' + 1d4 S')
    expect(html).toContain('>Serrating</button>')
  }
})

it('scales Scalding Gauntlets potency, striking and Flaming with level and hides graded duplicates', () => {
  const gauntlet: ContentEntry = { ...bow('Spiked Gauntlet', false, false), traits: ['Agile', 'Free-Hand'],
    data: { damage: '1d4 piercing', range: 0, weapon_type: 'Melee', weapon_category: 'Simple', weapon_group: 'Brawling', hands: 1, bulk: 'L' } }
  const item: ContentEntry = { ...winter, id: 'scalding', name: 'Scalding Gauntlets', level: 11, traits: ['Fire', 'Invested', 'Magical'],
    description: 'Base Weapon Spiked Gauntlet\n\nThese are a pair of +2 striking spiked gauntlets.',
    data: { item_subcategory: 'Specific Magic Weapons', url: 'https://2e.aonprd.com/Equipment.aspx?ID=2608' } }
  const greater: ContentEntry = { ...item, id: 'scalding-greater', name: 'Scalding Gauntlets (Greater)', level: 13,
    description: 'Base Weapon Spiked Gauntlet\n\nThe gauntlets are a +2 greater striking flaming spiked gauntlet.' }
  const plain: ContentEntry = { ...gauntlet, id: 'gauntlet', name: 'Gauntlet', data: { ...gauntlet.data, damage: '1d4 bludgeoning' } }
  const bladed: ContentEntry = { ...gauntlet, id: 'bladed', name: 'Bladed Gauntlet', data: { ...gauntlet.data, damage: '1d4 slashing' } }
  const catalog = [gauntlet, plain, bladed, item, greater]
  const entries = makeNamedWeaponEntries(catalog, [{ name: 'Flaming' }])
  expect(gearPickerEntries(catalog, 'weapon').filter(entry => entry.data.named_weapon_source === 'Scalding Gauntlet')
    .map(entry => entry.data.named_weapon_base)).toEqual(['Spiked Gauntlet'])
  expect(weaponEntry(catalog, 'Scalding Gauntlet (Bladed Gauntlet)')?.data.named_weapon_base).toBe('Bladed Gauntlet')
  expect(entries.map(entry => entry.name).filter(name => name.startsWith('Scalding')).sort()).toEqual(['Scalding Gauntlet (Bladed Gauntlet)',
    'Scalding Gauntlet (Gauntlet)', 'Scalding Gauntlet (Spiked Gauntlet)', 'Scalding Gauntlets'])
  expect(entries.map(entry => entry.name).filter(name => name.startsWith('Freezing')).sort()).toEqual(['Freezing Gauntlet (Bladed Gauntlet)', 'Freezing Gauntlet (Gauntlet)', 'Freezing Gauntlet (Spiked Gauntlet)'])
  const shock = entries.find(entry => entry.name === 'Shocking Gauntlet (Bladed Gauntlet)')!
  expect(withNamedWeaponState(shock, owned(shock.name), 18)?.data.named_weapon_runes).toBe('Shock (Greater)')
  expect(specificMagicItemName(shock)).toBe('Shocking Bladed Gauntlet')
  expect(entries.find(entry => entry.name === 'Scalding Gauntlet (Gauntlet)')?.data.named_weapon_base).toBe('Gauntlet')
  const at = (level: number) => withNamedWeaponState(entries[1], owned('Scalding Gauntlet'), level)?.data
  expect(at(11)).toMatchObject({ named_weapon_potency: 2, named_weapon_striking: 1,
    named_weapon_runes: 'Flaming;Ashen', named_weapon_material: 'Orichalcum' })
  expect(at(13)).toMatchObject({ named_weapon_striking: 2, named_weapon_runes: 'Flaming;Ashen' })
  expect(at(18)).toMatchObject({ named_weapon_potency: 3, named_weapon_runes: 'Flaming (Greater);Ashen (Greater)' })
  for (const entry of entries.filter(candidate => candidate.data.named_weapon_source === 'Scalding Gauntlet')) {
    const state = (level: number, runes: string[] = []) =>
      withNamedWeaponState(entry, { ...owned(entry.name), runes }, level)?.data.named_weapon_runes
    expect(state(8)).toBe('Flaming')
    expect(state(9)).toBe('Flaming;Ashen')
    expect(state(15)).toBe('Flaming;Ashen')
    expect(state(16)).toBe('Flaming;Ashen (Greater)')
    expect(state(11, ['Greater Ashen'])).toBe('Flaming;Ashen (Greater)')
  }
})

it('counts inherited runes toward Scalding Spiked Gauntlet capacity', () => {
  const previous = getSettings()
  onTestFinished(() => updateSettings(previous))
  updateSettings({ gauntletHandwrapRunes: true })
  const spiked: ContentEntry = { ...bow('Spiked Gauntlet', false, false), traits: ['Free-Hand'],
    data: { weapon_type: 'Melee', weapon_category: 'Martial', hands: 1, damage: '1d4 piercing' } }
  const item: ContentEntry = { ...winter, id: 'scalding', name: 'Scalding Gauntlets',
    description: 'Base Weapon Spiked Gauntlet. These are +2 striking spiked gauntlets.',
    data: { item_subcategory: 'Specific Magic Weapons' } }
  const entries = [spiked, item, rune('Flaming'), rune('Grappling'), rune('Shoving'), rune('Ghost Touch')]
  const weapon = { ...owned('Scalding Gauntlet (Spiked Gauntlet)'), runes: ['Ghost Touch'] }
  const character = { ...c, level: 20, weapons: [weapon] }
  expect(effectiveWeapon(character, entries, weapon).runes)
    .toEqual(['Flaming (Greater)', 'Ashen (Greater)', 'Grappling', 'Shoving'])
  expect(weapon.runes).toEqual(['Ghost Touch'])
  for (const displayOnly of [false, true]) {
    const markup = renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(markup).not.toContain('aria-label="Add property rune"')
    expect(markup).not.toContain('>Ghost Touch</button>')
    for (const name of ['Flaming (Greater)', 'Ashen (Greater)', 'Grappling', 'Shoving'])
      expect(markup).toContain(name)
  }
  expect(effectiveWeapon({ ...character, level: 8 }, entries, weapon).runes)
    .toEqual(['Flaming', 'Ghost Touch'])
  updateSettings({ gauntletHandwrapRunes: false })
  expect(effectiveWeapon(character, entries, weapon).runes)
    .toEqual(['Flaming (Greater)', 'Ashen (Greater)', 'Ghost Touch'])
})

it('shows Scalding Gauntlet Ashen effects in its body instead of attack notes', () => {
  const spiked: ContentEntry = { ...bow('Spiked Gauntlet', false, false), traits: ['Free-Hand'],
    data: { weapon_type: 'Melee', weapon_category: 'Martial', hands: 1, damage: '1d4 piercing' } }
  const item: ContentEntry = { ...winter, id: 'scalding', name: 'Scalding Gauntlets',
    description: 'Base Weapon Spiked Gauntlet. These are +2 striking spiked gauntlets.',
    data: { item_subcategory: 'Specific Magic Weapons' } }
  const entries = [spiked, item, rune('Flaming')]
  const gauntlet = owned('Scalding Gauntlet (Spiked Gauntlet)')
  for (const displayOnly of [false, true]) for (const [level, dc] of [[8, 0], [9, 25], [15, 25], [16, 35]] as const) {
    const markup = renderToStaticMarkup(<WeaponList c={{ ...c, level, weapons: [gauntlet] }}
      entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(markup).not.toContain('<summary>Scalding</summary>')
    if (!dc) expect(markup).not.toContain('<summary>Ashen</summary>')
    else {
      expect(markup).toContain(`<summary>Ashen</summary><p>On hit, target must attempt a DC ${dc} Will save`)
      expect(markup).not.toContain('aria-label="Ashen note"')
      expect(markup).not.toContain('aria-label="Ashen (Greater) note"')
      expect(markup.includes('critical failure extends confusion to 1 minute.')).toBe(dc === 35)
    }
  }
})

it('shows Scalding Gauntlet brawling critical specialization and only the higher persistent fire', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Scalding Gauntlets', 'Spiked Gauntlet', 'Flaming', 'Flaming (Greater)',
    'Ashen', 'Ashen (Greater)'].includes(String(hit._source?.name))), 'pf2e')
  const gauntlet = owned('Scalding Gauntlet (Spiked Gauntlet)')
  for (const displayOnly of [false, true]) for (const [level, damage] of [[9, '1d10'], [16, '1d10'], [18, '2d10']] as const) {
    const markup = renderToStaticMarkup(<WeaponList c={{ ...c, className: 'Bard', level, weapons: [gauntlet] }}
      entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(markup).toContain(`Crit Damage: ${damage} Persistent Fire.`)
    expect(markup).not.toContain('Crit Effects: Brawling')
    expect(markup).not.toContain('when critical specialization applies')
    expect(markup).not.toContain('Crit Effects: Flaming:')
    expect(markup).not.toContain('Crit Effects: Flaming (Greater):')
  }
  for (const displayOnly of [false, true]) for (const level of [4, 15]) {
    const markup = renderToStaticMarkup(<WeaponList c={{ ...c, className: 'Barbarian', level, weapons: [gauntlet] }}
      entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(markup.includes('Crit Effects: Brawling:')).toBe(level === 15)
    expect(markup).not.toContain('when critical specialization applies')
  }
})

it('shows Warrior of Legend shield critical specialization when shield proficiency reaches master', () => {
  const previous = getSettings()
  onTestFinished(() => updateSettings(previous))
  updateSettings({ scaleIgroonSpikes: true })
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Fighter', 'Fighter Weapon Mastery', 'Weapon Legend',
    'Versatile Legend', 'Shield Spikes', 'Scale of Igroon', 'Longspear', 'Halberd', 'Longsword']
    .includes(String(hit._source?.name))), 'pf2e')
  const shield = { id: 'scale', name: 'Scale of Igroon', hardness: 20, hp: 160, damage: 0, raised: false,
    attachedWeapon: { id: 'spikes', name: 'Shield Spikes', potency: 0, striking: 0, runes: [] } }
  for (const displayOnly of [false, true]) for (const [level, rank] of [[5, 2], [12, 2], [13, 3], [19, 4]] as const) {
    const character: Character = { ...c, className: 'Fighter', subclass: 'Warrior of Legend', level, weapons: [], shield }
    const spikes = ownedWeapons(character, entries).find(weapon => weapon.id === 'spikes')!
    expect(weaponAttack(character, entries, spikes).rank).toBe(rank)
    const markup = renderToStaticMarkup(<WeaponList c={character} entries={entries} save={() => {}} displayOnly={displayOnly} />)
    expect(markup.includes('Knock the target up to 10 feet away (forced movement).')).toBe(level >= 13)
  }
  for (const [level, groupRank, otherRank] of [[4, 2, 2], [5, 3, 2], [13, 4, 3], [19, 4, 4]] as const) {
    const character: Character = { ...c, className: 'Fighter', subclass: 'Warrior of Legend', level }
    for (const name of ['Longspear', 'Halberd']) expect(weaponAttack(character, entries, owned(name)).rank).toBe(groupRank)
    expect(weaponAttack(character, entries, owned('Longsword')).rank).toBe(otherRank)
  }
  const fighter: Character = { ...c, className: 'Fighter', subclass: 'Warrior of Legend', level: 13, weapons: [],
    shield: { ...shield, name: 'Steel Shield' } }
  expect(renderToStaticMarkup(<WeaponList c={fighter} entries={entries} save={() => {}} />))
    .toContain('Knock the target back 5 feet (forced movement).')
})

it('labels Scalding Gauntlet variants without repeating the base', () => {
  const entry = { data: { named_weapon_source: 'Scalding Gauntlet', named_weapon_base: 'Bladed Gauntlet' } } as unknown as ContentEntry
  expect(specificMagicItemName(entry)).toBe('Scalding Bladed Gauntlet')
  expect(specificMagicItemName({ data: { ...entry.data, named_weapon_base: 'Gauntlet' } } as unknown as ContentEntry)).toBe('Scalding Gauntlet')
})

it("implements Reaper's Lancet as an Exquisite Sword Cane or its sheath, both +1 striking", () => {
  const cane = (name: string): ContentEntry => ({ ...bow(name, false, false), traits: ['Agile', 'Finesse', 'Parry', 'Twin'],
    data: { damage: '1d6 piercing', range: 0, weapon_type: 'Melee', weapon_category: 'Martial', weapon_group: 'Sword', hands: 1, bulk: 'L' } })
  const item: ContentEntry = { ...winter, id: 'lancet', name: "Reaper's Lancet", level: 5, traits: ['Magical', 'Poison', 'Unique'],
    description: 'Base Weapon Exquisite Sword Cane\n\nThis custom skull-topped +1 striking exquisite sword cane was gilded.',
    data: { item_subcategory: 'Specific Magic Weapons', url: 'https://2e.aonprd.com/Equipment.aspx?ID=1' } }
  const found = makeNamedWeaponEntries([cane('Exquisite Sword Cane'), cane('Exquisite Sword Cane Sheath'), item], [])
  expect(found.map(entry => entry.name)).toEqual(expect.arrayContaining(["Reaper's Lancet", "Reaper's Lancet (Exquisite Sword Cane Sheath)"]))
  expect(found.every(entry => entry.data.named_weapon_potency === 1 && entry.data.named_weapon_striking === 1)).toBe(true)
})

it("scales Reaper's Lancet and its sheath with orichalcum and automatic runes", () => {
  const cane = (name: string): ContentEntry => ({ ...bow(name, false, false), traits: ['Agile', 'Finesse', 'Parry', 'Twin'],
    data: { damage: '1d6 piercing', range: 0, weapon_type: 'Melee', weapon_category: 'Martial', weapon_group: 'Sword', hands: 1, bulk: 'L' } })
  const item: ContentEntry = { ...winter, id: 'lancet', name: "Reaper's Lancet", level: 5, traits: ['Magical', 'Poison', 'Unique'],
    description: 'Base Weapon Exquisite Sword Cane\n\nThis custom +1 striking exquisite sword cane was gilded.',
    data: { item_subcategory: 'Specific Magic Weapons', url: 'https://2e.aonprd.com/Equipment.aspx?ID=1' } }
  const catalog = [cane('Exquisite Sword Cane'), cane('Exquisite Sword Cane Sheath'), item,
    ...makeNamedWeaponEntries([cane('Exquisite Sword Cane'), cane('Exquisite Sword Cane Sheath'), item], [])]
  const lancet = effectiveWeapon({ ...c, level: 15, className: 'Fighter' }, catalog, owned("Reaper's Lancet"))
  expect(lancet.runes).toEqual(expect.arrayContaining(['Wounding', 'Poison (Greater)', 'Keen', 'Grievous']))
  const sheath = effectiveWeapon({ ...c, level: 9, className: 'Fighter' }, catalog, owned("Reaper's Lancet (Exquisite Sword Cane Sheath)"))
  expect(sheath.runes).toEqual(expect.arrayContaining(['Crushing (Greater)', 'Shockwave', 'Impactful', 'Grievous']))
  for (const name of ["Reaper's Lancet", "Reaper's Lancet (Exquisite Sword Cane Sheath)"]) {
    for (const level of [9, 20]) {
      const weapon = owned(name)
      const character = { ...c, level, className: 'Fighter', weapons: [weapon] }
      expect(effectiveWeapon(character, catalog, weapon).material).toBe('Orichalcum')
      for (const displayOnly of [false, true]) {
        const markup = renderToStaticMarkup(<WeaponList c={character} entries={catalog} save={() => {}} displayOnly={displayOnly} />)
        expect(markup).not.toContain('>Orichalcum</button>')
        expect(markup).not.toContain('Orichalcum (High-Grade)')
        expect(markup).not.toContain('Orichalcum (Standard-Grade)')
      }
    }
  }
})

it("shows each sword cane form's critical specialization with grievous only when eligible", () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Exquisite Sword Cane', 'Exquisite Sword Cane Sheath', "Reaper's Lancet",
    'Grievous'].includes(String(hit._source?.name))), 'pf2e')
  const catalog = [...entries, ...makeNamedWeaponEntries(entries, [{ name: 'Grievous' }])]
  for (const [name, group, regular, enhanced] of [
    ['Exquisite Sword Cane', 'Sword', 'start of your next turn', 'end of your next turn'],
    ['Exquisite Sword Cane Sheath', 'Club', '10 feet away', '15 feet away'],
  ] as const) {
    for (const displayOnly of [false, true]) {
      const render = (weapon: OwnedWeapon, level: number) => renderToStaticMarkup(
        <WeaponList c={{ ...c, className: 'Barbarian', level, weapons: [weapon] }}
          entries={catalog} save={() => {}} displayOnly={displayOnly} />)
      const base = owned(name)
      expect(render(base, 10)).toContain(`${group}:`)
      expect(render(base, 10)).toContain(regular)
      expect(render({ ...base, potency: 1, runes: ['Grievous'] }, 10)).toContain(enhanced)
      expect(render(base, 4)).not.toContain(`${group}:`)
      const named = owned(group === 'Sword' ? "Reaper's Lancet" : "Reaper's Lancet (Exquisite Sword Cane Sheath)")
      expect(render(named, 10)).toContain(`${group}:`)
      expect(render(named, 10)).toContain(enhanced)
      expect(render(named, 4)).not.toContain(`${group}:`)
    }
  }
})

it('keeps every built-in Bloody Fang rune despite the potency rune cap', () => {
  const dagger: ContentEntry = { ...bow('Dagger', false, false), traits: ['Agile', 'Finesse', 'Thrown 10 ft.', 'Versatile S'],
    data: { damage: '1d4 piercing', range: 0, thrown_range: 10, weapon_type: 'Melee', weapon_category: 'Simple', weapon_group: 'Knife', hands: 1, bulk: 'L' } }
  const item: ContentEntry = { ...winter, id: 'bloody-fang', name: 'Bloody Fang', level: 15, traits: ['Magical', 'Rare'],
    description: 'Base Weapon Dagger\n\nThis +2 greater striking keen wounding dagger.',
    data: { item_subcategory: 'Specific Magic Weapons', url: 'https://2e.aonprd.com/Equipment.aspx?ID=3486' } }
  const catalog = [dagger, item, ...makeNamedWeaponEntries([dagger, item], [{ name: 'Keen' }, { name: 'Wounding' }])]
  const weapon = effectiveWeapon({ ...c, level: 15, className: 'Fighter' }, catalog, owned('Bloody Fang'))
  expect(weapon.runes).toEqual(['Wounding', 'Returning', 'Grievous', 'Bloodthirsty'])
  expect(weapon.runes).not.toContain('Keen')
  const saved = { ...owned('Bloody Fang'), runes: ['Corrosive', 'Poison'] }
  const character = { ...c, level: 15, className: 'Fighter', weapons: [saved] }
  expect(effectiveWeapon(character, catalog, saved).runes)
    .toEqual(['Wounding', 'Returning', 'Grievous', 'Bloodthirsty', 'Corrosive', 'Poison'])
  const markup = renderToStaticMarkup(<WeaponList c={{ ...character, weapons: [owned('Bloody Fang')] }} entries={catalog} save={() => {}} />)
  expect(markup).toContain('>Grievous</button>')
  expect(markup).toContain('>Bloodthirsty</button>')
  expect(markup).not.toContain('>Corrosive</button>')
  expect(markup).not.toContain('>Poison</button>')
})

it('automatically upgrades potency and striking of specific weapons by level', () => {
  const cane: ContentEntry = { ...bow('Exquisite Sword Cane', false, false), traits: ['Agile', 'Finesse', 'Parry', 'Twin'],
    data: { damage: '1d6 piercing', range: 0, weapon_type: 'Melee', weapon_category: 'Martial', weapon_group: 'Sword', hands: 1, bulk: 'L' } }
  const item: ContentEntry = { ...winter, id: 'lancet', name: "Reaper's Lancet", level: 5, traits: ['Magical', 'Poison', 'Unique'],
    description: 'Base Weapon Exquisite Sword Cane\n\nThis custom +1 striking exquisite sword cane was gilded.',
    data: { item_subcategory: 'Specific Magic Weapons', url: 'https://2e.aonprd.com/Equipment.aspx?ID=1' } }
  const catalog = [cane, item, ...makeNamedWeaponEntries([cane, item], [])]
  const at = (level: number) => effectiveWeapon({ ...c, level, className: 'Fighter' }, catalog, owned("Reaper's Lancet"))
  expect(at(5)).toMatchObject({ potency: 1, striking: 1 })
  expect(at(12)).toMatchObject({ potency: 2, striking: 2 })
  expect(at(19)).toMatchObject({ potency: 3, striking: 3 })
})

it.each([
  ['Bloodgorger Scythe', 7, '+1 [striking](/Equipment.aspx?ID=2829)', 1, 1, [], ['Root in Blood']],
  ['Grisly Scythe', 9, '+1 [striking](/Equipment.aspx?ID=280) [wounding](/Equipment.aspx?ID=309)', 1, 1, ['Wounding'], ['Agonizing Reaping']],
  ['Hundred-Moth Caress', 8, '+1 [striking](/Equipment.aspx?ID=2861)', 1, 1, [], ['Pallid Reaping']],
  ["Reaper's Toll", 15, '+2 [greater striking](/Equipment.aspx?ID=2861) [decaying](/Equipment.aspx?ID=2835)', 2, 2, ['Decaying'], ['Reaper\'s Claim']],
  ['Vampiric Scythe', 13, '+2 [greater striking](/Equipment.aspx?ID=280) [wounding](/Equipment.aspx?ID=309)', 2, 2, ['Wounding'], ['Drink Blood']],
])('implements %s as an enchanted scythe', (name, level, enchant, potency, striking, runes, abilities) => {
  const item = mapAonHit({ _id: `equipment-${level}`, _source: {
    name, category: 'equipment', level, price: 100, bulk: 2, item_subcategory: 'Specific Magic Weapons', trait: ['Magical'],
    markdown: `**Base Weapon** [Scythe](/Weapons.aspx?ID=394)\n\n---\n\nThis _${enchant} [scythe](/Weapons.aspx?ID=394)_ is eerie.\n\n**Activate** command; **Effect** Something happens.`,
  } }, 'pf2e')!
  const scythe: ContentEntry = { ...bow('Scythe', false, false), traits: ['Deadly d10', 'Trip'],
    data: { weapon_type: 'Melee', weapon_category: 'Martial', weapon_group: 'Polearm', hands: 2, damage: '1d10 slashing' } }
  const entries = [item, scythe, ...['Wounding', 'Keen', 'Grievous', 'Decaying', 'Bloodthirsty'].map(rune)]
  const choices = gearPickerEntries(entries, 'weapon').filter(entry => entry.name === name)
  expect(choices).toHaveLength(1)
  expect(choices[0].data).toMatchObject({ named_weapon_base: 'Scythe', named_weapon_rules_missing: false })
  expect(effectiveWeapon({ ...c, level }, entries, owned(name))).toMatchObject({ potency, striking, material: 'Orichalcum' })
  const expected = name === "Reaper's Toll" ? ['Wounding', 'Grievous', 'Decaying (Greater)', 'Bloodthirsty']
    : [...runes, 'Wounding', 'Keen', 'Grievous', 'Decaying', 'Bloodthirsty']
  expect(effectiveWeapon({ ...c, level }, entries, owned(name)).runes).toEqual(expect.arrayContaining(expected))
  expect(namedWeaponAbilities(choices[0]).map(ability => ability.name)).toEqual(expect.arrayContaining(abilities))
})

it("upgrades Reaper's Toll Decaying at level 15 without automatically granting Keen", () => {
  const item = mapAonHit({ _id: 'reapers-toll', _source: {
    name: "Reaper's Toll", category: 'equipment', level: 15, item_subcategory: 'Specific Magic Weapons',
    markdown: '**Base Weapon** [Scythe](/Weapons.aspx?ID=394)\n\nThis _+2 [greater striking](/Equipment.aspx?ID=2861) [decaying](/Equipment.aspx?ID=2835) [scythe](/Weapons.aspx?ID=394)_.',
  } }, 'pf2e')!
  const scythe: ContentEntry = { ...bow('Scythe', false, false), traits: ['Deadly d10', 'Trip'],
    data: { weapon_type: 'Melee', weapon_category: 'Martial', weapon_group: 'Polearm', hands: 2, damage: '1d10 slashing' } }
  const entries = [item, scythe, ...['Wounding', 'Keen', 'Grievous', 'Decaying', 'Decaying (Greater)', 'Bloodthirsty'].map(rune)]
  const weapon = owned(item.name)
  const at = (level: number) => effectiveWeapon({ ...c, level }, entries, weapon).runes
  expect(at(14).sort()).toEqual(['Bloodthirsty', 'Decaying', 'Grievous', 'Wounding'])
  expect(at(15).sort()).toEqual(['Bloodthirsty', 'Decaying (Greater)', 'Grievous', 'Wounding'])
  expect(at(20).sort()).toEqual(['Bloodthirsty', 'Decaying (Greater)', 'Grievous', 'Wounding'])
  expect(effectiveWeapon({ ...c, level: 14 }, entries, { ...weapon, runes: ['Decaying (Greater)'] }).runes)
    .toContain('Decaying (Greater)')
  expect(weapon.runes).toEqual([])
  const html = renderToStaticMarkup(<WeaponList c={{ ...c, level: 15, weapons: [weapon] }} entries={entries} save={() => {}} />)
  expect(html).toContain('Decaying (Greater)')
  expect(html).toContain('4d4 persistent void damage')
})

it('applies polearm critical specialization to named scythes', () => {
  const item = mapAonHit({ _id: 'equipment-8', _source: {
    name: 'Hundred-Moth Caress', category: 'equipment', level: 8, price: 100, bulk: 2, item_subcategory: 'Specific Magic Weapons', trait: ['Magical'],
    markdown: '**Base Weapon** [Scythe](/Weapons.aspx?ID=394)\n\n---\n\nThis _+1 [striking](/Equipment.aspx?ID=2861) [scythe](/Weapons.aspx?ID=394)_ is eerie.',
  } }, 'pf2e')!
  const scythe: ContentEntry = { ...bow('Scythe', false, false), traits: ['Deadly d10', 'Trip'],
    data: { weapon_type: 'Melee', weapon_category: 'Martial', weapon_group: 'Polearm', hands: 2, damage: '1d10 slashing' } }
  const fighter = { ...c, className: 'Barbarian', level: 8, weapons: [owned(item.name)] }
  const html = renderToStaticMarkup(<WeaponList c={fighter} entries={[item, scythe]} save={() => {}} />)
  const plain = renderToStaticMarkup(<WeaponList c={{ ...fighter, weapons: [owned('Scythe')] }} entries={[scythe]} save={() => {}} />)
  expect(plain).toContain('Move the target 5 feet')
  expect(html).toContain('Move the target 5 feet')
})
