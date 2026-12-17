import type { ContentEntry, OwnedWeapon } from './types'
import { getSettings } from './settings'

export const UNHOLY_PLATE_HORNS: ContentEntry = {
  id: 'granted-weapon:unholy-plate-horns', systems: ['pf2e'], kind: 'weapon', source: 'official',
  name: 'Unholy Plate Horns', level: 13, traits: ['Deadly d12', 'Unholy'],
  description: 'On a critical hit, the target must succeed at a DC 30 Fortitude save or become drained 1 (drained 2 on a critical failure).',
  data: { weapon_category: 'Martial', weapon_type: 'Melee', damage: '2d8 piercing', hands: 0,
    special_weapon_source: 'Unholy Plate Horns', url: 'https://2e.aonprd.com/Equipment.aspx?ID=3276' },
  effects: [], updatedAt: 0,
}

export const BRIAR_MAX_SHARPNESS = 20
export function briarSharpnessPoints(value: number | undefined) {
  return value !== undefined && Number.isSafeInteger(value) && value >= 0 ? Math.min(value, BRIAR_MAX_SHARPNESS) : 0
}

const basePattern = "Exquisite Sword Cane Sheath|Exquisite Sword Cane|Sawtooth Saber|Dagger|(?:Composite )?(?:Shortbows?|Longbows?)|Dancer['\u2019]s Spear|Dwarven War ?Axe|Elven Curve Blade|Bastard Sword|Dueling Pistol|Fighting Fan|Light Hammer|Gun Sword|Longsword|Shortsword|Greatsword|Greataxe|Morningstar|Longspear|Guisarme|Glaive|Rapier|Scimitar|Spear|Club|Dart|Hatchet|Spiked Gauntlet|Javelin|Harpoon|Earthbreaker|Kukri|Tekko-Kagi|Scythe|Spiked Chain"
const weaponBase = new RegExp(`\\bBase Weapon\\s+(${basePattern})\\b`, 'i')
const enchantment = new RegExp(`\\+([1-4])\\s+([^.!?\\n]{0,100}?)\\b(?:${basePattern})\\b`, 'i')
const BASES: Record<string, string[]> = {
  'Blood-Drinker': ['Sawtooth Saber'],
  'Bloodstride Blade': ['Sawtooth Saber'],
  'Crimson Bluff': ['Sawtooth Saber'],
  Fleshrender: ['Sawtooth Saber'],
  "Horselord's Longbow": ['Composite Longbow'],
  'Splithead Bow': ['Composite Longbow'],
  "Hunter's Anthem": ['Composite Longbow'],
  'Mammoth Bow': ['Composite Longbow'],
  Oathbow: ['Composite Longbow'],
  Shadowpiercer: ['Spear', "Dancer's Spear", 'Broadspear'],
  'Callooh Callay': ['Longsword'],
  'Blade of Fallen Stars': ['Gun Sword (Melee)', 'Gun Sword (Ranged)'],
  'Final Stand': ['Rapier'],
  Briar: ['Bastard Sword', 'Greatsword'],
  'Chain of Command': ['Spiked Chain'],
  'Soul Chain': ['Spiked Chain'],
  'Vine of Roses': ['Spiked Chain'],
  'Axe of the Dwarven Lords': ['Dwarven Waraxe'],
  'Azlanti Diamond': ['Longsword'],
  Blackaxe: ['Greataxe'],
  'Blade of the Black Sovereign': ['Greatsword', 'Bastard Sword'],
  Calamity: ['Greatsword'],
  'Cane of the Maelstrom': ['Club'],
  "Clear Cutter's Axe": ['Hatchet'],
  'Fungicidal Hatchet': ['Hatchet'],
  'Bloody Fang': ['Dagger'],
  'Spiral Athame': ['Dagger'],
  'Bloodletting Kukri': ['Kukri'],
  'Cinderclaw Gauntlet': ['Spiked Gauntlet'],
  "Ugly Cute's Gift": ['Spiked Gauntlet'],
  'Skeletal Claw': ['Tekko-Kagi'],
  "Shadow's Heart": ['Kukri'],
  "Reaper's Lancet": ['Exquisite Sword Cane', 'Exquisite Sword Cane Sheath'],
  'Frost Brand': ['Greatsword'],
  Gearblade: ['Greatsword', 'Bastard Sword', 'Longsword', 'Shortsword'],
  'Scalding Gauntlets': ['Spiked Gauntlet', 'Gauntlet', 'Bladed Gauntlet', 'Tekko-Kagi'],
  "Cayden's Tankard": ['Light Hammer'],
  'Coldstar Pistols': ['Dueling Pistol', 'Clan Pistol'],
  'Pact-Bound Pistol': ['Dueling Pistol'],
  "Tiger's Claw": ['Dueling Pistol'],
  'Debilitating Dart': ['Dart'],
  'Stoneraiser Javelin': ['Javelin'],
  'Faultline Hammer': ['Earthbreaker'],
  "South Wind's Scorch Song": ['Scimitar'],
  'Heat-seeking Harpoon': ['Harpoon'],
  "Freedom's Flame": ['Morningstar'],
  "Ghosthand's Comet": ["Ghosthand's Comet"],
  "Hunter's Dawn": ['Gaff', 'War Gavel', 'Javelin'],
  'Kortos Diamond': ['Longsword'],
  'Lamentation of the Faithless': ['Greatsword'],
  "Meloth's Lifedrinker (Improved)": ['Longsword'],
  Ovinrbaane: ['Greatsword'],
  'Phoenix Fighting Fan': ['Fighting Fan'],
  Ridill: ['Greatsword'],
  'Skyrider Sword': ['Greatsword'],
  'Skyrider Sword (Greater)': ['Greatsword'],
  'Thundering Fury Dadao': ['Greatsword'],
  Serithtial: ['Longsword', 'Bastard Sword', 'Dagger', 'Shortsword', 'Scimitar', 'Falchion', 'Greatsword', 'Rapier'],
  'Soulcutter (Artifact)': ['Elven Curve Blade'],
  "Sorshen's Sinuous Guisarme": ['Guisarme'],
  "Spear of the Destroyer's Flame": ['Longspear'],
  'Whisperer of Souls': ['Glaive'],
  'Bloodgorger Scythe': ['Scythe'],
  'Grisly Scythe': ['Scythe'],
  'Hundred-Moth Caress': ['Scythe'],
  "Reaper's Toll": ['Scythe'],
  'Vampiric Scythe': ['Scythe'],
}
const SCYTHE_SOURCES = ['Bloodgorger Scythe', 'Grisly Scythe', 'Hundred-Moth Caress', "Reaper's Toll", 'Vampiric Scythe']
const DAWN_MELEE_FORMS = ['Gaff', 'War Gavel']

const ACTIONS: Record<string, { name: string; actions: string }[]> = {
  'Bloody Fang': [{ name: 'Sweeping Slash', actions: 'Two Actions' }],
  'Blood-Drinker': [{ name: 'Drink Blood', actions: 'Reaction' }, { name: 'Wall of Sabers', actions: 'Two Actions' }],
  'Bloodstride Blade': [{ name: 'Call of the Bloodthirst', actions: 'Reaction' }],
  'Crimson Bluff': [{ name: 'Shimmer Step', actions: 'Two Actions' }, { name: 'Swap Places', actions: 'Reaction' }],
  'Skeletal Claw': [{ name: 'Bolster Undead', actions: 'Free Action' }],
  'Spiral Athame': [{ name: 'Peaceful Rest', actions: 'Two Actions' }, { name: 'Ward Against Undead', actions: 'Two Actions' }],
  "Shadow's Heart": [{ name: 'Shadow Duplicate', actions: '' }],
  'Starday Night Special': [{ name: 'Lucky Bullet', actions: 'Free Action' }],
  SLARP: [{ name: 'Sample Return', actions: 'Free Action' }],
  'Liminal Laser Rifle': [{ name: 'Liminal Lock', actions: 'Single Action' }],
  'Liminal Plasma Guide': [{ name: 'Liminal Lock', actions: 'Single Action' }],
  'Stun Stick': [{ name: 'Short, Sharp Shock', actions: 'Single Action' }],
  'Raptorial Edge': [{ name: 'Mind Slice', actions: 'Free Action' }],
  Oathbow: [{ name: 'Swear Oath', actions: 'Single Action' }],
  'Wintershot (Artifact)': [{ name: 'Auroral Shine', actions: 'Single Action' }, { name: 'Signal Flare', actions: 'Single Action' },
    { name: 'Rimecrust', actions: 'Two Actions' }],
  Shadowpiercer: [{ name: 'Absorb Shadows', actions: 'Two Actions' }, { name: 'Rebuff Gloom', actions: 'Reaction' }],
  'Callooh Callay': [{ name: 'One, Two!', actions: 'Two Actions' }, { name: 'Rest Thee by the Tumtum', actions: 'Single Action' }],
  'Blade of Fallen Stars': [{ name: 'Deploy bipod', actions: 'Single Action' }, { name: 'Starlight shot', actions: 'Two Actions' }],
  Briar: [{ name: 'Oaken Resilience', actions: 'Single Action' }, { name: 'Wither plant', actions: 'Reaction' },
    { name: 'Save partner', actions: 'Reaction' }, { name: 'Strike Nyrissa', actions: 'Reaction' }],
  'Coldstar Pistols': [{ name: 'Switch Form and Feint', actions: 'Single Action' }, { name: 'Twin Shots', actions: 'Single Action' }],
  'Blade of the Black Sovereign': [{ name: 'Electric Arc', actions: 'Two Actions' }],
  'Stoneraiser Javelin': [{ name: 'Raise Stalagmites', actions: 'Single Action' }],
  'Faultline Hammer': [{ name: 'Create Faultline', actions: 'Free Action' }],
  "South Wind's Scorch Song": [{ name: 'Warming Zephyr', actions: 'Free Action' }],
  Gearblade: [{ name: 'Grinding Disarm', actions: 'Reaction' }],
  'Bloodgorger Scythe': [{ name: 'Root in Blood', actions: 'Single Action' }, { name: 'Sapling Slash', actions: 'Single Action' }],
  'Grisly Scythe': [{ name: 'Agonizing Reaping', actions: 'Reaction' }],
  'Hundred-Moth Caress': [{ name: 'Pallid Reaping', actions: 'Single Action' }],
  "Reaper's Toll": [{ name: "Reaper's Claim", actions: 'Reaction' }],
  'Vampiric Scythe': [{ name: 'Drink Blood', actions: 'Reaction' }, { name: 'Drain Life Essence', actions: 'Reaction' }],
  'Skyrider Sword': [{ name: 'Flight', actions: 'Single Action' }, { name: 'Flying Strike', actions: 'Two Actions' }],
  'Skyrider Sword (Greater)': [{ name: 'Flight', actions: 'Single Action' }, { name: 'Flying Strike', actions: 'Two Actions' }],
}

const MATERIALS: Record<string, string> = {
  Fleshrender: 'Dawnsilver',
  'Scalding Gauntlets': 'Orichalcum', 'Coldstar Pistols': 'Orichalcum',
  Briar: 'Cold Iron', Blackaxe: 'Adamantine', Ridill: 'Adamantine', Serithtial: 'Orichalcum',
  'Axe of the Dwarven Lords': 'Orichalcum', 'Wintershot (Artifact)': 'Orichalcum', "Clear Cutter's Axe": 'Orichalcum',
  'Blade of Fallen Stars': 'Cold Siccatite (High-Grade)',
  'Debilitating Dart': 'Orichalcum', Shadowpiercer: 'Orichalcum',
  'Phoenix Fighting Fan': 'Silver', "Sorshen's Sinuous Guisarme": 'Dawnsilver (High-Grade)',
  'Spiral Athame': 'Silver (High-Grade)',
}

const ELEMENTAL_GAUNTLETS: Record<string, { rune: string; damage: string }> = {
  Corroding: { rune: 'Corrosive', damage: 'acid' }, Freezing: { rune: 'Frost', damage: 'cold' }, Shocking: { rune: 'Shock', damage: 'electricity' },
}
const SCALDING_RUNES: Record<string, string> = { 'Scalding Gauntlet': 'Flaming',
  ...Object.fromEntries(Object.entries(ELEMENTAL_GAUNTLETS).map(([element, { rune }]) => [`${element} Gauntlet`, rune])) }
export const ELEMENTAL_GAUNTLET_SOURCES = Object.keys(SCALDING_RUNES)
const runeBase = (rune: string) => rune.replace(/ \((?:Lesser|Greater|Major|True)\)$/, '')

function artifactRunes(entry: ContentEntry, runes: string) {
  if (entry.name === 'Serithtial') return 'Holy;Astral (Greater);Grievous;Serrating'
  return [...new Set([...runes.split(';').filter(Boolean),
    ...(entry.name === 'Coldstar Pistols' || entry.data.named_weapon_source === 'Coldstar Pistols' ? ['Impossible'] : []),
    ...(entry.name === 'Wintershot (Artifact)' ? ['Impossible'] : []),
    ...(entry.name !== 'Spiral Athame' && entry.data.named_weapon_source !== 'Spiral Athame'
      && entry.traits.some(trait => trait.toLowerCase() === 'artifact') ? ['Grievous'] : [])])].join(';')
}

export function namedWeaponBases(entry?: ContentEntry) {
  const source = String(entry?.data.named_weapon_source)
  const bases = (BASES[source] ?? []).filter(base => source !== 'Shadowpiercer' || base === 'Spear')
  return bases.length > 1 && !bases.some(base => /\((?:Melee|Ranged)\)$/.test(base)) ? bases : []
}

function sections(item: ContentEntry, family: ContentEntry[]) {
  const marker = (name: string) => `\n\n${name}\n\n`
  const boundaries = family.map(peer => item.description.indexOf(marker(peer.name))).filter(index => index >= 0)
  const common = item.description.slice(0, boundaries.length ? Math.min(...boundaries) : undefined)
  const start = item.description.lastIndexOf(marker(item.name))
  const following = start < 0 ? [] : boundaries.filter(index => index > start)
  const section = start < 0 ? '' : item.description.slice(start, following.length ? Math.min(...following) : undefined)
  return { common, section }
}

export function namedWeaponBaseName(entry: ContentEntry) {
  return String(entry.data.named_weapon_base ?? entry.name).replace(/ \((?:Melee|Ranged)\)$/, '')
}

function enhancements(item: ContentEntry, family: ContentEntry[], runes: { name: string }[]) {
  const { common, section } = sections(item, family)
  const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[_*]/g, '')
  const match = enchantment.exec(plain(section)) ?? enchantment.exec(plain(common))
  let properties = ` ${match?.[2].toLowerCase() ?? ''} `
  properties = properties.replace(/\bspeed\b/g, 'quickstrike').replace(/\bspell-storing\b/g, 'spell reservoir')
  if (item.name === "Hunter's Dawn") properties = properties.replace(/\bquickstrike\b/g, 'astral')
  const fixed: string[] = []
  for (const legacy of ['Anarchic', 'Axiomatic']) {
    if (properties.includes(` ${legacy.toLowerCase()} `)) {
      fixed.push(legacy)
      properties = properties.replace(` ${legacy.toLowerCase()} `, ' ')
    }
  }
  if (/\b(?:beast-bane|dragon bane)\b/.test(properties)) {
    fixed.push('Bane')
    properties = properties.replace(/\b(?:beast-bane|dragon bane)\b/g, ' ')
  }
  for (const rune of [...runes, ...(['Debilitating Dart', 'Stoneraiser Javelin'].includes(item.name) ? [{ name: 'Returning' }] : [])].sort((a, b) => b.name.length - a.name.length)) {
    const phrase = rune.name.replace(/^(.+) \((Lesser|Greater|Major|True)\)$/, '$2 $1').toLowerCase()
    if (!properties.includes(` ${phrase} `)) continue
    fixed.push(rune.name)
    properties = properties.replace(` ${phrase} `, ' ')
  }
  if (item.name === "Hunter's Dawn" && !fixed.some(rune => rune.toLowerCase() === 'astral')) fixed.push('Astral')
  return {
    named_weapon_potency: match ? Number(match[1]) : 0,
    named_weapon_striking: /\bmythic striking\b/i.test(match?.[2] ?? '') ? 4 : /\bmajor striking\b/i.test(match?.[2] ?? '') ? 3
      : /\bgreater striking\b/i.test(match?.[2] ?? '') ? 2 : /\bstriking\b/i.test(match?.[2] ?? '') ? 1 : 0,
    named_weapon_runes: fixed.join(';'),
    named_weapon_rules_missing: !match || !!properties.replace(/\b(?:(?:greater|major|mythic)\s+)?striking\b|\bmagic(?:al)?\b|\b(?:cold iron|silver|adamantine|obsidian|high-grade dawnsilver|beast-bane|dragon bane)\b/g, '').trim(),
  }
}

export function makeNamedWeaponEntries(entries: ContentEntry[], runes: { name: string }[]) {
  const items = entries.filter(entry => entry.kind === 'item' && !entry.deleted
    && entry.name !== 'Wintershot' && !/^Scalding Gauntlets \(/.test(entry.name) && entry.name !== "Meloth's Lifedrinker"
    && !(entry.id === 'aon:pf2e:equipment-1432'
      && entries.some(peer => peer.id === 'aon:pf2e:equipment-1432-1349' && !peer.deleted))
    && (entry.data.item_subcategory === 'Specific Magic Weapons' || entry.name === 'Wintershot (Artifact)' || !!BASES[entry.name]))
  const generated = items.flatMap(item => {
    const sourceName = item.name === "Meloth's Lifedrinker (Improved)" ? "Meloth's Lifedrinker"
      : item.name === "Clear Cutter's Axe" ? "Clear Cutter's Hatchet" : item.name === 'Scalding Gauntlets' ? 'Scalding Gauntlet' : item.name
    const originalBase = (item.name === 'Serithtial' ? 'Longsword' : undefined)
      ?? weaponBase.exec(item.description)?.[1]?.replace(/Dwarven War Axe/i, 'Dwarven Waraxe')
      ?? (item.name === 'Wintershot (Artifact)' && /\bcomposite shortbow\b/i.test(item.description) ? 'Composite Shortbow' : undefined)
      ?? (BASES[item.name]?.length === 1 ? BASES[item.name][0] : undefined)
      ?? (item.name === "Ghosthand's Comet" ? item.name : undefined)
    if (!originalBase || !BASES[item.name] && !/\b(?:shortbow|longbow)$/i.test(originalBase)) return []
    const composite = /^composite /i.test(originalBase)
    const family = items.filter(peer => peer.data.url && peer.data.url === item.data.url)
    const fixed = enhancements(item, family, runes)
    const sawtoothRunes: Record<string, [number, string]> = {
      'Blood-Drinker': [3, 'Keen'], 'Bloodstride Blade': [2, 'Cunning;Wounding'],
      'Crimson Bluff': [2, 'Grievous'], Fleshrender: [3, 'Animated'],
    }
    if (sawtoothRunes[item.name]) Object.assign(fixed, {
      named_weapon_potency: sawtoothRunes[item.name][0], named_weapon_striking: 2,
      named_weapon_runes: sawtoothRunes[item.name][1], named_weapon_rules_missing: false,
    })
    if (item.name === 'Gearblade') Object.assign(fixed, {
      named_weapon_potency: 2, named_weapon_striking: 2, named_weapon_runes: '', named_weapon_rules_missing: false,
    })
    if (item.name === "Ghosthand's Comet") Object.assign(fixed, {
      named_weapon_potency: 4, named_weapon_striking: 3, named_weapon_runes: 'Bane;Impactful (Greater)', named_weapon_rules_missing: false,
    })
    if (item.name === 'Spiral Athame') Object.assign(fixed, {
      named_weapon_potency: 4, named_weapon_striking: 3, named_weapon_runes: 'Vitalizing;Ghost Touch', named_weapon_rules_missing: false,
    })
    const choices = BASES[item.name] ?? (/^(?:Composite )?(?:Shortbow|Longbow)$/i.test(originalBase)
      ? ['Composite Longbow'] : ['Shortbow', 'Longbow'].map(type => `${composite ? 'Composite ' : ''}${type}`))
    const { common: rawCommon, section: rawSection } = sections(item, family)
    let alias = false
    return choices.flatMap(baseName => {
      const base = item.name === "Ghosthand's Comet" ? item : entries.find(entry => entry.kind === 'weapon' && !entry.deleted
        && entry.name === baseName && entry.systems.some(system => item.systems.includes(system)))
        ?? entries.find(entry => entry.kind === 'weapon' && !entry.deleted
        && entry.name.toLowerCase() === baseName.toLowerCase()
        && entry.systems.some(system => item.systems.includes(system)))
      if (!base) return []
      const replaceDawnRunes = (text: string) => {
        if (item.name === 'Skeletal Claw') return text.replace(/\bnegative\b/gi, 'void')
        if (item.name === 'Spiral Athame') return text.replace(/\bpositive\b/gi, 'vitality')
          .replace(/\bnegative\b/gi, 'void').replace(/\bgentle repose\b/gi, 'Peaceful Rest')
        if (item.name === 'Shadowpiercer') return text
          .replace(/\[ghost touch\]\([^)]+\)/gi, '[Astral](/Equipment.aspx?ID=2832)')
          .replace(/\bghost touch\b/gi, 'Astral')
        if (item.name !== "Hunter's Dawn") return text
        const astral = text.replace(/\[speed\]\(\/Equipment\.aspx\?ID=\d+\)/i, '[Astral](/Equipment.aspx?ID=2832)')
        return astral.replace(/\[ghost touch\]\([^)]+\)/i, 'Returning')
      }
      const common = item.name === 'Skyrider Sword (Greater)'
        ? replaceDawnRunes(rawCommon).replace(/Frequency once per day/i, 'Frequency unlimited')
          .replace(/for up to 10 minutes/i, 'until dismissed')
        : replaceDawnRunes(rawCommon)
      const section = replaceDawnRunes(rawSection)
      const native = base.name.replace(/ \((?:Melee|Ranged)\)$/, '').toLowerCase() === originalBase.toLowerCase()
      const custom = !native && !['Serithtial', "Hunter's Dawn", 'Gearblade'].includes(item.name)
      const label = /\((Melee|Ranged)\)$/.exec(base.name)?.[1] ?? base.name.replace(/^Composite /i, '')
      const traits = [...new Map([...base.traits.filter(trait => !/^(?:common|uncommon|rare|unique)$/i.test(trait)),
        ...(item.name === 'Scalding Gauntlets' ? ['Free-Hand'] : []),
        ...item.traits].map(trait => [trait.toLowerCase(), trait])).values()]
      if (item.name === 'Gearblade') {
        traits.splice(0, traits.length, ...traits.filter(trait => !/^versatile\b/i.test(trait)), 'Disarm', 'Versatile B')
      }
      const fixedRunes = fixed.named_weapon_runes.split(';').filter(Boolean)
      const formRunes = item.name === "Hunter's Dawn"
        ? [...new Set([...fixedRunes.filter(rune => runeBase(rune) !== 'Ghost Touch'), 'Returning'])].join(';')
        : fixed.named_weapon_runes
      const data: ContentEntry['data'] = { ...base.data, url: item.data.url ?? '', sourceBook: item.data.sourceBook ?? '',
        price: item.data.price ?? '', rarity: item.data.rarity ?? 'common', item_category: 'Weapons',
        artifact_activation_actions: item.data.artifact_activation_actions ?? item.data.item_activation_actions ?? '',
        item_subcategory: 'Specific Magic Weapons', named_weapon: true, named_weapon_source: sourceName, named_weapon_base: base.name,
        named_weapon_material: MATERIALS[item.name] ?? '',
        named_weapon_resolver_only: item.name === 'Serithtial' && !native
          || item.name === 'Shadowpiercer' && base.name !== 'Spear', ...fixed,
        named_weapon_runes: artifactRunes(item, formRunes) }
      if (item.data.bulk !== undefined && !(item.name === 'Briar' && !native)) data.bulk = item.data.bulk
      if (item.name === 'Mammoth Bow') {
        data.range = 180
        traits.splice(0, traits.length, ...traits.filter(trait => !/^volley\b/i.test(trait)), 'Volley 50 ft.')
      }
      if (['Axe of the Dwarven Lords', "Spear of the Destroyer's Flame"].includes(item.name)) {
        data.thrown_range = 30
        data.hands = 2
        traits.push('Thrown 30 ft.')
      }
      if (item.name === "Freedom's Flame") traits.push('Razing')
      if (item.name === 'Cinderclaw Gauntlet') traits.push('Versatile S')
      if (item.name === "Sorshen's Sinuous Guisarme") {
        traits.push('Twin')
      }
      if (item.name === 'Coldstar Pistols') {
        traits.push('Agile')
        data.hands = 2
        data.named_weapon_no_ammunition = true
      }
      if (item.name === "Tiger's Claw") data.damage = String(base.data.damage).replace(/\b(?:piercing|p)\b/i, 'S')
      if (item.name === "Hunter's Dawn" && !DAWN_MELEE_FORMS.includes(base.name)) {
        const range = Number(base.data.thrown_range ?? base.data.range)
        if (range > 0) {
          if (Number(base.data.range) > 0) data.range = range * 2
          data.thrown_range = range * 2
          for (let i = 0; i < traits.length; i++) if (/^Thrown\b/i.test(traits[i])) traits[i] = `Thrown ${range * 2} ft.`
        }
      }
      if (item.name === "Ghosthand's Comet") {
        Object.assign(data, { damage: '1d8 force', weapon_type: 'Ranged', weapon_category: 'Advanced', weapon_group: 'Firearm',
          range: 300, hands: 2, named_weapon_damage_dice: 5, named_weapon_no_ammunition: true })
        traits.splice(0, traits.length, ...item.traits, 'Backstabber', 'Concussive', 'Kickback', 'Fatal d12')
      }
      const entry: ContentEntry = { ...item, id: choices.length === 1 ? item.id : `${item.id}:${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, kind: 'weapon',
        source: custom ? 'homebrew' : item.source, name: choices.length === 1 ? sourceName : `${sourceName} (${label})`, traits, data,
        description: `${custom ? 'Custom weapon version' : 'Base weapon'}: ${base.name}. Named-item abilities are unchanged.\n\n${common}${section}` }
      if (!native || alias || choices.length === 1) return [entry]
      alias = true
      return [{ ...entry, id: item.id, name: item.name, data: { ...data, named_weapon_resolver_only: true } }, entry]
    })
  })
  const result = generated.map(entry => entry.data.named_weapon_source === "Hunter's Dawn" && entry.data.named_weapon_base === 'Javelin'
    ? { ...entry, data: { ...entry.data, named_weapon_resolver_only: true } } : entry)
  const elemental = result.filter(entry => entry.data.named_weapon_source === 'Scalding Gauntlet' && !entry.data.named_weapon_resolver_only)
  const aldoriBase = entries.find(entry => entry.kind === 'weapon' && !entry.deleted
    && entry.systems.includes('pf2e') && entry.name === 'Aldori Dueling Sword')
  const aldoriVariants: ContentEntry[] = aldoriBase ? [
    ['Arcane Enforcer Aldori Dueling Sword', 'Grievous;Impactful;Keen;Spell Reservoir'],
    ['Bloodhound Aldori Dueling Sword', 'Bloodthirsty;Grievous;Keen;Wounding'],
  ].map(([name, propertyRunes]) => ({
    ...aldoriBase, id: `homebrew:${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    name, source: 'homebrew', data: { ...aldoriBase.data, named_weapon: true, named_weapon_source: name,
      named_weapon_base: aldoriBase.name, named_weapon_material: 'Orichalcum', named_weapon_potency: 0,
      named_weapon_striking: 0, named_weapon_runes: propertyRunes, named_weapon_rules_missing: false },
  })) : []
  return [...result, ...aldoriVariants, ...Object.entries(ELEMENTAL_GAUNTLETS).flatMap(([element, { rune, damage }]) => elemental.map((entry): ContentEntry => {
    const label = `${element} Gauntlet`
    const rename = (text: string) => text.replace(/Scalding Gauntlets?/g, label).replace(/persistent fire/g, `persistent ${damage}`)
      .replace(/\bflaming\b/gi, rune.toLowerCase()).replace(/\bfire\b/g, damage).replace(/\bFire\b/g, damage[0].toUpperCase() + damage.slice(1))
      .replace(/\bflames?\b/g, damage).replace(/\bscalding\b/g, element.toLowerCase())
    return { ...entry, id: `${entry.id}:${element.toLowerCase()}`, name: rename(entry.name), description: rename(entry.description),
      traits: entry.traits.map(trait => trait.toLowerCase() === 'fire' ? damage[0].toUpperCase() + damage.slice(1) : trait),
      data: { ...entry.data, named_weapon_source: label,
        named_weapon_runes: String(entry.data.named_weapon_runes ?? '').split(';').filter(r => r && runeBase(r) !== 'Flaming').join(';') } }
  }))]
}

export function kukriEnhancementRunes(level: number) {
  return [...(level >= 7 ? ['Wounding'] : []), ...(level >= 10 ? ['Serrating'] : []),
    ...(level >= 13 ? ['Keen'] : []), ...(level >= 16 ? ['Bloodthirsty'] : [])]
}

const COMPOSITE_LONGBOW_SCALING = ['Mammoth Bow', 'Splithead Bow', "Hunter's Anthem"]

export function withNamedWeaponState(entry: ContentEntry | undefined, weapon: OwnedWeapon, level?: number, huntPrey = false) {
  const state = withScaledNamedWeaponState(entry, weapon, level)
  if (!state?.data.named_weapon || state.data.named_weapon_source !== "Hunter's Anthem") return state
  const material = `Peachwood (${(level ?? state.level) >= 18 ? 'High' : 'Standard'}-Grade)`
  if (!huntPrey) return { ...state, data: { ...state.data, named_weapon_material: material } }
  const runes = String(state.data.named_weapon_runes ?? '').split(';').filter(Boolean)
  return { ...state, data: { ...state.data, named_weapon_material: material, named_weapon_runes: [...runes,
    (level ?? state.level) >= 15 ? 'Thundering (Greater)' : 'Thundering'].join(';') } }
}

function withScaledNamedWeaponState(entry: ContentEntry | undefined, weapon: OwnedWeapon, level?: number) {
  if (!entry?.data.named_weapon) return entry
  const source = entry.data.named_weapon_source
  if (source === 'Spiral Athame' && getSettings().spiralAthameRunes) {
    const at = level ?? entry.level
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    return { ...entry, data: { ...entry.data, named_weapon_runes: [...new Set([
      ...runes.filter(rune => !/^(?:Ghost Touch|(?:Greater )?(?:Astral|Vitalizing)(?: \(Greater\))?)$/i.test(rune)),
      at >= 14 ? 'Vitalizing (Greater)' : 'Vitalizing',
      at >= 15 ? 'Astral (Greater)' : at >= 8 ? 'Astral' : 'Ghost Touch', 'Returning',
    ])].join(';') } }
  }
  if (source === 'Skeletal Claw' && getSettings().skeletalClawEnhancements) {
    const at = level ?? entry.level
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    return { ...entry, data: { ...entry.data, named_weapon_material: 'Orichalcum',
      named_weapon_runes: [...new Set([...runes, ...(at >= 7 ? ['Wounding'] : []),
        ...(at >= 16 ? ['Bloodthirsty'] : [])])].join(';'),
    } }
  }
  if (source === "Ugly Cute's Gift" && weapon.uglyCuteFavorActive) return { ...entry, data: { ...entry.data,
    named_weapon_ugly_cute_active: true,
  } }
  if (source === 'Cinderclaw Gauntlet' && getSettings().cinderclawEnhancements) {
    const at = level ?? entry.level
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    return { ...entry, data: { ...entry.data,
      ...(at >= 18 ? { named_weapon_material: 'Orichalcum' } : {}),
      named_weapon_runes: [...new Set([...runes, ...(at >= 7 ? ['Wounding'] : []),
        ...(at >= 8 ? [at >= 15 ? 'Flaming (Greater)' : 'Flaming'] : []),
        ...(at >= 9 ? [at >= 16 ? 'Ashen (Greater)' : 'Ashen'] : [])])].join(';'),
    } }
  }
  if ((source === 'Bloodletting Kukri' || source === "Shadow's Heart") && getSettings().kukriEnhancements) {
    const at = level ?? entry.level
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    return { ...entry, data: { ...entry.data,
      ...(at >= 18 ? { named_weapon_material: 'Orichalcum' } : {}),
      named_weapon_runes: [...new Set([...runes, ...kukriEnhancementRunes(at)])].join(';') } }
  }
  if (source === 'Faultline Hammer' && getSettings().faultlineHammerEnhancements) {
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    return { ...entry, data: { ...entry.data, named_weapon_material: 'Orichalcum',
      named_weapon_runes: [...new Set([...runes.filter(rune => !['Crushing', 'Grievous', 'Impactful', 'Shockwave']
        .includes(runeBase(rune))), 'Crushing (Greater)', 'Grievous', 'Impactful', 'Shockwave'])].join(';') } }
  }
  if (typeof source === 'string' && COMPOSITE_LONGBOW_SCALING.includes(source) && getSettings().mammothBowRunes) {
    const at = level ?? entry.level
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    const scaled = [...(at >= 9 ? ['Grievous'] : []), ...(at >= 10 ? [at >= 17 ? 'Impactful (Greater)' : 'Impactful'] : []),
      ...(at >= 20 ? ['Impossible'] : [])]
    return { ...entry, data: { ...entry.data, named_weapon_runes: [...new Set([
      ...runes.filter(rune => runeBase(rune) !== 'Impactful' || !scaled.some(added => runeBase(added) === 'Impactful')),
      ...scaled])].join(';') } }
  }
  if (source === "South Wind's Scorch Song" && getSettings().scimitarScaling) {
    const greater = (level ?? entry.level) >= 15
      || weapon.runes.some(rune => /^(?:Greater Flaming|Flaming \(Greater\))$/i.test(rune))
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    return { ...entry, data: { ...entry.data, named_weapon_runes: [...runes.filter(rune => runeBase(rune) !== 'Flaming'),
      greater ? 'Flaming (Greater)' : 'Flaming'].join(';') } }
  }
  if (typeof source === 'string' && SCALDING_RUNES[source]) {
    const at = level ?? entry.level
    const element = SCALDING_RUNES[source]
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    const ashen = source === 'Scalding Gauntlet' && at >= 9
      ? at >= 16 || weapon.runes.some(rune => /^(?:Greater Ashen|Ashen \(Greater\))$/i.test(rune)) ? 'Ashen (Greater)' : 'Ashen'
      : undefined
    return { ...entry, data: { ...entry.data,
      named_weapon_potency: at >= 18 ? 3 : 2, named_weapon_striking: at >= 13 ? 2 : 1,
      named_weapon_runes: [...new Set([...runes.filter(rune => !['Flaming', element, 'Grappling', 'Grievous'].includes(runeBase(rune))
        && !(ashen && /^(?:Greater Ashen|Ashen(?: \(Greater\))?)$/i.test(rune))),
        at >= 18 ? `${element} (Greater)` : element, ...(ashen ? [ashen] : [])])].join(';') } }
  }
  if (source === 'Shadowpiercer') {
    const at = level ?? entry.level
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    const greaterAstral = at >= 15 || weapon.runes.some(rune => /^(?:Greater Astral|Astral \(Greater\))$/i.test(rune))
    return { ...entry, data: { ...entry.data, named_weapon_runes: [...new Set([
      ...runes.filter(rune => !/^(?:Ghost Touch|Greater Astral|Astral(?: \(Greater\))?)$/i.test(rune)
        && (entry.data.named_weapon_base !== 'Spear' || runeBase(rune) !== 'Throwing')),
      greaterAstral ? 'Astral (Greater)' : 'Astral', 'Parrying',
      ...(entry.data.named_weapon_base === 'Spear' ? [] : ['Throwing']), 'Returning',
    ])].join(';') } }
  }
  if (source === 'Blade of the Black Sovereign') {
    const at = level ?? entry.level
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    return { ...entry, data: { ...entry.data, named_weapon_material: `Adamantine (${at >= 17 ? 'High' : 'Standard'}-Grade)`,
      named_weapon_runes: [...new Set([...runes.filter(rune => !['Shock', 'Grievous'].includes(runeBase(rune))),
        at >= 15 ? 'Shock (Greater)' : 'Shock', 'Grievous', 'Serrating'])].join(';') } }
  }
  if (source === "Reaper's Lancet") {
    const at = level ?? entry.level
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    const sheath = entry.data.named_weapon_base === 'Exquisite Sword Cane Sheath'
    const granted = sheath ? [at >= 9 ? 'Crushing (Greater)' : 'Crushing', 'Shockwave', 'Impactful', 'Grievous']
      : ['Wounding', at >= 15 ? 'Poison (Greater)' : 'Poison', 'Keen', 'Grievous']
    return { ...entry, data: { ...entry.data, named_weapon_material: 'Orichalcum',
      named_weapon_runes: [...new Set([...runes.filter(rune => !granted.some(grant => runeBase(grant) === runeBase(rune))), ...granted])].join(';') } }
  }
  if (source === 'Bloody Fang') {
    const at = level ?? entry.level
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    return { ...entry, data: { ...entry.data,
      ...(at >= 17 ? { named_weapon_material: 'Orichalcum' } : {}),
      named_weapon_runes: [...new Set([...runes.filter(rune => !['Bloodthirsty', 'Corrosive', 'Poison', 'Keen', 'Grievous'].includes(runeBase(rune))),
        'Returning', 'Grievous', 'Bloodthirsty'])].join(';') } }
  }
  if (SCYTHE_SOURCES.includes(String(source))) {
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    if (source === "Reaper's Toll") {
      const greater = (level ?? entry.level) >= 15
        || weapon.runes.some(rune => /^Decaying \(Greater\)$/i.test(rune))
      return { ...entry, data: { ...entry.data, named_weapon_material: 'Orichalcum',
        named_weapon_runes: [...new Set([...runes.filter(rune => !['Keen', 'Decaying'].includes(runeBase(rune))),
          'Wounding', 'Grievous', greater ? 'Decaying (Greater)' : 'Decaying', 'Bloodthirsty'])].join(';') } }
    }
    return { ...entry, data: { ...entry.data, named_weapon_material: 'Orichalcum',
      named_weapon_runes: [...new Set([...runes, 'Wounding', 'Keen', 'Grievous', 'Decaying', 'Bloodthirsty'])].join(';') } }
  }
  if (source === 'Fungicidal Hatchet') {
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    return { ...entry, data: { ...entry.data, named_weapon_runes: [...new Set([...runes, 'Returning', 'Grievous'])].join(';'),
      named_weapon_material: `Peachwood (${(level ?? entry.level) >= 18 ? 'High' : 'Standard'}-Grade)` } }
  }
  if (source === 'Stoneraiser Javelin') {
    const at = level ?? entry.level
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    const impactful = at >= 10 ? at >= 17 || weapon.runes.some(rune => /^(?:Greater Impactful|Impactful \(Greater\))$/i.test(rune))
      ? 'Impactful (Greater)' : 'Impactful' : undefined
    return { ...entry, data: { ...entry.data,
      ...(getSettings().stoneraiserOrichalcum ? { named_weapon_material: 'Orichalcum' } : {}),
      named_weapon_runes: [...new Set([
      ...runes.filter(rune => !(impactful && runeBase(rune) === 'Impactful')), 'Grievous', 'Impossible',
      ...(impactful ? [impactful] : []),
    ])].join(';') } }
  }
  if (source === "Hunter's Dawn") {
    const at = level ?? entry.level
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    return { ...entry, data: { ...entry.data,
      named_weapon_material: `Peachwood (${at >= 18 ? 'High' : 'Standard'}-Grade)`,
      named_weapon_runes: [...new Set(runes.map(rune => runeBase(rune) === 'Astral'
        ? at >= 15 ? 'Astral (Greater)' : 'Astral' : rune))].join(';') } }
  }
  if (source === 'Debilitating Dart' && (level ?? entry.level) >= 10) {
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    return { ...entry, data: { ...entry.data, named_weapon_runes: [...new Set([
      ...runes.filter(rune => !/^Cunning$/i.test(rune)),
      ...((level ?? entry.level) >= 20 ? ['Impossible'] : []),
    ])].join(';') } }
  }
  if (source === "Clear Cutter's Hatchet") {
    const at = level ?? entry.level
    const runes = String(entry.data.named_weapon_runes ?? '').split(';').filter(Boolean)
    return { ...entry, data: { ...entry.data, named_weapon_runes: [...new Set([...runes.filter(rune => runeBase(rune) !== 'Grievous'), 'Returning', at >= 16 ? 'Ashen (Greater)' : 'Ashen',
      ...(at >= 8 ? [at >= 15 ? 'Flaming (Greater)' : 'Flaming'] : []),
      ...(at >= 20 ? ['Impossible'] : [])])].join(';') } }
  }
  if (source === 'Coldstar Pistols') {
    const merged = weapon.coldstarForm === 'Merged'
    const baseRange = Number(entry.data.range) || 60
    return { ...entry, data: { ...entry.data, hands: !weapon.coldstarForm || weapon.coldstarForm === 'Paired' ? 2 : 1,
      range: merged ? baseRange * 2 : baseRange, named_weapon_potency: merged ? 4 : 3, named_weapon_striking: merged ? 3 : 2,
      named_weapon_runes: artifactRunes(entry, merged ? 'Flaming (Greater);Frost (Greater)'
        : weapon.coldstarForm === 'Frost' ? 'Frost (Greater)' : 'Flaming (Greater)'), named_weapon_rules_missing: false } }
  }
  if (source === 'Azlanti Diamond') {
    const bond = [0, 1, 2].includes(weapon.azlantiBond ?? 0) ? weapon.azlantiBond ?? 0 : 0
    return { ...entry, level: Math.max(entry.level, level ?? entry.level),
      data: { ...entry.data, named_weapon_potency: bond + 1, named_weapon_striking: bond + 1 } }
  }
  if (source !== 'Briar') return entry
  const points = getSettings().briarMaxSharpness ? BRIAR_MAX_SHARPNESS : briarSharpnessPoints(weapon.briarSharpness)
  const tiers = [...entry.description.matchAll(/(?:^|\n\n)(1|4|8|14|20) Sharpness Points?\b/g)]
  const tier = tiers.filter(match => Number(match[1]) <= points).at(-1)
  const next = tier && tiers[tiers.indexOf(tier) + 1]
  const destruction = entry.description.search(/(?:^|\n\n)Destruction\b/)
  const end = destruction < 0 ? entry.description.length : destruction
  const intro = entry.description.slice(0, tiers[0]?.index ?? end)
  const active = tier ? entry.description.slice(tier.index, next?.index ?? end) : ''
  const baseOakenRank = points >= 20 ? 8 : points >= 14 ? 6 : points >= 8 ? 4 : points >= 4 ? 2 : 0
  const oakenRank = baseOakenRank && level !== undefined && getSettings().innateAutoHeighten
    ? Math.max(baseOakenRank, Math.ceil(level / 2)) : baseOakenRank
  const oakenResistance = 2 * Math.floor(oakenRank / 2)
  const remastered = (getSettings().briarKeen ? active.replace(/\bshifting\b/gi, 'keen') : active)
    .replace(/\bcasts (?:an? )?(?:[2468](?:nd|th)-level )?barkskin on its partner\.?/gi,
    `casts rank ${oakenRank} Oaken Resilience on its partner. For 10 minutes, the partner gains resistance ${oakenResistance} to bludgeoning and piercing damage and weakness ${oakenResistance * 3 / 2} to fire. After taking fire damage, the partner can Dismiss the spell as a free action triggered by that damage; this does not reduce the triggering damage.`)
    .replace(/\bbarkskin\b/gi, 'Oaken Resilience')
  return { ...entry, description: [intro, remastered, destruction < 0 ? '' : entry.description.slice(destruction)].join('\n\n'),
    traits: [...entry.traits.filter(trait => trait !== 'Intelligent'), ...(points >= 4 ? ['Intelligent'] : [])],
    data: { ...entry.data, named_weapon_potency: points >= 8 ? 4 : 3, named_weapon_striking: points >= 4 ? 3 : 2,
      named_weapon_runes: artifactRunes(entry, [points >= 1 ? getSettings().briarKeen ? 'Keen' : 'Shifting' : '',
        points >= 20 ? 'Vorpal' : '', 'Serrating'].filter(Boolean).join(';')),
      named_weapon_oaken_rank: oakenRank,
      artifact_activation_actions: ['Single Action', 'Reaction', 'Reaction', 'Reaction'].slice(0,
        points >= 20 ? 4 : points >= 14 ? 3 : points >= 8 ? 2 : points >= 4 ? 1 : 0).join(';'),
      named_weapon_rules_missing: tiers.length !== 5 } }
}

export function namedWeaponEnhancements(entry?: ContentEntry) {
  if (!entry?.data.named_weapon) return undefined
  return {
    potency: Number(entry.data.named_weapon_potency),
    striking: Number(entry.data.named_weapon_striking),
    runes: String(entry.data.named_weapon_runes).split(';').filter(Boolean),
    material: String(entry.data.named_weapon_material ?? '') || undefined,
  }
}

export function namedWeaponDamage(entry?: ContentEntry) {
  const source = entry?.data.named_weapon_source
  if (source === 'Skeletal Claw') return [{
    source, value: '1d4 persistent void',
    note: 'Against living creatures only. Critical hit: 1d10 persistent void instead. Suppressed while the summoned undead retains temporary HP from this weapon; those HP last 1 minute.',
  }]
  if (source === "Ugly Cute's Gift" && entry?.data.named_weapon_ugly_cute_active) return [{
    source: "Ugly Cute's Favor", value: '2 spirit',
    note: 'For 1 minute, the gauntlet gains Ghost Touch and deals 2 additional spirit damage on a successful Strike.',
  }]
  if (source === 'Mammoth Bow') return [{
    source, value: '2d6 piercing', note: 'Additional draw-power damage. Requires a Large or larger wielder.',
  }]
  if (source === "Horselord's Longbow") return [{
    source, value: '2 circumstance vs. eligible unmounted targets',
    note: 'Only while mounted, against unmounted creatures smaller than your mount.',
  }]
  if (source === 'Shadowpiercer') return [{
    source, value: '2d6 precision vs. incorporeal or shadow creatures', note: undefined,
  }]
  if (source === 'Callooh Callay') return [{
    source, value: '2d6 persistent bleed vs. Tane or linnorms',
    note: 'Applies only when Striking a Tane or linnorm, not other targets.',
  }]
  if (source === 'Fungicidal Hatchet') return [{ source, value: '1 poison (1d6 vs. fungus)',
    note: 'Additional poison damage on a successful Strike; 1d6 if the target has the fungus trait.' }]
  const conditional = source === 'Axe of the Dwarven Lords' ? '1d6 vs. orcs'
    : source === 'Blackaxe' ? '2d6 vs. plants'
    : source === 'Ridill' ? '1d6 vs. dragons'
      : source === "Ghosthand's Comet" ? '1d6 vs. beasts' : undefined
  if (conditional) return [{ source: String(source), value: conditional, note: 'Additional damage applies only against the specified targets. See Properties for full rules.' }]
  return []
}

export function namedWeaponAbilities(entry?: ContentEntry) {
  if (!entry?.data.named_weapon && !entry?.data.special_weapon_source) return []
  const source = String(entry.data.special_weapon_source ?? entry.data.named_weapon_source)
  const definitions = ACTIONS[source] ?? []
  const blocks = entry.description.split(/\n\n-{3,}\s*\n\n/)
  const statBlock = blocks.length > 2 && /^Perception\b/.test(blocks[1].trim()) ? blocks[1] : ''
  const body = (statBlock ? blocks.slice(2).join('\n\n') : blocks.length > 1 ? blocks.slice(1).join('\n\n') : blocks[0])
    .replace(/^(?:Custom weapon version|Base weapon):[^\n]*\n\n/, '')
    .replace(/(?:^|\n\n)Nethys Note:[^\n]*(?=\n\n|$)/g, '')
    .replace(/(?:^|\n\n)-{3,}(?=\n\n|$)/g, '')
  const costs = String(entry.data.artifact_activation_actions ?? '').split(';')
  const starts = [...body.matchAll(/(?:^|\n\n)(Activate|Destruction)\b/g)]
  const paragraphs = (text: string) => text.replace(/\b(Critical Success|Success|Critical Failure|Failure)\b/g, '\n\n$1')
    .split(/\n\s*\n/).map(paragraph => paragraph.trim()).filter(Boolean)
  const abilities = starts.map((match, index) => {
    const section = body.slice(match.index + match[0].length, starts[index + 1]?.index).trim()
    const named = /^[\u2014\u2013-]\s*(.+?)(?=\s+\(|\s*;|\s+(?:Cast a Spell|Frequency|Requirements|Trigger|Effect)\b)/.exec(section)
    const definition = named ? definitions.find(definition => definition.name === named[1].trim()) : definitions[index]
    return {
      name: match[1] === 'Destruction' ? 'Destruction' : named?.[1].trim() ?? definition?.name ?? `Activation ${index + 1}`,
      actions: match[1] === 'Destruction' ? undefined : costs[index] || definition?.actions,
      paragraphs: paragraphs(named ? section.slice(named[0].length) : section),
    }
  })
  const summary = paragraphs(body.slice(0, starts[0]?.index))
  if (summary.length) abilities.unshift({ name: 'Summary', actions: undefined, paragraphs: summary })
  const senses = paragraphs(statBlock)
  if (senses.length) abilities.unshift({ name: 'Senses', actions: undefined, paragraphs: senses })
  if (source === 'Fleshrender') abilities.push({
    name: 'Set Free', actions: 'Two Actions', paragraphs: [
      'Release Fleshrender to fight the last enemy you attacked, or the nearest enemy if that target is defeated. At the end of each of your turns it Flies up to 40 feet, then Flies again or Strikes. It has a 5-foot space, does not impede movement, cannot move through enemies, and neither provides nor benefits from flanking. It cannot use reactions and its Fly actions do not trigger reactions.',
      'Its attack modifier is +24 plus its item bonus, and it uses normal weapon damage with +0 Strength. Its automatic hit and critical hit abilities function, but it cannot be activated or benefit from your abilities while animated. If you wield Blood-Drinker in your other hand, use +32 instead of +24 and a 50-foot fly Speed.',
      'After its actions each round, attempt a DC 6 flat check. On failure it falls, and cannot be Set Free again for 10 minutes.',
    ],
  })
  const rank = (name: string) => name === 'Senses' ? 0 : name === 'Summary' ? 1 : name === 'Destruction' ? 3 : 2
  return abilities.sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name))
}

export function namedWeaponStrikeNote(entry?: ContentEntry) {
  const source = entry?.data.named_weapon_source ?? entry?.data.special_weapon_source
  if (source === 'Wintershot (Artifact)' || source === 'Skeletal Claw' || source === 'Spiral Athame') return undefined
  if (source === 'Debilitating Dart' || source === 'Bloodletting Kukri') return undefined
  if (source === 'Heat-seeking Harpoon') return 'Against warm-blooded targets, creatures with the fire trait, or targets with unusual heat signatures, attacks ignore underwater penalties and restrictions and concealment from visual barriers such as smoke or darkness.'
  const paragraphs = namedWeaponAbilities(entry).find(ability => ability.name === 'Summary')?.paragraphs ?? []
  const effects = paragraphs.filter(paragraph => !/^Certain feats,\s*class features,\s*weapon runes,\s*and other effects can grant you additional benefits when you make a Strike with certain weapons and get a critical success\./i.test(paragraph)
    && /\b(?:on (?:a |an |a critical )?(?:hit|critical hit)|(?:a |the )?(?:creature|target) (?:struck|hit)|(?:when|whenever) [^.]*\b(?:hits?|strikes?)\b|(?:strikes?|critical hits?) (?:with [^.]*? )?(?:deal|deals|cause|causes|inflict|inflicts))\b/i.test(paragraph))
  return effects.length ? effects.join(' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`]/g, '') : undefined
}

export const DEBILITATING_DART_EFFECT = 'A creature struck and damaged takes a -2 status penalty to its next saving throw against a magical effect within 1 round, then becomes immune to this effect for 24 hours. Track the target\'s penalty and immunity manually.'
