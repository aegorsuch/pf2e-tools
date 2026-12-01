import type { ContentEntry, OwnedWeapon, WeaponMode } from './types.ts'

export function isWeaponMode(value: unknown): value is WeaponMode {
  return !!value && typeof value === 'object' && 'id' in value && typeof value.id === 'string'
    && 'damageType' in value && typeof value.damageType === 'string'
    && 'traits' in value && Array.isArray(value.traits) && value.traits.every(trait => typeof trait === 'string')
}

export function parseWeaponModes(markdown: string): WeaponMode[] {
  const types: Record<string, string> = {
    A: 'acid', B: 'bludgeoning', C: 'cold', E: 'electricity', F: 'fire', P: 'piercing',
    S: 'slashing', SO: 'sonic', V: 'void', VI: 'vitality', SP: 'spirit',
  }
  return [...markdown.matchAll(/<title\b[^>]*>\s*Mode\s+(\d+)\s*<\/title>([\s\S]*?)(?=<title\b|$)/gi)].flatMap(match => {
    const type = /\*\*Damage\*\*\s*\d+d\d+\s+([A-Za-z]+)/i.exec(match[2])?.[1]?.toUpperCase()
    const traits = /<traits\b[^>]*>([\s\S]*?)<\/traits>/i.exec(match[2])?.[1]
    if (!type || !types[type] || !traits) return []
    return [{ id: `mode-${match[1]}`, damageType: types[type],
      traits: [...traits.matchAll(/<trait\b[^>]*\blabel="([^"]+)"/gi)].map(trait => trait[1].replace(/\b1d(\d+)/i, 'd$1')) }]
  })
}

export function modularDamageModes(entry?: ContentEntry): WeaponMode[] {
  if (!entry || entry.weaponModes?.length) return []
  const modular = entry.traits.find(trait => /^modular\b/i.test(trait.trim()))
  if (!modular) return []
  if (/^switchscythe$/i.test(entry.name)) return [
    { id: 'modular-piercing', damageType: 'piercing', traits: ['Grapple'] },
    { id: 'modular-slashing', damageType: 'slashing', traits: ['Sweep'] },
  ]
  const parameter = modular.replace(/^modular\b/i, '').trim().replace(/^\((.*)\)$/, '$1')
  const types = parameter
    ? parameter.split(/\s*(?:,|\/|\bor\b)\s*/i).filter(Boolean)
    : entry.data.modular_damage_types || /\bmodular$/i.test(String(entry.data.damage ?? '').trim())
      ? String(entry.data.modular_damage_types ?? entry.data.damage_type ?? '').split(/\s*,\s*/) : []
  const names: Record<string, string> = { b: 'bludgeoning', p: 'piercing', s: 'slashing',
    bludgeoning: 'bludgeoning', piercing: 'piercing', slashing: 'slashing' }
  const damageTypes = types.map(type => names[type.trim().toLowerCase()])
  if (damageTypes.some(type => !type)) return []
  const unique = [...new Set(damageTypes)]
  if (unique.length < 2) return []
  const base = /(?:^|\s)(bludgeoning|piercing|slashing|b|p|s)$/i.exec(String(entry.data.damage ?? '').trim())?.[1]
  const primary = base && names[base.toLowerCase()]
  if (!entry.data.modular_damage_types && primary && unique.includes(primary)) {
    unique.splice(unique.indexOf(primary), 1)
    unique.unshift(primary)
  }
  return unique.map(damageType => ({ id: `modular-${damageType}`, damageType, traits: [] }))
}

export function weaponWithModularDamage(weapon: OwnedWeapon, entry?: ContentEntry) {
  const modes = modularDamageModes(entry)
  if (!entry || !modes.length) return entry
  const selected = weaponWithMode(weapon, { ...entry, weaponModes: modes })
  return selected && { ...selected, weaponModes: entry.weaponModes,
    data: { ...selected.data, modular_damage_types: modes.map(mode => mode.damageType).join(', ') } }
}

export function weaponWithMode(weapon: OwnedWeapon, entry?: ContentEntry) {
  const modes = entry?.weaponModes
  if (!entry || !modes?.length) return entry
  const selected = modes.find(mode => mode.id === weapon.weaponMode) ?? modes[0]
  const key = (trait: string) => trait.toLowerCase().replace(/\s*[[(][^\])]*[\])]\s*$/, '').replace(/\s+(?:d\d+|\+\d+)$/, '')
  const display = (trait: string) => trait.replace(/^[a-z]/, letter => letter.toUpperCase())
    .replace(/\s*\[([^\]]+)\]$/, (_, value: string) => ` (${value.replace(/\b[a-z]/g, letter => letter.toUpperCase())})`)
  const conditional = new Set(modes.flatMap(mode => mode.traits).map(key)
    .filter(trait => !modes.every(mode => mode.traits.some(value => key(value) === trait))))
  const traits = entry.traits.filter(trait => !conditional.has(key(trait)))
  for (const trait of selected.traits) {
    if (!traits.some(value => key(value) === key(trait))) traits.push(display(trait))
  }
  return { ...entry, traits, data: { ...entry.data,
    damage: String(entry.data.damage ?? '').replace(/(\d+d\d+)\s*[A-Za-z]+/, `$1 ${selected.damageType}`),
    damage_type: selected.damageType,
  } }
}
