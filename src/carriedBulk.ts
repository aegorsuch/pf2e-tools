import { activeFeatsNamed, armorBulk, armorEntry, automaticBackpack, automaticBackpackIndex, automaticSkillItems,
  bulkLimits, effectiveHandwraps, isGrantedDwarfClanWeapon, isLockedWeapon, ownedArmors, shieldEntry, weaponCategory, weaponEntry, weaponStackQuantity } from './builder'
import { companionEmpathyBracelets } from './companions'
import { ATTACHED_WEAPONS, HAFT_STRIKER_WEAPON, OVERSIZED_THROW } from './supplemental'
import type { Character, ContentEntry } from './types'

const equipmentNames = new WeakMap<ContentEntry[], Map<string, ContentEntry[]>>()
const augmentationEntries = new WeakMap<ContentEntry[], Map<string, ContentEntry | undefined>>()
const automaticItems = new WeakMap<ContentEntry[], Map<string, ContentEntry | undefined>>()

function automaticItem(entries: ContentEntry[], name: string) {
  let matches = automaticItems.get(entries)
  if (!matches) {
    matches = new Map()
    automaticItems.set(entries, matches)
  }
  if (matches.has(name)) return matches.get(name)
  const entry = entries.find(candidate => candidate.kind === 'item' && candidate.name === name && !candidate.deleted)
  if (matches.size < 256) matches.set(name, entry)
  return entry
}

function augmentationEntry(entries: ContentEntry[], id: string) {
  let matches = augmentationEntries.get(entries)
  if (!matches) {
    matches = new Map()
    augmentationEntries.set(entries, matches)
  }
  if (matches.has(id)) return matches.get(id)
  const entry = entries.find(candidate => candidate.id === id && !candidate.deleted)
  if (matches.size < 256) matches.set(id, entry)
  return entry
}

function equipmentByName(entries: ContentEntry[]) {
  let names = equipmentNames.get(entries)
  if (!names) {
    names = new Map()
    for (const entry of entries) {
      if (entry.deleted || !['item', 'weapon', 'armor', 'shield'].includes(entry.kind)) continue
      const matches = names.get(entry.name) ?? []
      matches.push(entry)
      names.set(entry.name, matches)
    }
    equipmentNames.set(entries, names)
  }
  return names
}

export function carriedBulk(c: Character, entries: ContentEntry[]) {
  let tenths = 0
  let unknown = false
  const carriedArmorBulk = (bulk: unknown) => {
    if (bulk === 0.1 || typeof bulk === 'string' && /^l$/i.test(bulk.trim())) return 1
    if (typeof bulk === 'number') return bulk + 1
    if (typeof bulk === 'string' && /^\d+(?:\.\d+)?$/.test(bulk.trim())) return Number(bulk) + 1
    return bulk
  }
  const add = (entry: ContentEntry | undefined, quantity = 1, override?: unknown) => {
    if (quantity <= 0) return
    const raw = override ?? entry?.data.bulk
    const value = typeof raw === 'number' ? raw : typeof raw === 'string' && /^l$/i.test(raw.trim()) ? 0.1
      : typeof raw === 'string' && /^\d+(?:\.\d+)?$/.test(raw.trim()) ? Number(raw) : undefined
    if (value === undefined || !Number.isFinite(value) || value < 0) { unknown = true; return }
    const per = /price for\s+(\d+)/i.exec(entry?.description ?? '')?.[1]
    if (entry?.kind === 'weapon' && entry.data.weapon_category === 'Ammunition' && !per) unknown = true
    tenths += Math.round(value * 10) * (per ? Math.ceil(quantity / Number(per)) : quantity)
    if (/\b(?:bulk|weight).{0,80}(?:don't|doesn't|does not|do not) count\b/i.test(entry?.description ?? '')) unknown = true
  }
  const equipment = c.equipment.length ? equipmentByName(entries) : undefined
  for (const item of c.equipment) {
    const matches = equipment?.get(item.name) ?? []
    const inSystem = (candidate: ContentEntry) => candidate.systems.some(system => c.systems.includes(system))
    const entry = matches.find(candidate => candidate.kind === 'item' && inSystem(candidate))
      ?? matches.find(candidate => candidate.kind !== 'item' && inSystem(candidate))
    const quantity = item.qty - (activeFeatsNamed(c, 'Interdimensional Cheek Portal').length ? item.cheekQty ?? 0 : 0)
    if (entry?.kind === 'armor' && c.systems.includes('pf2e')) {
      const armor = !c.armors ? ownedArmors(c, entries).find(owned => owned.name === item.name) : undefined
      add(entry, quantity, !armor?.worn ? carriedArmorBulk(entry.data.bulk) : undefined)
    } else add(entry, quantity)
  }
  for (const weapon of c.weapons ?? []) {
    const entry = weaponEntry(entries, weapon.name, weapon.id)
    if (weapon.attachedTo) { unknown = true; continue }
    if (weaponCategory(entry) === 'Unarmed' || weapon.id.startsWith('sf2e:solarian:')
      || weapon.id === HAFT_STRIKER_WEAPON.id || weapon.id === OVERSIZED_THROW.id
      || isLockedWeapon(c, weapon.name, entries, weapon.id) && !isGrantedDwarfClanWeapon(c, entries, weapon)) continue
    if (weapon.cheekStored && activeFeatsNamed(c, 'Interdimensional Cheek Portal').length) continue
    add(entry, weaponStackQuantity(weapon))
    if (weapon.attachedWeapon) {
      const attachment = weaponEntry(entries, weapon.attachedWeapon)
      const fallback = ATTACHED_WEAPONS.find(candidate => candidate.name === weapon.attachedWeapon)
      add(attachment ?? fallback, 1, attachment?.data.bulk ?? fallback?.data.bulk)
    }
  }
  for (const armor of ownedArmors(c, entries)) {
    if (!c.armors && armor.id.startsWith('eq-')) continue
    const entry = armorEntry(c, entries, armor.name, armor.id)
    const bulk = entry && armorBulk(c, entry, armor.worn)
    add(entry, 1, c.systems.includes('pf2e') && !armor.worn ? carriedArmorBulk(bulk) : bulk)
  }
  if (c.shield) add(shieldEntry(entries, c.shield.name))
  const backpack = automaticBackpack(c, entries)
  if (backpack && automaticBackpackIndex(c, entries) < 0)
    add(automaticItem(entries, backpack))
  for (const item of automaticSkillItems(c, entries)) if (item.index < 0) add(item.entry)
  if (effectiveHandwraps(c, entries)) add(automaticItem(entries, 'Handwraps of Mighty Blows'))
  if (companionEmpathyBracelets(c, entries).length) unknown = true
  if (c.shield?.attachedWeapon) unknown = true
  for (const augmentation of c.augmentations ?? [])
    add(augmentationEntry(entries, augmentation.entryId))
  const crafted = Object.values(c.dailyItemPreparations ?? {}).flat().filter(item => item && item.remaining > 0)
  if (crafted.length) {
    const byId = new Map(entries.map(entry => [entry.id, entry]))
    for (const item of crafted) if (item) add(byId.get(item.entryId), item.remaining, item.rank ? 0.1 : undefined)
  }
  tenths += (c.scrollAdeptPreparations ?? []).filter(scroll => scroll && !scroll.used).length
  tenths += Object.values(c.viperSpellGems ?? {}).filter(gem => !gem.used).length
  return { bulk: unknown ? undefined : Math.floor(tenths / 10), maximum: bulkLimits(c, entries).maximum }
}
