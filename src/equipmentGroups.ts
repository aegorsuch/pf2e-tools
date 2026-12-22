import type { ContentEntry, EquipmentGroupName, WORN_EQUIPMENT_GROUPS } from './types'
export { WORN_EQUIPMENT_GROUPS, EQUIPMENT_GROUPS, type EquipmentGroupName } from './types'

export const EQUIPMENT_BONUS_SKILLS = ['Acrobatics', 'Arcana', 'Athletics', 'Computers', 'Crafting', 'Deception',
  'Diplomacy', 'Intimidation', 'Lore', 'Medicine', 'Nature', 'Occultism', 'Performance', 'Piloting',
  'Religion', 'Society', 'Stealth', 'Survival', 'Thievery'] as const

const bonusSkillCache = new WeakMap<ContentEntry, {
  description: string; indexed: unknown; name: string; skills: Set<string>; bonuses: Map<string, Set<number>>
}>()
const bonusSkillPatterns = EQUIPMENT_BONUS_SKILLS.map(skill => [skill, new RegExp(`\\b${skill}\\b`, 'i')] as const)
const bonusSkillActions: [string, RegExp][] = [
  ['Athletics', /\b(?:climb|grapple|high jump|long jump|shove|swim|trip)\b/i],
  ['Crafting', /\b(?:craft|repair)\b/i],
  ['Deception', /\b(?:create a diversion|impersonate|lie)\b/i],
  ['Diplomacy', /\b(?:gather information|make an impression|make a request|request)\b/i],
  ['Intimidation', /\b(?:coerce|demoralize)\b/i],
  ['Medicine', /\b(?:administer first aid|treat wounds|treat disease|treat poison)\b/i],
  ['Nature', /\bcommand an animal\b/i],
  ['Stealth', /\b(?:conceal an object|hide|sneak)\b/i],
  ['Survival', /\b(?:subsist|track)\b/i],
  ['Thievery', /\b(?:disable a device|palm an object|pick a lock|steal)\b/i],
]

export function equipmentBonusSkills(entry: ContentEntry) {
  const cached = bonusSkillCache.get(entry)
  if (cached?.description === entry.description && cached.indexed === entry.data.skill && cached.name === entry.name) return cached.skills
  const skills = new Set<string>()
  const bonuses = new Map<string, Set<number>>()
  if (!/bonus/i.test(entry.description)) {
    bonusSkillCache.set(entry, { description: entry.description, indexed: entry.data.skill, name: entry.name, skills, bonuses })
    return skills
  }
  for (const match of entry.description.matchAll(/(?:\+(\d+)\s+(?:item\s+)?bonus|\bitem bonus)\s+(?:to|on|when)\s+((?:(?!\band (?:a|an) \+\d+\s+(?:(?:item|circumstance|status)\s+)?bonus\b)[^.;\n]){0,180})/gi)) {
    const target = match[2].split(/\b(?:while|when|if|unless|against|and (?:a|an|you|it|your|use|gain|can|must|attempt|make)\b)/i, 1)[0]
    const matched = new Set<string>()
    for (const [skill, pattern] of bonusSkillPatterns) if (pattern.test(target)) matched.add(skill)
    for (const [skill, pattern] of bonusSkillActions) if (pattern.test(target)) matched.add(skill)
    if (/^(?:the|that|this) check\b/i.test(target.trim())) {
      const indexed = String(entry.data.skill ?? '').split(',').map(name => name.trim())
      const distinct = [...new Set(indexed)]
      if (distinct.length === 1 && EQUIPMENT_BONUS_SKILLS.some(skill => skill === distinct[0])) matched.add(distinct[0])
    }
    for (const skill of matched) {
      skills.add(skill)
      if (match[1]) {
        const values = bonuses.get(skill) ?? new Set<number>()
        values.add(Number(match[1]))
        bonuses.set(skill, values)
      }
    }
  }
  const heading = skills.size ? `\n\n${entry.name}\n\n` : ''
  const variantStart = heading ? entry.description.lastIndexOf(heading) : -1
  if (variantStart >= 0) {
    const variant = entry.description.slice(variantStart + heading.length)
    const separator = variant.indexOf('\n\n---\n\n')
    if (separator >= 0 && variant.slice(0, separator).split('\n\n')
      .every(part => /^(?:Source|Price|Usage|Bulk)\b/i.test(part.trim()))) {
      const paragraph = variant.slice(separator + 7).split('\n\n', 1)[0]
      const match = /the (?:item )?bonus to ([^.]{0,100}?) checks? is \+(\d+)/i.exec(paragraph)
      if (match) for (const [skill, pattern] of bonusSkillPatterns)
        if (pattern.test(match[1]) && skills.has(skill)) bonuses.set(skill, new Set([Number(match[2])]))
      const implicit = /\b(?:tools|item|it)\s+grant(?:s)?\s+(?:a|an)\s+\+(\d+)\s+item bonus\b|\bitem bonus is \+(\d+)/i.exec(paragraph)
      const value = implicit?.[1] ?? implicit?.[2]
      if (value && skills.size === 1) bonuses.set([...skills][0], new Set([Number(value)]))
    }
  }
  bonusSkillCache.set(entry, { description: entry.description, indexed: entry.data.skill, name: entry.name, skills, bonuses })
  return skills
}

export function equipmentSkillBonuses(entry: ContentEntry, skill: string) {
  equipmentBonusSkills(entry)
  return [...(bonusSkillCache.get(entry)?.bonuses.get(skill) ?? [])].sort((a, b) => a - b)
}

export const equipmentDisplayName = (name: string) => name.replace(/[\u2018\u2019]/g, "'")
  .replace(/^Eyes Of The Soul(?=$| \()/, 'Eyes of the Soul')
  .replace(/^Orc Necksplitter$/, 'Orc Necksplitter Axe')
  .replace(/^Crimson Claw$/, 'Crimson Claws')
  .replace(/^Tailblade \(Pathfinder\)$/, 'Tailblade')
  .replace(/\bStarday Night Special \((Gyrojet|Rotating|Semi-Auto) Pistol\)$/, 'Starday Night Special $1 Pistol')
  .replace(/\bRaptorial Edge$/, 'Raptorial Edge Phase Cutlass')
  .replace(/^(Minor|Lesser|Moderate|Greater|Major|Supreme|True)\s+(.+)$/, '$2 ($1)')

export const isKillersBelt = (name: string) =>
  /^Killer's Belt(?: \((?:Greater|Major)\))?$/i.test(equipmentDisplayName(name))

export const killersBeltGrade = (level: number) => level >= 17 ? 3 : level >= 9 ? 2 : 1

export function specificMagicItemName(entry: ContentEntry | undefined, name = entry?.name ?? '', owned = false) {
  if (entry?.data.named_shield_base || entry?.data.named_armor_source) return entry.name
  const sourceName = String(entry?.data.named_weapon_source ?? name)
  if (sourceName === 'Mammoth Bow') return 'Mammoth Composite Longbow'
  if (sourceName === 'Oathbow') return 'Oathbow Composite Longbow'
  if (sourceName === 'Splithead Bow') return 'Splithead Composite Longbow'
  if (sourceName === "Hunter's Anthem") return "Hunter's Anthem Composite Longbow"
  if (sourceName === 'Faultline Hammer') return 'Faultline Earthbreaker'
  if (sourceName === 'Blade of the Black Sovereign')
    return `${entry?.data.named_weapon_base ?? 'Greatsword'} of the Black Sovereign`
  if (sourceName === 'Coldstar Pistols')
    return `Coldstar ${entry?.data.named_weapon_base ?? 'Dueling Pistol'}${Number(entry?.data.hands) === 1 ? '' : 's'}`
  if (sourceName === 'Pact-Bound Pistol') return 'Pact-Bound Dueling Pistol'
  if (/^Skyrider Sword(?: \(Greater\))?$/.test(sourceName) && entry?.data.named_weapon_base)
    return sourceName.replace('Sword', String(entry.data.named_weapon_base))
  if (sourceName === 'Axe of the Dwarven Lords') return sourceName
  if (sourceName === 'Chain of Command') return 'Spiked Chain of Command'
  if (sourceName === 'Soul Chain') return 'Soul Spiked Chain'
  if (sourceName === 'Vine of Roses') return 'Spiked Chain of Roses'
  const rawBase = String(entry?.data.named_armor_base ?? entry?.data.named_weapon_base
    ?? (entry?.data.named_shield || sourceName === 'Scale of Igroon' ? 'Shield' : ''))
  const base = !!entry?.data.named_armor_elven && rawBase === 'Chain Shirt' ? 'Elven Chain Shirt' : rawBase
  const source = sourceName === 'Soulcutter (Artifact)' ? 'Soulcutter'
    : sourceName === 'Wintershot (Artifact)' ? 'Wintershot'
    : owned || sourceName === "Slithermaw's Bane (Artifact)" ? sourceName.replace(/ \(Artifact\)/gi, '') : sourceName
  const lowerSource = source.toLowerCase()
  const lowerBase = base.toLowerCase()
  if (entry?.data.named_weapon_base && /\bGauntlets?$/.test(source) && !lowerSource.endsWith(lowerBase))
    return source.replace(/\bGauntlets?$/, base)
  return base && !lowerSource.endsWith(lowerBase) && !lowerSource.startsWith(`${lowerBase} of `)
    ? `${source} ${base}` : source
}

const wornPlacements: [typeof WORN_EQUIPMENT_GROUPS[number], RegExp][] = [
  ['Backpacks', /\b(?:backpacks?|rucksacks?)\b/],
  ['Belt', /\b(?:belts?|girdles?|sashes?|waist)\b/],
  ['Boots', /\b(?:boots?|shoes?|sandals?|slippers?|footwear|anklets?)\b/],
  ['Bracelets', /\b(?:bracelets?|bracers?|armbands?)\b/],
  ['Cloaks', /\b(?:cloaks?|capes?|mantles?|shawls?|epaulets?)\b/],
  ['Clothing', /\b(?:clothing|clothes|garments?|robes?|vests?|outfits?|dresses)\b/],
  ['Mask', /\b(?:masks?|warmasks?)\b/],
  ['Eyewear', /\b(?:eyepieces?|goggles?|spectacles?|lenses)\b/],
  ['Gloves', /\b(?:gloves?|gauntlets?|handwear)\b/],
  ['Handwraps', /\bhandwraps?\b/],
  ['Headband', /\bheadbands?\b/],
  ['Headwear', /\b(?:headwear|headgear|helms?|helmets?|hats?|caps?|circlets?|crowns?|phylacter(?:y|ies))\b/],
  ['Necklaces', /\b(?:necklaces?|amulets?|pendants?|collars?)\b/],
  ['Rings', /\brings?\b/],
  ['Arms', /\barms?\b/],
  ['Body', /\bbody\b/],
  ['Chest', /\bchest\b/],
  ['Eyes', /\beyes\b/],
  ['Face', /\bface\b/],
  ['Feet', /\bfeet\b/],
  ['Hands', /\bhands?\b/],
  ['Head', /\bhead\b/],
  ['Neck', /\bneck\b/],
  ['Shoulders', /\bshoulders?\b/],
  ['Throat', /\b(?:throat|badges?|brooches?|medals?|medallions?|periapts?|scarabs?|scarfs?|scarves|torcs?)\b/],
  ['Torso', /\b(?:torso|shirts?|tunics?|vestments?)\b/],
  ['Wrists', /\bwrists?\b/],
]

const SLOT_CONTENT: Partial<Record<EquipmentGroupName, readonly EquipmentGroupName[]>> = {
  Arms: ['Bracelets'], Body: ['Clothing'], Chest: ['Clothing', 'Torso'], Eyes: ['Eyewear'],
  Face: ['Eyewear', 'Mask'], Feet: ['Boots'], Hands: ['Gloves'], Head: ['Headwear', 'Headband'],
  Neck: ['Necklaces'], Shoulders: ['Cloaks'], Throat: ['Necklaces'], Torso: ['Clothing'],
  Wrists: ['Bracelets'],
}

export function equipmentFitsGroup(entry: ContentEntry, group: EquipmentGroupName) {
  return equipmentGroupFitsGroup(equipmentGroupName(entry), group)
}

export function equipmentGroupFitsGroup(actual: EquipmentGroupName, group: EquipmentGroupName) {
  return actual === group || !!SLOT_CONTENT[group]?.includes(actual)
}

export function equipmentGroupName(entry?: ContentEntry, name = entry?.name ?? '', savedGroup?: EquipmentGroupName | 'Belts' | 'Waist'): EquipmentGroupName {
  if ((!savedGroup || savedGroup === 'Other equipment' || savedGroup === 'Spell Gems')
    && /^\d+(?:st|nd|rd|th)-rank spell gem$/i.test(name)) return 'Spell Gems'
  if ((!savedGroup || savedGroup === 'Other equipment' || savedGroup === 'Scrolls')
    && /^\d+(?:st|nd|rd|th)-rank scroll$/i.test(name)) return 'Scrolls'
  if (/^Marvelous Medicines(?: \(Greater\))?$/i.test(name)) return 'Toolkits'
  if (entry?.kind === 'item' && entry.traits.some(trait => trait.toLowerCase() === 'bomb')) return 'Bombs'
  if (entry?.kind === 'item' && entry.traits.some(trait => trait.toLowerCase() === 'mutagen')) return 'Mutagens'
  if (entry?.kind === 'item' && entry.traits.some(trait => trait.toLowerCase() === 'grenade')) return 'Grenades'
  if (entry?.kind === 'item' && entry.traits.some(trait => trait.toLowerCase() === 'gadget')) return 'Gadgets'
  if (entry?.kind === 'item' && entry.traits.some(trait => trait.toLowerCase() === 'elixir')) return 'Elixirs'
  if ((!savedGroup || savedGroup === 'Other equipment') && entry?.kind === 'item'
    && String(entry.data.item_category ?? '').trim().toLowerCase() === 'grafts') return 'Grafts'
  if ((!savedGroup || savedGroup === 'Other equipment') && entry?.kind === 'item'
    && String(entry.data.item_category ?? '').trim().toLowerCase() === 'tattoos') return 'Tattoos'
  if ((!savedGroup || savedGroup === 'Other equipment' || savedGroup === 'Scrolls')
    && entry?.kind === 'item' && entry.traits.some(trait => trait.toLowerCase() === 'scroll')) return 'Scrolls'
  if ((!savedGroup || savedGroup === 'Gloves' || savedGroup === 'Hands') && /\bhandwraps?\b/i.test(name)) return 'Handwraps'
  if ((!savedGroup || savedGroup === 'Other equipment') && entry?.kind === 'item'
    && /\b(?:kit|toolkit|medkit|tools)(?:\b|s\b)/i.test(name)) return 'Toolkits'
  if (savedGroup) return savedGroup === 'Belts' || savedGroup === 'Waist' ? 'Belt' : savedGroup
  const category = String(entry?.data.item_category ?? '').trim().toLowerCase()
  if (category === 'grafts') return 'Grafts'
  if (category === 'tattoos') return 'Tattoos'
  if (entry?.kind === 'item' && entry.traits.some(trait => trait.toLowerCase() === 'poison')) return 'Poisons'
  const usage = String(entry?.data.usage ?? '').trim().toLowerCase()
  if (category === 'worn items' || /^worn\b/.test(usage)) {
    const generic = !usage || usage === 'worn' || /^worn (?:headwear|headgear|head|face)$/.test(usage)
    const placement = generic ? `${name.toLowerCase()} ${usage}` : usage
    return wornPlacements.find(([, pattern]) => pattern.test(placement))?.[0] ?? (usage === 'worn face' ? 'Mask' : 'Other Worn Items')
  }
  const ammo = /\b(?:arrows?|bolts?|bullets?)\b/i.exec(name)?.[0].toLowerCase()
  return ammo?.startsWith('arrow') ? 'Arrows' : ammo?.startsWith('bolt') ? 'Bolts' : ammo ? 'Bullets' : 'Other equipment'
}
