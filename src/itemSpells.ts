import type { Character, ContentEntry } from './types'
import { activeFeatsNamed, armorEntry, automaticBackpack, automaticSkillItems, automaticSpecificArmorUpgrades, ownedArmors, ownedShields, runeName, shieldEntry, weaponAttack, weaponEntry, withPharasmaDagger } from './builder'
import { withNamedWeaponState } from './namedWeapons'
import { limitedSpellUses } from './featSpells'
import { getSettings } from './settings'
import { isAncestralEmbrace, isHighhelmPlate } from './namedArmor'
import { hasMagicWarriorMask, SHADOWED_SCALE_MASK } from './magicWarriorMasks'
import { selectedShoantiEmblem, SHOANTI_EMBLEMS } from './shoantiEmblem'

export interface ItemSpell {
  source: ContentEntry
  usageKey: string
  name: string
  entry?: ContentEntry
  rank: number
  actions?: string
  frequency?: string
  condition?: string
  note?: string
  dc?: number
  attackBonus?: number
  usesSpellcasting: boolean
  augmentationUses?: { id: string; baseLimit: number }
}

function savedItemSpellUses(c: Character, spell: ItemSpell) {
  const saved = c.itemSpellUses?.[spell.usageKey]
  if (saved || !spell.augmentationUses) return saved
  const { id, baseLimit } = spell.augmentationUses
  return [...(c.augmentationDailyUses?.[id] ? [0] : []),
    ...(c.augmentationExtraDailyUses?.[id] ? [baseLimit] : [])]
}

export function itemSpellUses(c: Character, spell: ItemSpell) {
  const saved = savedItemSpellUses(c, spell)
  const limit = limitedSpellUses(spell.frequency)?.limit
  const uses = limitedSpellUses(spell.frequency, spell.augmentationUses && limit !== undefined
    ? saved?.filter(index => index < limit) : saved)
  return uses && { key: spell.usageKey, ...uses }
}

export function itemSpellUsesChange(c: Character, spell: ItemSpell, spent: number[]) {
  const limit = limitedSpellUses(spell.frequency)?.limit
  const hidden = spell.augmentationUses && limit !== undefined
    ? (savedItemSpellUses(c, spell) ?? []).filter(index => index >= limit) : []
  return { itemSpellUses: { ...c.itemSpellUses, [spell.usageKey]: [...spent, ...hidden] } }
}

export const presenceIntensifierUsageKey = (id: string) => JSON.stringify([id, 'presence-intensifier', 'suggestion'])
export const cloakingSkinUsageKey = (id: string) => JSON.stringify([id, 'cloaking-skin', 'invisibility'])
export const charmedSmileUsageKey = (id: string) => JSON.stringify([id, 'charmed-smile', 'charm'])
export const regenerativeRuneSpliceUsageKey = (id: string) => JSON.stringify([id, 'regenerative-rune-splice', 'genetic-regeneration'])
export const ancestralAvatarUsageKey = (id: string) => JSON.stringify([id, 'activation', 3])

export const MANIACAL_RING_SPELLS = ['Fireball', 'Howling Blizzard'] as const
export function maniacalRingSources(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e')) return []
  const automatic = automaticSkillItems(c, entries).find(item => item.family === 'Ring of Maniacal Devices')
  const names = new Set(c.equipment.filter((item, index) => index !== automatic?.index && item.qty > 0
    && /^Ring of Maniacal Devices(?: \(Greater\))?$/.test(item.name)).map(item => item.name))
  const sources = automatic ? [automatic.entry] : []
  for (const name of names) {
    const entry = entries.find(candidate => candidate.kind === 'item' && !candidate.deleted
      && candidate.systems.includes('pf2e') && candidate.name === name)
    if (entry && !sources.some(source => source.id === entry.id)) sources.push(entry)
  }
  return sources
}

const faithTattooCatalogs = new WeakMap<ContentEntry[], ContentEntry[]>()
export function faithTattooSources(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e')) return []
  const names = new Set(c.equipment.filter(item => item.qty > 0
    && /^Faith Tattoo(?: \((?:Greater|Major|True)\))?$/.test(item.name)).map(item => item.name))
  if (!names.size) return []
  let tattoos = faithTattooCatalogs.get(entries)
  if (!tattoos) {
    const seen = new Set<string>()
    tattoos = entries.filter(entry => {
      if (entry.kind !== 'item' || entry.deleted || !entry.systems.includes('pf2e')
        || !/^Faith Tattoo(?: \((?:Greater|Major|True)\))?$/.test(entry.name) || seen.has(entry.name)) return false
      seen.add(entry.name)
      return true
    })
    faithTattooCatalogs.set(entries, tattoos)
  }
  return tattoos.filter(entry => names.has(entry.name))
}

export function faithTattooRank(name: string) {
  const grade = /\((Greater|Major|True)\)$/.exec(name)?.[1]
  return grade === 'Greater' ? 3 : grade === 'Major' ? 5 : grade === 'True' ? 7 : 1
}

export function faithTattooOptions(c: Character, entries: ContentEntry[]) {
  const deity = entries.find(entry => entry.kind === 'deity' && !entry.deleted && entry.systems.includes('pf2e')
    && entry.name.toLowerCase() === c.deity?.toLowerCase())
  if (!deity) return []
  const fonts = String(deity.data.divine_font ?? '').toLowerCase().split(/[,;/]\s*/)
  const cleric = /\b1st:\s*([^;]+)/i.exec(String(deity.data.cleric_spells ?? ''))?.[1]?.trim()
  return [...new Set([...(fonts.includes('heal') ? ['Heal'] : []), ...(fonts.includes('harm') ? ['Harm'] : []),
    ...(cleric ? [cleric] : [])])]
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const normalized = (text: string) => text.replace(/[\u2018\u2019]/g, "'").toLowerCase()
const aliases: Record<string, string> = {
  barkskin: 'oaken resilience', 'disguise self': 'illusory disguise', 'searing light': 'holy light',
  'dimension door': 'translocate', 'pass without trace': 'vanishing tracks', regeneration: 'regenerate',
  'freedom of movement': 'unfettered movement',
}
const catalogs = new WeakMap<ContentEntry[], {
  names: RegExp | Map<string, RegExp>; nameMatches: Map<string, { name: string; index: number }[]>
  spells: Map<string, ContentEntry[]>; items: Map<string, ContentEntry[]>
}>()
function catalog(entries: ContentEntry[]) {
  let result = catalogs.get(entries)
  if (!result) {
    const spells = new Map<string, ContentEntry[]>()
    const items = new Map<string, ContentEntry[]>()
    for (const entry of entries) {
      if (entry.kind === 'spell' && !entry.deleted) {
        const name = normalized(entry.name)
        spells.set(name, [...spells.get(name) ?? [], entry])
      } else if (entry.kind === 'item') {
        const named = items.get(entry.name) ?? []
        named.push(entry)
        items.set(entry.name, named)
      }
    }
    const names = [...new Set([...spells.keys(), ...Object.keys(aliases)])].sort((a, b) => b.length - a.length)
    let matchers: RegExp | Map<string, RegExp>
    // Other initials retain the original boundary and case-folding rules.
    if (names.every(name => /^\w/.test(name))) {
      const groups = new Map<string, string[]>()
      for (const name of names) {
        const group = groups.get(name[0]) ?? []
        group.push(name)
        groups.set(name[0], group)
      }
      matchers = new Map([...groups].map(([initial, group]) =>
        [initial, new RegExp(`\\b(?:${group.map(escape).join('|')})\\b`, 'iy')]))
    } else matchers = new RegExp(`\\b(?:${names.map(escape).join('|')})\\b`, 'gi')
    result = { names: matchers, nameMatches: new Map(), spells, items }
    catalogs.set(entries, result)
  }
  return result
}

function matchingSpellNames(index: ReturnType<typeof catalog>, text: string) {
  let matches = index.nameMatches.get(text)
  if (!matches) {
    matches = []
    if (index.names instanceof Map) {
      const starts = /\b\w/g
      let start: RegExpExecArray | null
      while ((start = starts.exec(text))) {
        const matcher = index.names.get(start[0].toLowerCase())
        if (!matcher) continue
        matcher.lastIndex = start.index
        const match = matcher.exec(text)
        if (match) {
          matches.push({ name: match[0], index: match.index })
          starts.lastIndex = match.index + match[0].length
        }
      }
    } else {
      index.names.lastIndex = 0
      let match: RegExpExecArray | null
      while ((match = index.names.exec(text))) matches.push({ name: match[0], index: match.index })
    }
    if (index.nameMatches.size >= 2048) index.nameMatches.delete(index.nameMatches.keys().next().value!)
    index.nameMatches.set(text, matches)
  }
  return matches
}

// State-specific weapon entries can be new objects with identical rule text.
const itemRuleCache = new Map<string, { description: string; staff: boolean; text: string }>()
function itemRules(source: ContentEntry, staff: boolean) {
  const { name, description } = source
  const cached = itemRuleCache.get(name)
  if (cached?.description === description && cached.staff === staff) return cached.text
  const text = description.replace(/[\u2018\u2019]/g, "'")
  const family = name.replace(/[\u2018\u2019]/g, "'").replace(/\s+\([^)]*\)$/, '')
  const headers = [...text.matchAll(new RegExp(`(?:^|\\n\\n)(${escape(family)}(?: \\([^\\n]+\\))?)(?=\\n\\n|$)`, 'gi'))]
    .filter(match => match.index > 0)
  const selected = headers.findIndex(match => normalized(match[1]) === normalized(name))
  let rules = text
  if (headers.length && selected >= 0) {
    const common = text.slice(0, headers[0].index)
    const section = (index: number) => text.slice(headers[index].index, headers[index + 1]?.index)
    rules = [common, ...(staff ? headers.slice(0, selected + 1).map((_, index) => section(index)) : [section(selected)])].join('\n\n')
  }
  if (!cached && itemRuleCache.size >= 256) itemRuleCache.delete(itemRuleCache.keys().next().value!)
  itemRuleCache.set(name, { description, staff, text: rules })
  return rules
}

const rankIn = (text: string) => {
  const rank = /\brank\s+(\d+)\b|\b(\d+)(?:st|nd|rd|th)[- ](?:rank|level)\b|\b(\d+)(?:st|nd|rd|th)\s+rank\b/i.exec(text)
  return rank ? Number(rank[1] ?? rank[2] ?? rank[3]) : undefined
}

export function itemSpells(c: Character, entries: ContentEntry[]): ItemSpell[] {
  const backpack = automaticBackpack(c, entries)
  const skillItems = automaticSkillItems(c, entries)
  const emblem = selectedShoantiEmblem(c)
  if (!c.equipment.some(item => item.qty > 0) && !c.weapons?.length && !c.armors?.length && !c.shield && !c.augmentations?.length
    && !hasMagicWarriorMask(c) && !backpack && !skillItems.length && !emblem) return []
  const minimumRank = getSettings().innateAutoHeighten ? Math.ceil(c.level / 2) : 0
  const index = catalog(entries)
  const eligible = (entry?: ContentEntry): entry is ContentEntry => !!entry && !entry.deleted
    && entry.systems.some(system => c.systems.includes(system))
  const sources = new Map<string, ContentEntry>()
  const automaticArmorSources = new Map<string, string>()
  const add = (entry?: ContentEntry) => { if (eligible(entry) && !sources.has(entry.id)) sources.set(entry.id, entry) }
  if (backpack) add(index.items.get(backpack)?.find(entry => entry.systems.includes('pf2e')))
  if (emblem) add(index.items.get(emblem)?.find(eligible))
  for (const item of skillItems) add(item.entry)
  if (hasMagicWarriorMask(c)) add(index.items.get(SHADOWED_SCALE_MASK)?.find(eligible))
  const addRunes = (runes: string[]) => {
    for (const name of runes) add(index.items.get(runeName(name))?.find(eligible))
  }
  const weapons = withPharasmaDagger(c, entries, c.weapons ?? c.equipment.filter(item => item.qty > 0).flatMap(item => {
    const entry = weaponEntry(entries, item.name)
    return entry ? [{ id: `eq-${item.name}`, name: item.name, potency: 0, striking: 0, runes: [] }] : []
  }))
  for (const weapon of weapons) {
    add(withNamedWeaponState(weaponEntry(entries, weapon.name), weapon, c.level))
    addRunes(weapon.runes)
  }
  for (const armor of ownedArmors(c, entries)) if (armor.worn || isHighhelmPlate(armor.name) && armor.strongholdWallActive) {
    const armorItem = armorEntry(c, entries, armor.name, armor.id)
    add(armorItem)
    if (armor.worn) for (const upgrade of automaticSpecificArmorUpgrades(c, entries, armorItem)) {
      add(upgrade)
      automaticArmorSources.set(upgrade.id, armor.id)
    }
    addRunes(armor.runes)
  }
  for (const shield of ownedShields(c)) add(shieldEntry(entries, shield.name))
  for (const [position, item] of c.equipment.entries()) if (item.qty > 0) {
    if (skillItems.some(automatic => automatic.index === position)) continue
    if (weaponEntry(entries, item.name) || armorEntry(c, entries, item.name)) continue
    add(index.items.get(item.name)?.find(eligible))
  }
  const out: ItemSpell[] = []
  for (const source of sources.values()) {
    const staff = source.traits.some(trait => /^staff$/i.test(trait)) || source.data.item_category === 'Staves'
    const text = itemRules(source, staff)
    const costOverride = /\bactivation is a ([123])-action/i.exec(text)?.[1]
    const actionCosts = String(source.data.artifact_activation_actions ?? source.data.item_activation_actions ?? '').split(';')
    const atWill = /activate it any number of times per day/i.test(text)
    const bladeOwner = source.data.named_weapon_source === 'Blade of the Black Sovereign'
      ? c.weapons?.find(weapon => weaponEntry(entries, weapon.name, weapon.id)?.id === source.id) : undefined
    const bladeAttack = bladeOwner ? weaponAttack(c, entries, bladeOwner).attack : undefined
    const addSpell = (name: string, rank?: number, details: Partial<ItemSpell> = {}) => {
      const key = normalized(name)
      const candidates = [...index.spells.get(key) ?? [], ...index.spells.get(aliases[key]) ?? []].filter(eligible)
      const entry = candidates.find(entry => entry.systems.some(system => source.systems.includes(system))) ?? candidates[0]
      const gradeRank = new RegExp(`${escape(name)}(?: spell)? is (\\d+)(?:st|nd|rd|th)[- ]rank`, 'i').exec(text)?.[1]
      const cantrip = entry?.traits.some(trait => /^cantrip$/i.test(trait))
      const itemRank = gradeRank ? Number(gradeRank) : rank === 0 || rank === undefined && cantrip ? Math.ceil(c.level / 2) : rank ?? entry?.level ?? 1
      const ovinrbaane = source.data.named_weapon_source === 'Ovinrbaane'
      out.push({ source, name: entry?.name ?? name, entry,
        usageKey: JSON.stringify([source.id, 'spell', normalized(entry?.name ?? name)]),
        usesSpellcasting: staff || source.traits.some(trait => /^(?:wand|scroll|spellheart)$/i.test(trait))
          || /(?:your|wielder's) spell (?:DC|attack)|your spellcasting/i.test(text),
        ...details,
        ...(ovinrbaane ? { condition: [details.condition, 'In combat against a foe of your level or higher'].filter(Boolean).join('; '),
          ...(key === 'dispel magic' ? { note: 'Counteract modifier +31.' } : {}) } : {}),
        rank: Math.max(minimumRank, details.rank ?? itemRank),
        ...(bladeAttack !== undefined ? { attackBonus: bladeAttack, dc: 10 + bladeAttack, usesSpellcasting: false } : {}),
        ...(atWill ? { frequency: 'At will' } : {}),
        ...(costOverride ? { actions: ['', 'Single Action', 'Two Actions', 'Three Actions'][Number(costOverride)] } : {}) })
    }
    if (source.data.named_weapon_source === 'Spiral Athame') {
      addSpell('Peaceful Rest', 5, { actions: 'Two Actions', frequency: 'At will',
        note: 'Targets a corpse within 30 feet.' })
      addSpell('Circle of Protection', 3, { actions: 'Two Actions', frequency: 'At will',
        note: 'Wards against undead instead of an alignment; emanation is centered on the Spiral Athame.' })
      continue
    }
    if (source.systems.includes('pf2e') && Object.hasOwn(SHOANTI_EMBLEMS, source.name)) {
      const name = SHOANTI_EMBLEMS[source.name as keyof typeof SHOANTI_EMBLEMS]
      addSpell(name, undefined, { frequency: 'once per day', usageKey: JSON.stringify([source.id, 'emblem']) })
      continue
    }
    if (/^Ring of Maniacal Devices(?: \(Greater\))?$/.test(source.name) && source.systems.includes('pf2e')) {
      const greater = source.name.endsWith('(Greater)')
      const choice = (greater ? MANIACAL_RING_SPELLS : ['Fireball']).find(name => name === c.itemSpellChoices?.[source.id])
      if (choice) addSpell(choice, greater ? 7 : 3, {
        rank: greater ? 7 : 3, actions: '10 minutes', frequency: 'once per day', usesSpellcasting: false,
        usageKey: JSON.stringify([source.id, 'rune-trap']),
      })
      continue
    }
    if (/^Faith Tattoo(?: \((?:Greater|Major|True)\))?$/.test(source.name) && source.systems.includes('pf2e')) {
      const choice = faithTattooOptions(c, entries).find(name => name === c.itemSpellChoices?.[source.id])
      const rank = faithTattooRank(source.name)
      const dc = rank === 3 ? 24 : rank === 5 ? 30 : rank === 7 ? 35 : 18
      if (choice) addSpell(choice, rank, { rank, dc, frequency: 'once per day', usesSpellcasting: false,
        usageKey: JSON.stringify([source.id, 'faith-tattoo']) })
      continue
    }
    if (source.name === "Voyager's Pack" && source.systems.includes('pf2e')) {
      for (const name of ['Interplanar Teleport', 'Teleport']) addSpell(name, 7, {
        rank: 7, actions: '10 minutes', usageKey: JSON.stringify([source.id, 'group-voyage']),
      })
      continue
    }
    if (/^Messenger's Ring(?: \(Greater\))?$/.test(source.name) && source.systems.includes('pf2e')) {
      addSpell('Message', 0, { actions: 'Single Action', frequency: 'At will', note: 'Arcane innate spell.' })
      addSpell('Animal Messenger', 2, { rank: 2, actions: '1 minute', frequency: 'once per day',
        note: 'The messenger is a magical creature created by the ring.' })
      if (source.name.endsWith('(Greater)')) addSpell('Sending', 5, { rank: 5, actions: 'Three Actions', frequency: 'once per hour' })
      continue
    }
    if (isHighhelmPlate(source.name)) addSpell('Wall of Stone', undefined, { actions: 'Three Actions' })
    if (/^Cloaking Device(?: \((?:Commercial|Tactical)\))?$/i.test(source.name)) {
      addSpell('Invisibility', Math.max(2, Math.ceil(c.level / 2)), {
        actions: 'Single Action',
        frequency: /\(Tactical\)$/i.test(source.name) ? 'three times per day' : 'once per day',
        usageKey: JSON.stringify([automaticArmorSources.get(source.id) ?? source.id, 'cloaking-device', 'invisibility']),
      })
    }
    if (/^Programmer's Plushie \((?:Tactical|Advanced)\)$/i.test(source.name)) {
      const lock = /\block spell is (\d+)(?:st|nd|rd|th) rank \(DC (\d+)\)/i.exec(text)
      if (lock) addSpell('Lock', Number(lock[1]), { dc: Number(lock[2]) })
    }
    if (source.data.named_armor_source === 'Plate of Yled') {
      const dc = /\bdeath knell\s*\(DC (\d+)\)/i.exec(text)?.[1]
      if (dc) addSpell('Death Knell', undefined, {
        dc: Number(dc), actions: 'Single Action', frequency: 'once per day',
        condition: 'Your previous weapon Strike reduced a living creature to 0 HP',
        usageKey: JSON.stringify([source.id, 'activation', 1]),
      })
    }
    if (source.data.named_armor_source === 'Reef Heart') {
      addSpell('Coral Eruption', source.level >= 15 ? 7 : 4, {
        rank: source.level >= 15 ? 7 : 4, actions: 'Three Actions', frequency: 'once per day',
        usageKey: JSON.stringify([source.id, 'activation', 1]),
      })
      continue
    }
    if (source.data.named_armor_source === 'Message Mail') {
      addSpell('Message', 3, { rank: 3, actions: 'Single Action', frequency: 'once per hour',
        usageKey: JSON.stringify([source.id, 'activation', 1]) })
      continue
    }
    if (source.data.named_armor_source === 'Grisly Brigandine') {
      addSpell('Fear', 1, { rank: 1, dc: 30, frequency: 'once per hour', usesSpellcasting: false,
        usageKey: JSON.stringify([source.id, 'activation', 1]) })
      continue
    }
    if (source.data.named_armor_source === 'Wilderness Weave') {
      addSpell('Speak with Animals', 2, { rank: 2, frequency: 'once per day',
        usageKey: JSON.stringify([source.id, 'activation', 1]) })
      continue
    }
    if (source.data.named_armor_source === 'Life-Saver Mail') {
      addSpell('Breath of Life', 5, { rank: 5, actions: 'Reaction', frequency: 'once per day',
        usageKey: JSON.stringify([source.id, 'activation', 1]) })
      addSpell('Shield', source.level >= 20 ? 9 : 5, { rank: source.level >= 20 ? 9 : 5, actions: 'Two Actions' })
      continue
    }
    if (source.data.named_armor_source === 'Armor of the Holy Warrior') {
      addSpell('Heal', 6, { rank: 6, actions: 'Three Actions', frequency: 'once per day',
        usageKey: JSON.stringify([source.id, 'activation', 1]) })
      continue
    }
    for (const rule of source.spellGrants ?? []) for (const name of rule.spells) addSpell(name,
      rule.heightened ? Math.ceil(c.level / 2) : rule.rank, { frequency: rule.frequency, condition: rule.condition,
        usageKey: JSON.stringify([source.id, 'grant', rule.spells.map(normalized).sort(), rule.shared || rule.choice ? 'shared' : normalized(name)]) })
    const blocks = text.split(/(?:^|\n\n)(?=Activate\b)/)
    let activation = 0
    for (const block of blocks) {
      const activated = /^Activate\b/.test(block)
      const action = activated ? actionCosts[activation++] || /\b(?:Single Action|One Action|Two Actions|Three Actions|Free Action|Reaction|\d+ minutes?)\b/i.exec(block.split(/\bEffect\b/)[0])?.[0] : undefined
      const body = block.split(/\bCraft Requirements\b|\bDestruction\b/)[0]
      const effect = /\bEffect\b/.exec(body)
      const content = effect ? body.slice(effect.index + effect[0].length) : body
      const frequency = /\bFrequency\s+([^;\n]+?)(?=\s+(?:Trigger|Requirements|Effect)\b|;|\n|$)/i.exec(body)?.[1]?.trim()
        ?? (/\bat[- ]will\b/i.test(content) ? 'At will' : undefined)
      const condition = [
        /\bRequirements\s+([^;\n]+)(?:;|\n|$)/i.exec(body)?.[1],
        /\bTrigger\s+([^;\n]+)(?:;|\n|$)/i.exec(body)?.[1],
      ].filter(Boolean).join('; ') || undefined
      const dc = /\bDC\s+(\d+)\b/i.exec(content)?.[1]
      for (const cast of content.matchAll(/\bcast(?:s|ing)?\s+([^.!?\n]+)/gi)) {
        const prefix = content.slice(0, cast.index).split(/[.!?\n]/).at(-1) ?? ''
        if (/\b(?:cannot|can't|must|as if|as though)\b/i.test(prefix)
          || /\b(?:when|whenever|after|before)(?:\s+you|\s+they|\s+the wielder)?\s*$/i.test(prefix)
          || !activated && /\b(?:when|whenever|anytime|any time|after|before|have|had)\b/i.test(prefix)) continue
        let previous = 0
        for (const match of matchingSpellNames(index, cast[1])) {
          const between = cast[1].slice(previous, match.index).trim()
          if (previous ? !/^(?:,?\s*(?:and|or)?\s*)$/i.test(between)
            : !/^(?:(?:a|an|the|rank|level|heightened|version|of)\s+|\d+(?:st|nd|rd|th)?(?:[- ](?:rank|level))?\s*)*$/i.test(between)) break
          addSpell(match.name, rankIn(between) ?? rankIn(cast[1].slice(match.index + match.name.length)), {
            actions: action, frequency, condition, ...(dc ? { dc: Number(dc) } : {}),
            usageKey: activated && isAncestralEmbrace(source.name) && normalized(match.name) === 'avatar'
              ? ancestralAvatarUsageKey(source.id)
              : JSON.stringify([source.id, activated ? 'activation' : 'description', activation]),
          })
          previous = match.index + match.name.length
        }
      }
    }
    if (source.data.named_weapon_source === 'Blade of the Black Sovereign' && !out.some(spell => spell.source.id === source.id && normalized(spell.name) === 'electric arc'))
      addSpell('Electric Arc', 8, { actions: 'Two Actions', usageKey: JSON.stringify([source.id, 'activation', 1]) })
    if (staff) for (const list of text.matchAll(/\b(Cantrip|\d+(?:st|nd|rd|th))\s+(.+?)(?=\b(?:Cantrip|\d+(?:st|nd|rd|th))\s+|\n|$)/gi)) {
      if (!/^(?:Source|Price|Bulk)\b/.test(list[2])) for (const match of matchingSpellNames(index, list[2])) {
        addSpell(match.name, /^cantrip$/i.test(list[1]) ? 0 : parseInt(list[1]), { frequency: 'Staff charges' })
      }
    }
  }
  if (c.systems.includes('sf2e')) for (const augmentation of c.augmentations ?? []) {
    if (/^Charmed Smile \((?:Tactical|Advanced)\)$/i.test(augmentation.name)) {
      const source = index.items.get(augmentation.name)?.find(entry => entry.id === augmentation.entryId && eligible(entry))
      if (!source) continue
      const advanced = /\(Advanced\)$/i.test(source.name)
      const baseLimit = advanced ? 2 : 1
      const tuned = activeFeatsNamed(c, 'Finely Tuned').some(feat =>
        /^Charmed Smile(?: \((?:Commercial|Tactical|Advanced)\))?$/i.test(feat.choice ?? ''))
      const count = baseLimit + Number(tuned)
      const spell = index.spells.get('charm')?.find(entry => eligible(entry) && entry.systems.includes('sf2e'))
      out.push({ source, name: spell?.name ?? 'Charm', entry: spell,
        usageKey: charmedSmileUsageKey(augmentation.id), augmentationUses: { id: augmentation.id, baseLimit },
        rank: Math.max(minimumRank, 1), dc: advanced ? 34 : 25,
        frequency: ['once per day', 'twice per day', 'three times per day'][count - 1],
        condition: 'When you Turn On the Charm', usesSpellcasting: false })
      continue
    }
    if (augmentation.name === 'Regenerative Rune Splice') {
      const source = index.items.get(augmentation.name)?.find(entry => entry.id === augmentation.entryId && eligible(entry))
      if (!source) continue
      const tuned = activeFeatsNamed(c, 'Finely Tuned').some(feat => feat.choice === augmentation.name)
      const spell = index.spells.get('genetic regeneration')?.find(entry => eligible(entry) && entry.systems.includes('sf2e'))
      out.push({ source, name: spell?.name ?? 'Genetic Regeneration', entry: spell,
        usageKey: regenerativeRuneSpliceUsageKey(augmentation.id), augmentationUses: { id: augmentation.id, baseLimit: 1 },
        rank: Math.max(minimumRank, 4), actions: 'Two Actions', frequency: tuned ? 'twice per day' : 'once per day',
        condition: 'Self only', usesSpellcasting: false })
      continue
    }
    if (/^Cloaking Skin(?: \((Commercial|Tactical|Advanced)\))?$/i.test(augmentation.name)) {
      const source = index.items.get(augmentation.name)?.find(entry => entry.id === augmentation.entryId && eligible(entry))
      if (!source) continue
      const advanced = /\(Advanced\)$/i.test(source.name)
      const baseLimit = /\((Tactical|Advanced)\)$/i.test(source.name) ? 3 : 1
      const tuned = activeFeatsNamed(c, 'Finely Tuned').some(feat => feat.choice === augmentation.name)
      const count = baseLimit + Number(tuned)
      const frequency = ['once per day', 'twice per day', 'three times per day', 'four times per day'][count - 1]
      const spell = index.spells.get('invisibility')?.find(entry => eligible(entry) && entry.systems.includes('sf2e'))
      out.push({ source, name: spell?.name ?? 'Invisibility', entry: spell,
        usageKey: cloakingSkinUsageKey(augmentation.id), augmentationUses: { id: augmentation.id, baseLimit },
        rank: Math.max(minimumRank, advanced ? 4 : 2), actions: 'Single Action', frequency, usesSpellcasting: false })
      continue
    }
    if (augmentation.name === 'Tangle Vine Germinator') {
      const source = index.items.get(augmentation.name)?.find(entry => entry.id === augmentation.entryId && eligible(entry))
      if (!source) continue
      const spell = index.spells.get('tangle vine')?.find(entry => eligible(entry) && entry.systems.includes('sf2e'))
      out.push({ source, name: spell?.name ?? 'Tangle Vine', entry: spell,
        usageKey: JSON.stringify([augmentation.id, 'tangle-vine-germinator', 'tangle-vine']),
        rank: Math.max(minimumRank, Math.ceil(c.level / 2)), actions: 'Two Actions', frequency: 'At will', usesSpellcasting: false })
      continue
    }
    if (augmentation.name !== 'Presence Intensifier') continue
    const source = index.items.get(augmentation.name)?.find(entry => entry.id === augmentation.entryId && eligible(entry))
    if (!source) continue
    const houseRule = getSettings().presenceIntensifierDaily
    const tuned = houseRule && activeFeatsNamed(c, 'Finely Tuned').some(feat => feat.choice === augmentation.name)
    const spell = index.spells.get('suggestion')?.find(entry => eligible(entry) && entry.systems.includes('sf2e'))
    out.push({ source, name: spell?.name ?? 'Suggestion', entry: spell,
      usageKey: presenceIntensifierUsageKey(augmentation.id),
      rank: Math.min(10, Math.max(4, houseRule ? Math.ceil(c.level / 2) : minimumRank)),
      actions: 'Two Actions', frequency: houseRule ? tuned ? 'twice per day' : 'once per day' : 'once per hour',
      dc: 38, usesSpellcasting: false })
  }
  const cloaking = out.filter(spell => /"cloaking-(?:device|skin)"/.test(spell.usageKey))
  if (cloaking.length > 1) {
    const pool = cloaking.reduce((sum, spell) => sum + (limitedSpellUses(spell.frequency)?.limit ?? 0), 0)
    const lead = cloaking.find(spell => spell.augmentationUses) ?? cloaking[0]
    const merged: ItemSpell = { ...lead, augmentationUses: undefined,
      rank: Math.max(...cloaking.map(spell => spell.rank)),
      frequency: pool === 2 ? 'twice per day' : `${pool} times per day` }
    const first = out.indexOf(cloaking[0])
    out.splice(first, 0, merged)
    for (const spell of cloaking) out.splice(out.indexOf(spell), 1)
  }
  const unique = new Map<string, ItemSpell>()
  for (const spell of out) unique.set(JSON.stringify([spell.usageKey, spell.name, spell.rank, spell.frequency, spell.actions, spell.condition]), spell)
  return [...unique.values()].sort((a, b) => a.name.localeCompare(b.name) || a.source.name.localeCompare(b.source.name) || a.rank - b.rank)
}
