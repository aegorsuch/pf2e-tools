import Dexie, { type EntityTable } from 'dexie'
import type { Character, ContentEntry } from './types'
import type { Encounter } from './encounters'
import type { Adventure, AdventureFile } from './adventures'
import { normalizeAcolyte } from './backgrounds'
import { REMOVED_FULL_PLATE_NAMES } from './namedArmor'
import { additionalArmorName } from './additionalArmor'
import { removeRetiredShadowpiercerDancerSpear, removeRetiredSlarpPlasmaCaster, retireSlarpPlasmaCasterContent } from './retiredWeapons'
import { migrateVersatileRacket } from './versatileRacket'

export const db = new Dexie('2e-builder') as Dexie & {
  characters: EntityTable<Character, 'id'>
  content: EntityTable<ContentEntry, 'id'>
  encounters: EntityTable<Encounter, 'id'>
  adventures: EntityTable<Adventure, 'id'>
  adventureFiles: EntityTable<AdventureFile, 'id'>
}

db.version(1).stores({
  characters: 'id, *systems, updatedAt',
  content: 'id, *systems, kind, source, updatedAt',
})

db.version(2).stores({
  encounters: 'id, updatedAt',
})

db.version(3).stores({
  adventures: 'id, updatedAt',
  adventureFiles: 'id',
})

export const newId = () => crypto.randomUUID()

const removedArmorNames = new Set([
  'Ancestral Embrace',
  'Ancestral Embrace Hide Armor',
  'Ancestral Embrace Heavy Hide Armor',
  ...REMOVED_FULL_PLATE_NAMES,
])
const removedEquipmentNames = new Set([
  'Ancestral Embrace Hide Armor',
  'Ancestral Embrace Heavy Hide Armor',
  ...REMOVED_FULL_PLATE_NAMES,
])

export async function ensureSupplementalContent() {
  const [supplemental, { sfSpecificWeapons }] = await Promise.all([
    import('./supplemental'),
    import('./sfSpecificWeapons'),
  ])
  const {
    DISARMING_RUNE, BLEED_MODULE, WOUNDING_MODULE_TACTICAL, GRAPPLING_MODULE, GRAPPLING_RUNE, PARRYING_RUNE, THROWING_RUNE,
    SHOVING_MODULE, SHOVING_RUNE, POISON_RUNE, GREATER_POISON_RUNE, HAFT_STRIKER_WEAPON, HUNTERS_ARROWHEADS, KILLERS_BELT_MAJOR, MAZMEZZ_DEITY,
    PLASMA_ARRAY, OATHBOW, PATHFINDER_TAILBLADE, SUPERIOR_DATAJACK, GREATER_GENETIC_BACKUP, PILOTING_INTERFACES, CYBERNETIC_GRADES, ADVANCED_PILOTING_INSTRUMENTS, homebrewCharacterOptions, homebrewCompanions, homebrewWeapons, migrateCopiedFeats,
    removeColdIronTusks, BLOODRAGER_INSIGHTS, rangerHomebrewFeats, rangerHomebrewSpells, divineSpellVariantNames,
  } = supplemental
  await db.transaction('rw', db.content, db.characters, async () => {
    const tusks = await db.content.get('homebrew:cold-iron-tusks')
    if (tusks && !tusks.deleted) await removeEntry(tusks.id)
    const featRenames = new Map<string, { id: string; name: string }>()
    for (const { tradition } of BLOODRAGER_INSIGHTS) {
      const id = `homebrew:bloodragers-insight-${tradition.toLowerCase()}`
      const existing = await db.content.get(id)
      if (!existing || existing.updatedAt === 1 && !existing.deleted) {
        featRenames.set(`Bloodrager's Insight (${tradition})`, { id, name: `Charismatic Bloodrager (${tradition})` })
      }
    }
    const relentlessQuarry = await db.content.get('homebrew:relentless-quarry')
    if (!relentlessQuarry || relentlessQuarry.updatedAt === 1 && !relentlessQuarry.deleted)
      featRenames.set('Relentless Quarry', { id: 'homebrew:relentless-quarry', name: 'Relentless Hunter' })
    const fellingArrow = await db.content.get('homebrew:felling-arrow')
    if (!fellingArrow || fellingArrow.updatedAt === 1 && !fellingArrow.deleted)
      featRenames.set('Felling Arrow', { id: 'homebrew:felling-arrow', name: 'Felling Strike' })
    const skyfallArrow = await db.content.get('homebrew:skyfall-arrow')
    if (!skyfallArrow || skyfallArrow.updatedAt === 1 && !skyfallArrow.deleted)
      featRenames.set('Skyfall Arrow', { id: 'homebrew:skyfall-arrow', name: 'Skyfall Strike' })
    const interceptingShot = await db.content.get('homebrew:intercepting-shot')
    if (!interceptingShot || interceptingShot.updatedAt === 1 && !interceptingShot.deleted)
      featRenames.set('Intercepting Shot', { id: 'homebrew:intercepting-shot', name: 'Intercepting Strike' })
    const mobileHunter = await db.content.get('homebrew:mobile-hunter')
    if (mobileHunter?.source === 'homebrew' && mobileHunter.updatedAt === 1 && !mobileHunter.deleted) await removeEntry(mobileHunter.id)
    for (const id of ['homebrew:echo-arrow', 'homebrew:echo-shot']) {
      const stale = await db.content.get(id)
      if (stale?.source === 'homebrew' && stale.updatedAt === 1 && !stale.deleted) await removeEntry(id)
    }
    const spellRenames: [string, string][] = [['"Echo Arrow"', '"Echo Strike"'], ['"Echo Shot"', '"Echo Strike"'],
      ['"homebrew:echo-arrow"', '"homebrew:echo-strike"'], ['"homebrew:echo-shot"', '"homebrew:echo-strike"']]
    for (const character of await db.characters.toArray()) {
      const renamedText = spellRenames.reduce((text, [from, to]) => text.split(from).join(to), JSON.stringify(character))
      const renamedSpells: Character = renamedText === JSON.stringify(character) ? character : JSON.parse(renamedText)
      const removedFeats = new Set(['Mobile Hunt', 'Mobile Hunter'])
      const withoutMobileHunt = renamedSpells.feats.some(feat => removedFeats.has(feat.name) && (!feat.sourceId || feat.sourceId === 'homebrew:mobile-hunter'))
        ? { ...renamedSpells, feats: renamedSpells.feats.filter(feat => !(removedFeats.has(feat.name) && (!feat.sourceId || feat.sourceId === 'homebrew:mobile-hunter'))),
          entryIds: renamedSpells.entryIds.filter(id => id !== 'homebrew:mobile-hunter') } : renamedSpells
      const classGrafters = new Set(['Grafter', 'Greater Grafter', 'Major Grafter'])
      const withoutClassGrafters = withoutMobileHunt.feats.some(feat => classGrafters.has(feat.name) && feat.type === 'Class Feat')
        ? { ...withoutMobileHunt, feats: withoutMobileHunt.feats.filter(feat => !(classGrafters.has(feat.name) && feat.type === 'Class Feat')) }
        : withoutMobileHunt
      const graftedRenames: Record<string, string> = { Grafter: 'Greater Grafted Body', 'Greater Grafter': 'Major Grafted Body', 'Major Grafter': 'True Grafted Body', 'Finely Grafted': 'Finely Grown' }
      const renamedGrafted = withoutClassGrafters.feats.some(feat => graftedRenames[feat.name])
        ? { ...withoutClassGrafters, feats: withoutClassGrafters.feats.map(feat => graftedRenames[feat.name] ? { ...feat, name: graftedRenames[feat.name] } : feat) }
        : withoutClassGrafters
      const migrated = migrateVersatileRacket(removeRetiredSlarpPlasmaCaster(removeRetiredShadowpiercerDancerSpear(migrateCopiedFeats(normalizeAcolyte(removeColdIronTusks(renamedGrafted))))))
      const mobile = migrated
      const feats = mobile.feats.map(feat => {
        const rename = featRenames.get(feat.name)
        return rename && (!feat.sourceId || feat.sourceId === rename.id) ? { ...feat, name: rename.name } : feat
      })
      const weapons = mobile.weapons?.map(weapon => weapon.name === 'Finesse Scimitar'
        ? { ...weapon, name: 'Scimitar' } : weapon)
      const renameArmor = <T extends { name: string }>(armor: T): T => {
        const name = mobile.systems.includes('pf2e') ? additionalArmorName(armor.name) : armor.name
        return name === armor.name ? armor : { ...armor, name }
      }
      const armors = mobile.armors?.filter(armor => !removedArmorNames.has(armor.name)).map(renameArmor)
      const equipment = mobile.equipment
        .filter(item => !removedEquipmentNames.has(item.name))
        .map(item => item.name === 'Finesse Scimitar' ? { ...item, name: 'Scimitar' } : renameArmor(item))
      const armorChanged = !!armors && (armors.length !== mobile.armors?.length
        || armors.some((armor, index) => armor !== mobile.armors?.[index]))
      const updated = feats.some((feat, index) => feat !== mobile.feats[index])
        || weapons?.some((weapon, index) => weapon !== mobile.weapons?.[index])
        || armorChanged || equipment.length !== mobile.equipment.length
        || equipment.some((item, index) => item !== mobile.equipment[index])
        ? { ...mobile, feats, weapons, equipment, ...(armorChanged ? { armors } : {}) } : mobile
      if (updated !== character) await db.characters.put({ ...updated, updatedAt: Math.max(Date.now(), updated.updatedAt) })
    }
    if (!await db.content.get(HAFT_STRIKER_WEAPON.id)) await db.content.add(HAFT_STRIKER_WEAPON)
    const hardwood = await db.content.get('homebrew:hardwood-armor-ranger-druid')
    if (hardwood?.source === 'homebrew' && !hardwood.deleted) await removeEntry(hardwood.id)
    const primalNimbleness = await db.content.get('homebrew:primal-nimbleness')
    if (primalNimbleness?.source === 'homebrew' && !primalNimbleness.deleted) await removeEntry(primalNimbleness.id)
    const switchPrey = await db.content.get('homebrew:switch-prey')
    if (switchPrey?.source === 'homebrew' && switchPrey.updatedAt === 1 && !switchPrey.deleted)
      await removeEntry(switchPrey.id)
    for (const id of ['homebrew:claymore', 'homebrew:broad-bladed-spear']) {
      const entry = await db.content.get(id)
      if (entry?.source === 'homebrew' && !entry.deleted && !entry.data.retired) {
        await db.content.put({ ...entry, data: { ...entry.data, retired: true }, updatedAt: Date.now() })
      }
    }
    const bases = await db.content.where('kind').anyOf('companion', 'weapon', 'feat').toArray()
    for (const entry of bases) {
      const retired = retireSlarpPlasmaCasterContent(entry)
      if (retired !== entry) await db.content.put(retired)
    }
    bases.push(...await db.content.where('kind').equals('spell').filter(entry =>
      divineSpellVariantNames.includes(entry.name)).toArray())
    const slarp = await db.content.get('aon:sf2e:treasure--235-slarp')
    if (slarp) bases.push(slarp)
    const groups = await db.content.where('kind').anyOf('weaponGroup', 'armorGroup').toArray()
    const specificWeapons = sfSpecificWeapons(bases)
    const rangerIds = new Set([...rangerHomebrewFeats, ...rangerHomebrewSpells].map(entry => entry.id))
    const customGear = await db.content.where('source').equals('homebrew').filter(entry =>
      (entry.kind === 'weapon' || entry.kind === 'armor') && typeof entry.data.group === 'string').toArray()
    for (const gear of customGear) {
      const field = gear.kind === 'weapon' ? 'weapon_group' : 'armor_group'
      const group = groups.find(candidate => candidate.id === gear.data.group && candidate.kind === `${gear.kind}Group`)
      if (group && !gear.data[field]) await db.content.put({ ...gear, data: { ...gear.data, [field]: group.name }, updatedAt: Date.now() })
    }
    for (let entry of [DISARMING_RUNE, GRAPPLING_RUNE, PARRYING_RUNE, THROWING_RUNE, SHOVING_RUNE, POISON_RUNE, GREATER_POISON_RUNE, GRAPPLING_MODULE, SHOVING_MODULE, BLEED_MODULE, WOUNDING_MODULE_TACTICAL, KILLERS_BELT_MAJOR, MAZMEZZ_DEITY, PLASMA_ARRAY, OATHBOW, PATHFINDER_TAILBLADE, SUPERIOR_DATAJACK, GREATER_GENETIC_BACKUP, ADVANCED_PILOTING_INSTRUMENTS, ...PILOTING_INTERFACES, ...CYBERNETIC_GRADES, ...HUNTERS_ARROWHEADS, ...homebrewCompanions(bases), ...homebrewWeapons([...bases, ...specificWeapons]), ...specificWeapons, ...homebrewCharacterOptions(bases)]) {
      const existing = await db.content.get(entry.id)
      if (entry.id.startsWith('homebrew:cybernetic-')) {
        const base = entry.name.replace(/\s*\([^)]*\)$/, '').toLowerCase()
        const official = (await db.content.where('source').equals('official').filter(candidate => candidate.kind === 'item'
          && candidate.systems.includes('sf2e') && !candidate.deleted && candidate.description.length > 0
          && candidate.name.replace(/\s*\([^)]*\)$/, '').toLowerCase() === base).toArray()).sort((a, b) => a.level - b.level)[0]
        if (official) entry = { ...entry, description: official.description,
          data: { ...entry.data, ...(official.data.url ? { url: official.data.url } : {}) } }
      }
      if (!existing) await db.content.add(entry)
      else if ((entry.id.startsWith('supplemental:sf2e:') || ['homebrew:clawed-gauntlet', 'homebrew:seax', DISARMING_RUNE.id, GRAPPLING_RUNE.id, PARRYING_RUNE.id, THROWING_RUNE.id, SHOVING_RUNE.id, POISON_RUNE.id, GREATER_POISON_RUNE.id, KILLERS_BELT_MAJOR.id, MAZMEZZ_DEITY.id,
        'homebrew:living-weapon-joust', 'homebrew:favored-weapon-jousting', 'homebrew:favored-weapon-symbol',
        'homebrew:favored-weapon-symbol-vindicator', 'homebrew:favored-weapon-symbol-avenger',
        'homebrew:favored-weapon-jousting-vindicator', 'homebrew:favored-weapon-jousting-avenger',
        'homebrew:tethered-favored-weapon-vindicator', 'homebrew:tethered-favored-weapon-avenger',
        'homebrew:tethered-favored-weapon', 'homebrew:direwolf-bonded', 'homebrew:rider',
        'homebrew:sarkorian-direwolf', 'homebrew:snow-leopard', 'homebrew:finesse-griffon', 'homebrew:nidalese-pony', 'homebrew:ranger-twinned-defense-stance', 'homebrew:thunder-and-fang',
        'homebrew:avenger-twin-parry', 'homebrew:avenger-twinned-defense-stance', 'homebrew:dervish-dance', 'homebrew:dervish-dance-avenger', 'homebrew:guardbreak',
        'homebrew:snare-hopping', 'homebrew:vicious-snares', 'homebrew:ignition-divine', 'homebrew:tailwind-divine', 'homebrew:poison-dart',
        'homebrew:persistent-magic-hide', 'homebrew:divine-warrior', 'homebrew:primal-warrior', 'homebrew:instinctive-support',
        'homebrew:ears-of-the-forest-druid', 'homebrew:ears-of-the-forest-ranger', 'homebrew:opening-stance-ranger',
        'homebrew:barbarian-spreading-rot', 'homebrew:barbarian-sproutblood',
        'homebrew:barbarian-bloodsense', 'homebrew:versatile-rogue', 'homebrew:versatile-envoy', 'homebrew:versatile-operative', 'homebrew:versatile-researcher',
        'homebrew:poison-weapon-alchemist', 'homebrew:improved-poison-weapon-alchemist', 'homebrew:deadly-poison-weapon-alchemist', 'homebrew:grafted-body', 'homebrew:tattooed-body', 'homebrew:finely-grafted', 'homebrew:finely-inked', 'homebrew:tattooed-harmony', 'homebrew:grafted-harmony', 'homebrew:graft-surgeon', 'homebrew:graft-surge', 'homebrew:grafted-reduce-reuse-recycle', 'homebrew:grafted-dedication', 'homebrew:grafter', 'homebrew:greater-grafter', 'homebrew:major-grafter', 'homebrew:gunslinger-recall-ammunition', 'homebrew:gunslinger-phase-bullet', 'homebrew:gunslinger-catch', 'homebrew:gunslinger-hair-trigger',
        'homebrew:gunslinger-pavise-shot', 'homebrew:gunslinger-defiant-dive', 'homebrew:gunslinger-shootist-s-interception', PLASMA_ARRAY.id, OATHBOW.id, PATHFINDER_TAILBLADE.id, SUPERIOR_DATAJACK.id, GREATER_GENETIC_BACKUP.id].includes(entry.id)
        || rangerIds.has(entry.id) || entry.id.startsWith('homebrew:gunslinger-')
        || entry.id.startsWith('homebrew:bloodragers-insight-') || entry.id.startsWith('homebrew:piloting-interface-') || entry.id.startsWith('homebrew:cybernetic-') || entry.id.startsWith('homebrew:augmented-body-')
        || entry.id.startsWith('homebrew:laser-focus-rifle') || entry.id.startsWith('homebrew:liminal-focus-rifle'))
        && existing.updatedAt === 1 && !existing.deleted) await db.content.put(entry)
    }
    for (const id of ['homebrew:greater-augmented-body', 'homebrew:major-augmented-body']) {
      const stale = await db.content.get(id)
      if (stale && !stale.deleted) await db.content.put({ ...stale, deleted: true, updatedAt: Date.now() })
    }
  })
}

export async function saveEntry(e: ContentEntry) {
  await db.content.put({ ...e, updatedAt: Date.now() })
}

export async function removeEntry(id: string) {
  const e = await db.content.get(id)
  if (e) await db.content.put({ ...e, deleted: true, updatedAt: Date.now() })
}

export async function exportHomebrew(): Promise<string> {
  const all = await db.content.where('source').equals('homebrew').toArray()
  return JSON.stringify(all.filter((e) => !e.deleted && !e.data.retired), null, 2)
}

export async function importHomebrew(json: string) {
  const entries = JSON.parse(json) as ContentEntry[]
  await db.content.bulkPut(
    entries.map((e) => ({ ...e, effects: e.effects ?? [], source: 'homebrew' as const, id: e.id || newId(), updatedAt: Date.now() })),
  )
}
