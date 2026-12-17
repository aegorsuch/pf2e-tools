import type { Character, ContentEntry, OwnedArmor } from './types'

const NAMES: Record<string, string> = {
  'Alkenstar Phalanx': 'Alkenstar Phalanx Full Plate',
  'Bismuth Armor': 'Bismuth Full Plate',
  'Blast Suit': 'Blast Suit Full Plate',
  'Containment Contraption': 'Containment Contraption Full Plate',
  'Deep Sea Plate': 'Deep Sea Full Plate',
  'Dragon Turtle Armor': 'Dragon Turtle Full Plate',
  Dragonplate: 'Dragonhide Full Plate',
  'Dragonplate Full Plate': 'Dragonhide Full Plate',
  'Forgotten Shell': 'Forgotten Shell Full Plate',
  'Gleaming Cuirass': 'Gleaming Cuirass Full Plate',
  'Glorious Plate': 'Glorious Full Plate',
  "Hero's Plate": "Hero's Full Plate",
  "Greater Hero's Plate": "Hero's Full Plate",
  "Hero's Full Plate (Greater)": "Hero's Full Plate",
  'Juggernaut Plate': 'Juggernaut Full Plate',
  'Mantis Plate': 'Mantis Full Plate',
  'Plate of Yled': 'Full Plate of Yled',
  'Plate of Yled (Graveknight Plate)': 'Full Plate of Yled',
  'Plate of Yled (Greater Graveknight Plate)': 'Full Plate of Yled',
  'Plate of Yled (Major Graveknight Plate)': 'Full Plate of Yled',
  'Plate of Yled (True Graveknight Plate)': 'Full Plate of Yled',
  'Full Plate of Yled (Graveknight Plate)': 'Full Plate of Yled',
  'Full Plate of Yled (Greater Graveknight Plate)': 'Full Plate of Yled',
  'Full Plate of Yled (Major Graveknight Plate)': 'Full Plate of Yled',
  'Full Plate of Yled (True Graveknight Plate)': 'Full Plate of Yled',
  'Powered Full Plate': 'Powered Full Plate',
  Tideplate: 'Tideplate Full Plate',
  'Unholy Plate': 'Unholy Full Plate',
  'Victory Plate': 'Victory Full Plate',
  'Victory Plate (Greater)': 'Victory Full Plate',
  'Victory Full Plate (Greater)': 'Victory Full Plate',
  "Autumn's Embrace": "Autumn's Embrace Leaf Weave Armor",
  'Canopy Bulwark': 'Canopy Bulwark Leaf Weave Armor',
  "Faerie Queen's Bower": "Faerie Queen's Bower Leaf Weave Armor",
  'Living Leaf Weave': 'Living Leaf Weave Armor',
  'Tales in Timber': 'Tales in Timber Wooden Breastplate',
  'Tales in Timber (Greater)': 'Tales in Timber Wooden Breastplate (Greater)',
  'Tales in Timber (Major)': 'Tales in Timber Wooden Breastplate (Major)',
  'Tulgey Wood Breastplate': 'Tulgey Wood Breastplate',
  'Tulgey Wood Breastplate (Greater)': 'Tulgey Wood Breastplate (Greater)',
  'Vernai Shell': 'Vernai Mantis Shell',
  'Aeon Armor': 'Aeon Armor Ceramic Plate',
  'Reef Heart': 'Reef Heart Coral Armor',
  'Reef Heart (Greater)': 'Reef Heart Coral Armor (Greater)',
  'Impenetrable Scale': 'Impenetrable Scale Mail',
  'Mamlambo Scale': 'Mamlambo Scale Mail',
  'Energizing Lattice': 'Energizing Lattice Armor',
  'Holy Chain': 'Holy Chain Mail',
  "Leopard's Armor": "Leopard's Armor Chain Mail",
  'Message Mail': 'Message Chain Mail',
  'Mitigation Mail': 'Mitigation Chain Mail',
  'Greater Mitigation Mail': 'Mitigation Chain Mail (Greater)',
  'Major Mitigation Mail': 'Mitigation Chain Mail (Major)',
  'Parachute Mail': 'Parachute Chain Mail',
  'Reactive Mail': 'Reactive Chain Mail',
  'Greater Reactive Mail': 'Reactive Chain Mail (Greater)',
  'Major Reactive Mail': 'Reactive Chain Mail (Major)',
  'Thunder Mail': 'Thunder Chain Mail',
  'Ouroboros Buckles': 'Ouroboros Buckle Armor',
  'Rusting Carapace': 'Rusting Carapace Leather Lamellar',
  "Linnorm's Sankeit": "Linnorm's Sankeit",
  'Shared-Pain Sankeit': 'Shared-Pain Sankeit',
  'Autoload Leathers': 'Autoload Studded Leather Armor',
  "Devil's Bargain": "Devil's Bargain Studded Leather Armor",
  'Fungal Armor': 'Fungal Studded Leather Armor',
  'Grisly Brigandine': 'Grisly Studded Leather Armor',
  'Hodag Leather': 'Hodag Studded Leather Armor',
  'Jerkin of Liberation': 'Studded Leather Armor of Liberation',
  'Locust Leather': 'Locust Studded Leather Armor',
  "Percher's Jacket": "Percher's Studded Leather Armor",
  "Spangled Rider's Suit": "Spangled Rider's Studded Leather Armor",
  'Umbral Armor': 'Umbral Studded Leather Armor',
  'Wasp Guard': 'Wasp Studded Leather Armor',
  'Winged Terror': 'Winged Terror Studded Leather Armor',
  'Blade Byrnie': 'Blade Byrnie Chain Shirt',
  'Blade Byrnie (Greater)': 'Blade Byrnie Chain Shirt (Greater)',
  'Blade Byrnie (Major)': 'Blade Byrnie Chain Shirt (Major)',
  'Chained Mist': 'Chained Mist Chain Shirt',
  'Harmonic Hauberk': 'Harmonic Hauberk Chain Shirt',
  'Invisible Chain Shirt': 'Invisible Chain Shirt',
  'Moonlit Chain': 'Moonlit Chain Chain Shirt',
  'Suspiratory Chain': 'Suspiratory Chain Shirt',
  'Wisp Chain': 'Wisp Chain Shirt',
  'Wisp Chain (Greater)': 'Wisp Chain Shirt (Greater)',
  'Wisp Chain (Major)': 'Wisp Chain Shirt (Major)',
  'Wisp Chain (True)': 'Wisp Chain Shirt (True)',
  'Balloon Padding': 'Balloon Padded Armor',
  'Noxious Jerkin': 'Noxious Padded Armor',
  "Scene Stealer's Tunic": "Scene Stealer's Padded Armor",
  'Wilderness Weave': 'Wilderness Weave Padded Armor',
  'Life-Saver Mail': 'Life-Saver Splint Mail',
  'Life-Saver Mail (Greater)': 'Life-Saver Splint Mail (Greater)',
  'Mail of Luck': 'Splint Mail of Luck',
  "Mariner's Splint": "Mariner's Splint Mail",
  'Psychic Brigandine': 'Psychic Brigandine Splint Mail',
  'Armor of the Holy Warrior': 'Half Plate of the Holy Warrior',
  'Command Cuirass': 'Command Half Plate',
  'Dragon Turtle Plate': 'Dragon Turtle Half Plate',
  "Lion's Armor": "Lion's Half Plate",
  "Lion's Armor (Greater)": "Lion's Half Plate (Greater)",
  'Black Hole Armor': 'Black Hole Fortress Plate',
  'Bone Dreadnought Plate': 'Bone Dreadnought Fortress Plate',
}
const normalize = (name: string) => name.replace(/[\u2018\u2019]/g, "'")
const SOURCE_FAMILIES: Record<string, string> = {
  "Greater Hero's Plate": "Hero's Plate",
  'Plate of Yled (Graveknight Plate)': 'Plate of Yled',
  'Plate of Yled (Greater Graveknight Plate)': 'Plate of Yled',
  'Plate of Yled (Major Graveknight Plate)': 'Plate of Yled',
  'Plate of Yled (True Graveknight Plate)': 'Plate of Yled',
  'Victory Plate (Greater)': 'Victory Plate',
}
const OMITTED_GRADES = new Set([
  "Greater Hero's Plate",
  'Plate of Yled (Greater Graveknight Plate)',
  'Plate of Yled (Major Graveknight Plate)',
  'Plate of Yled (True Graveknight Plate)',
  'Victory Plate (Greater)',
])
const canonicalNames = new Set(Object.values(NAMES))
export const additionalArmorName = (name: string) => {
  const normalized = normalize(name)
  const dragonplate = /^Dragonplate Full Plate \((Arcane|Divine|Occult|Primal)\)$/i.exec(normalized)
  return dragonplate ? `Dragonhide Full Plate (${dragonplate[1]})` : NAMES[normalized] ?? name
}
const SCALING_WOOD_ARMORS: Record<string, string> = {
  'Tales in Timber Wooden Breastplate (Greater)': 'Tales in Timber Wooden Breastplate',
  'Tales in Timber Wooden Breastplate (Major)': 'Tales in Timber Wooden Breastplate',
  'Tulgey Wood Breastplate (Greater)': 'Tulgey Wood Breastplate',
  'Reef Heart Coral Armor (Greater)': 'Reef Heart Coral Armor',
  'Mitigation Chain Mail (Greater)': 'Mitigation Chain Mail',
  'Mitigation Chain Mail (Major)': 'Mitigation Chain Mail',
  'Reactive Chain Mail (Greater)': 'Reactive Chain Mail',
  'Reactive Chain Mail (Major)': 'Reactive Chain Mail',
  'Blade Byrnie Chain Shirt (Greater)': 'Blade Byrnie Chain Shirt',
  'Blade Byrnie Chain Shirt (Major)': 'Blade Byrnie Chain Shirt',
  'Wisp Chain Shirt (Greater)': 'Wisp Chain Shirt',
  'Wisp Chain Shirt (Major)': 'Wisp Chain Shirt',
  'Wisp Chain Shirt (True)': 'Wisp Chain Shirt',
  'Life-Saver Splint Mail (Greater)': 'Life-Saver Splint Mail',
  "Lion's Half Plate (Greater)": "Lion's Half Plate",
}
const SCALING_ARMOR_NAMES = new Set(Object.values(SCALING_WOOD_ARMORS))
export const isScalingAdditionalArmor = (name: string) => SCALING_ARMOR_NAMES.has(name)
export const scalingAdditionalArmorName = (name: string) => {
  const resolved = additionalArmorName(name)
  return SCALING_WOOD_ARMORS[resolved] ?? resolved
}
export const isAdditionalArmor = (name: string) => Object.hasOwn(NAMES, normalize(name)) || canonicalNames.has(name)
export const isOmittedAdditionalArmorGrade = (name: string) => OMITTED_GRADES.has(normalize(name))
export const additionalArmorActive = (armor: OwnedArmor | undefined, ability: string) =>
  !!armor?.worn && !!armor.namedArmorActive?.includes(ability)

export function storedWornArmor(armors?: OwnedArmor[]) {
  return armors?.find(armor => armor.worn)
    ?? (armors?.some(armor => armor.strongholdWallActive) ? undefined : armors?.[0])
}

export function additionalArmorHeroism(c: Pick<Character, 'armors' | 'level'>, worn?: OwnedArmor | null) {
  const armor = worn === undefined ? storedWornArmor(c.armors) : worn
  if (!armor || !armor.namedArmorActive?.includes('Personal Legend')
    || additionalArmorName(armor.name) !== "Hero's Full Plate") return undefined
  return { source: "Hero's Full Plate: Personal Legend", value: c.level >= 18 ? 2 : 1 }
}

export function restoreArmorEquipment(equipment: Character['equipment'], item: Character['equipment'][number]) {
  const key = JSON.stringify({ ...item, qty: 0 })
  const index = equipment.findIndex(candidate => JSON.stringify({ ...candidate, qty: 0 }) === key)
  return index < 0 ? [...equipment, item]
    : equipment.map((candidate, i) => i === index ? { ...candidate, qty: candidate.qty + item.qty } : candidate)
}

export function armorContentsRemovalChange(c: Character, armor: OwnedArmor): Partial<Character> {
  if (!armor.namedArmorStored?.length && !armor.namedArmorFuel) return {}
  let equipment = c.equipment
  let weapons = c.weapons
  for (const stored of armor.namedArmorStored ?? []) {
    if (stored.kind === 'equipment') equipment = restoreArmorEquipment(equipment, stored.item)
    else weapons = [...weapons ?? [], { ...stored.item, stowed: true }]
  }
  if (armor.namedArmorFuel) equipment = restoreArmorEquipment(equipment,
    armor.namedArmorFuel.item ?? { name: armor.namedArmorFuel.name, qty: 1 })
  return { equipment, ...(weapons !== c.weapons ? { weapons } : {}) }
}

const BODY = '\n\n---\n\n'
function gradeRules(item: ContentEntry) {
  const headers = [...item.description.matchAll(/\n\n((?:(?:Greater|Major) )?(?:Hero[’']s Plate|Plate of Yled|Victory Plate|Tales in Timber|Tulgey Wood Breastplate|Reef Heart|Mitigation Mail|Reactive Mail|Blade Byrnie|Wisp Chain|Life-Saver Mail|Lion[’']s Armor)(?: \([^\n)]+\))?)\n\nSource\b/g)]
  if (!headers.length) return item.description
  const selected = headers.findIndex(header => normalize(header[1]) === normalize(item.name))
  let common = item.description.slice(0, headers[0].index)
  if (selected < 0) return common
  const section = item.description.slice(headers[selected].index, headers[selected + 1]?.index)
  const change = section.split(BODY).slice(1).join('\n\n')
  const price = Number(item.data.price)
  if (Number.isFinite(price) && price > 0)
    common = common.replace(/(\bPrice\s+)[\d,]+(?:\.\d+)?\s*(?:gp|sp|cp|pp)\b/,
      (_, label: string) => `${label}${(price / 100).toLocaleString('en-US')} gp`)
  const enchantedArmor = /\+[1-4]\s+[^.!?\n]{0,100}?\b(?:full plate|wooden breastplate|coral armor|chain mail|chain shirt|splint mail|half plate)\b/i
  const enhancement = enchantedArmor.exec(change)?.[0]
  if (enhancement) common = common.replace(enchantedArmor, enhancement)
  const dc = /\bDC is (\d+)\b/.exec(change)?.[1]
  if (dc) common = common.replace(/\bDC \d+\b/g, `DC ${dc}`)
  const healing = /\bhealing is increased to (\d+d\d+\+\d+)/i.exec(change)?.[1]
  if (healing) common = common.replace(/\b5d10\+10\b/g, healing)
  const damage = /\bdamage increases to (\d+d\d+)/i.exec(change)?.[1]
  const save = /\bDC increases to (\d+)/i.exec(change)?.[1]
  if (damage) common = common.replace(/\b2d8\b/g, damage)
  if (save) common = common.replace(/\bDC 20\b/g, `DC ${save}`)
  if (normalize(item.name) === 'Reef Heart (Greater)')
    common = common.replace('equal to half your land Speed', 'equal to your full land Speed')
  if (normalize(item.name).startsWith('Wisp Chain (')) {
    const deafening = /\bDC for deafening creatures is (\d+)/i.exec(change)?.[1]
    const activation = /\bDC of the activation is (\d+)/i.exec(change)?.[1]
    const dice = /\bdamage increases to (\d+d\d+)/i.exec(change)?.[1]
    if (deafening) common = common.replace('DC 23', `DC ${deafening}`)
    if (activation) common = common.replace('DC 25', `DC ${activation}`)
    if (dice) common = common.replace('6d6', dice)
  }
  if (normalize(item.name).startsWith('Blade Byrnie ('))
    common = common.replace(/\+1 striking dagger\b/i,
      normalize(item.name).endsWith('(Major)') ? '+3 greater striking dagger' : '+2 greater striking dagger')
  if (normalize(item.name) === 'Life-Saver Mail (Greater)')
    common = common.replace('5th-rank shield', '9th-rank shield')
  if (normalize(item.name) === "Lion's Armor (Greater)")
    common = common.replace('+2 item bonus to Intimidation', '+3 item bonus to Intimidation').replace('once per day', 'once per hour')
  return [common, change].filter(Boolean).join('\n\n')
}

export function prepareAdditionalArmor(item: ContentEntry, entries: ContentEntry[]) {
  const source = normalize(item.name)
  if (!Object.hasOwn(NAMES, source)) return item
  const family = SOURCE_FAMILIES[source] ?? (source.includes('Mitigation Mail') ? 'Mitigation Mail'
    : source.includes('Reactive Mail') ? 'Reactive Mail' : source.startsWith('Reef Heart') ? 'Reef Heart'
      : source.startsWith('Wisp Chain') ? 'Wisp Chain' : source.startsWith('Blade Byrnie') ? 'Blade Byrnie'
      : source.startsWith('Life-Saver Mail') ? 'Life-Saver Mail' : source.startsWith("Lion's Armor") ? "Lion's Armor" : source)
  let description = gradeRules(item)
  if (source === 'Tales in Timber (Major)')
    description = description.replace(/\+2 item bonus to Nature\b/i, '+3 item bonus to Nature')
  let actions = String(item.data.item_activation_actions ?? '')
  if (source === "Faerie Queen's Bower") {
    const autumn = entries.find(entry => entry.kind === 'item' && !entry.deleted
      && entry.systems.includes('pf2e') && normalize(entry.name) === "Autumn's Embrace")
    if (autumn) {
      const sections = description.split(BODY)
      const inherited = autumn.description.split(BODY).slice(1).join('\n\n')
      description = [...sections.slice(0, -1), `${inherited}\n\n${sections.at(-1)}`].join(BODY)
      actions = 'Two Actions;Two Actions'
    }
  }
  return { ...item, name: additionalArmorName(source), description, data: {
    ...item.data, named_armor_source: family, item_activation_actions: actions,
    ...(SCALING_WOOD_ARMORS[additionalArmorName(source)] ? { named_armor_resolver_only: true } : {}),
    ...(["Hero's Plate", 'Victory Plate', 'Plate of Yled', 'Dragonplate'].includes(family) ? { automatic_fundamentals: true } : {}),
    ...(family === "Hero's Plate" ? { resistances: 'mental=5', named_armor_fear_bonus: 1 } : {}),
    ...(source === 'Gleaming Cuirass' ? { named_armor_material: 'Silver (Standard-Grade)' } : {}),
    ...(source === 'Dragonplate' ? { named_armor_material: 'Dragonhide' } : {}),
    ...(source === 'Impenetrable Scale' ? { named_armor_material: 'Adamantine (Standard-Grade)' } : {}),
    ...(source === 'Shared-Pain Sankeit' ? { named_armor_material: 'Duskwood' } : {}),
    ...(source === 'Chained Mist' ? { named_armor_material: 'Dawnsilver (Standard-Grade)' } : {}),
    ...(source === 'Moonlit Chain' ? { named_armor_material: 'Silver (Standard-Grade)' } : {}),
    ...(source === 'Holy Chain' ? { check_penalty: 0, speed_penalty: 0, bulk: 1 } : {}),
    ...(source === 'Psychic Brigandine' ? { resistances: 'mental=5' } : {}),
  } }
}

export function scaleAdditionalArmor(entry: ContentEntry | undefined, level: number, grades: ContentEntry[] = [], savedName = '') {
  if (!entry) return entry
  if (isScalingAdditionalArmor(entry.name)) {
    const savedGrade = additionalArmorName(savedName)
    const family = grades.filter(grade => scalingAdditionalArmorName(grade.name) === entry.name)
    const savedLevel = family.find(grade => grade.name === savedGrade)?.level ?? entry.level
    const selected = family.filter(grade => grade.level <= Math.max(level, savedLevel))
      .sort((a, b) => b.level - a.level)[0]
    if (selected) return { ...selected, id: entry.id, name: entry.name,
      data: { ...selected.data, named_armor_resolver_only: false } }
  }
  const source = entry.data.named_armor_source
  if (source === "Hero's Plate") {
    const greater = level >= 18
    return { ...entry,
      description: entry.description.replace(/\bcast (?:6th-rank )?heroism\b/i,
        `cast ${greater ? '6th-rank ' : ''}heroism`)
        .replace(/\bresistance 5 to mental\b/i, `resistance ${greater ? 10 : 5} to mental`)
        .replace(/\+1 status bonus to saves against fear\b/i, `+${greater ? 2 : 1} status bonus to saves against fear`),
      data: { ...entry.data, resistances: `mental=${greater ? 10 : 5}`, named_armor_fear_bonus: greater ? 2 : 1 } }
  }
  if (source === 'Victory Plate') {
    const greater = level >= 15
    const levelTier = level >= 20 ? 20 : level >= 18 ? 18 : greater ? 15 : 0
    return { ...entry, data: { ...entry.data, named_armor_tier_level: Math.max(entry.level, levelTier) },
      description: entry.description.replace(/\bonce per hour\b/i, greater ? 'once per minute' : 'once per hour')
        .replace(/\bresistance 5 to a damage type\b/i, `resistance ${greater ? 10 : 5} to a damage type`)
        .replace(/\bthe resistance is 10\b/i, `the resistance is ${greater ? 20 : 10}`) }
  }
  if (source === 'Plate of Yled') {
    const tier = level >= 14 ? 14 : level >= 11 ? 11 : level >= 8 ? 8 : 0
    const dc = tier >= 14 ? 31 : tier >= 11 ? 28 : tier >= 8 ? 24 : 20
    return { ...entry, description: entry.description.replace(/\bDC 20\b/g, `DC ${dc}`) }
  }
  return entry
}

export function additionalArmorSaveNotes(entry: ContentEntry | undefined, armor: OwnedArmor | undefined, save: string) {
  if (!entry || !armor?.worn) return []
  const source = entry.data.named_armor_source
  const notes: string[] = []
  if (source === 'Containment Contraption') notes.push(additionalArmorActive(armor, 'Activation 1')
    ? '+2 circumstance against inhaled toxins and olfactory effects while the air supply is active (1 hour; ends if broken).'
    : '+1 circumstance against inhaled toxins.')
  if (source === 'Gleaming Cuirass') notes.push('+1 circumstance against emotion or possession effects.')
  if (source === 'Holy Chain') notes.push('+1 circumstance against fiends.')
  if (source === 'Rusting Carapace') notes.push('+1 circumstance against effects that rust you or your items.')
  if (source === 'Suspiratory Chain') notes.push('+1 item against inhaled threats.')
  if (save === 'Reflex' && source === 'Wasp Guard') notes.push('+1 status against swarm attacks such as Swarming Bites and Swarming Stings.')
  if (save === 'Reflex' && source === 'Locust Leather') notes.push('+1 item against swarm attacks such as Swarming Bites and Swarming Stings.')
  if (source === 'Dragonplate') {
    const damage: Record<string, string> = { Arcane: 'force', Divine: 'spirit', Occult: 'mental', Primal: 'poison' }
    const type = damage[String(entry.data.named_armor_dragon_tradition)]
    if (type) notes.push(`Dragonhide: +1 circumstance against attacks and spells that deal ${type} damage; armor itself is immune to ${type}, not the wearer.`)
  }
  if (source === "Hero's Plate")
    notes.push(`+${Number(entry.data.named_armor_fear_bonus ?? 1)} status against fear effects.`)
  if (source === 'Blast Suit' && save === 'Reflex' && additionalArmorActive(armor, 'Activation 1'))
    notes.push('+2 circumstance against area effects while locked; immobilized until you Interact to unlock.')
  if (source === 'Living Leaf Weave' && armor.namedArmorFuelBonus && additionalArmorActive(armor, 'Activation 1'))
    notes.push(`+${armor.namedArmorFuelBonus} item to ${save} DC against ${save === 'Fortitude' ? 'Grapple, Disarm, or Shove' : 'Trip'} attempts for 3 rounds; not a bonus to saving throws.`)
  return notes.filter(() => source !== 'Living Leaf Weave' || save === 'Fortitude' || save === 'Reflex')
    .map(note => `${entry.name}: ${note} Bonuses of the same type do not stack.`)
}

export function additionalArmorSkillNotes(entry: ContentEntry | undefined, armor: OwnedArmor | undefined, skill: string) {
  if (!entry || !armor?.worn) return []
  const source = String(entry.data.named_armor_source ?? '')
  const notes: string[] = []
  if (source === "Mariner's Splint" && skill === 'Athletics')
    notes.push('+1 item to Climb and Swim; successful Climb and Swim move 5 feet farther.')
  if (source.startsWith('Tales in Timber')) {
    if (skill === 'Nature') notes.push(`+${source.endsWith('(Major)') ? 3 : 2} item to Recall Knowledge; can replace Occultism as primary caster of collective memories if you know the ritual.`)
    if (skill === 'Deception' && additionalArmorActive(armor, 'Statue Disguise'))
      notes.push('+2 item to checks and DCs to appear as an inanimate wooden statue while standing still, plus illusory disguise.')
  }
  if (source.startsWith('Tulgey Wood Breastplate') && skill === 'Intimidation')
    notes.push(`${source.endsWith('(Greater)') ? '+3 item against animals, dryads, and plants. ' : ''}Demoralize animals and plants without the shared-language penalty.`)
  if (source === 'Holy Chain' && skill === 'Diplomacy') notes.push('+2 item against creatures other than fiends.')
  if (source === "Percher's Jacket" && skill === 'Survival') notes.push('+2 item to Track.')
  if (source === "Spangled Rider's Suit" && skill === 'Nature') notes.push('+2 item to Command an Animal you are riding.')
  if (source === "Leopard's Armor" && additionalArmorActive(armor, 'Activation 1')) {
    if (skill === 'Intimidation') notes.push('+2 item to Demoralize.')
    if (skill === 'Diplomacy' || skill === 'Society') notes.push('-2 penalty.')
  }
  if (source === 'Mantis Plate' && skill === 'Athletics') notes.push('+2 item to Athletics DC only; not to Athletics checks.')
  if (source === 'Dragon Turtle Armor' && skill === 'Athletics') notes.push('Ignore armor check and Speed penalties when Swimming.')
  if (source === 'Tideplate' && ['Athletics', 'Acrobatics'].includes(skill))
    notes.push(`Ignore armor check penalty in water or similar liquids.${skill === 'Athletics' ? ' +2 item to Swim.' : ''}`)
  if (source === 'Powered Full Plate' && skill === 'Athletics' && additionalArmorActive(armor, 'Activation 1') && armor.namedArmorFuelBonus)
    notes.push(`+${armor.namedArmorFuelBonus} item to Force Open, High Jump, Long Jump, and Shove for 10 minutes.`)
  if (source === 'Living Leaf Weave' && skill === 'Athletics' && additionalArmorActive(armor, 'Activation 1') && armor.namedArmorFuelBonus)
    notes.push(`+${armor.namedArmorFuelBonus} item to Grapple for 3 rounds.`)
  if (source === 'Forgotten Shell' && armor.namedArmorActive?.includes('Welded')
    && ['Deception', 'Diplomacy', 'Intimidation', 'Performance'].includes(skill))
    notes.push('Welded shut: roll twice and use the worse result; initial attitudes are one degree worse.')
  return notes.map(note => `${entry.name}: ${note} Item bonuses do not stack.`)
}
