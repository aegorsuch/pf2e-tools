import { useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import { additionalArmorActive, restoreArmorEquipment } from './additionalArmor'
import { activeBattleForm, equippedHands, giantStatureSize, isFeatEffectActive, totalHandCapacity, weaponEntry, weaponHeld, withoutBattleForm } from './builder'
import { NamedArmorAbilities } from './NamedArmorAbilities'
import { namedArmorAbilities } from './namedArmor'
import { ActionIcon } from './ActionIcon'
import { DamageRoll, type Damage } from './SpellDamage'
import type { Character, ContentEntry, OwnedArmor } from './types'

const VICTORIES = [
  ['mental', 'Aberration or Fey: mental'], ['good', 'Celestial: good (legacy)'], ['poison', 'Construct: poison'],
  ['evil', 'Fiend: evil (legacy)'], ['precision', 'Ooze: precision'], ['void', 'Undead: void'],
  ...['acid', 'cold', 'electricity', 'fire', 'force', 'sonic', 'vitality', 'void']
    .map(type => [type, `Dragon or Elemental with matching trait: ${type}`]),
]
const DRAGON_BREATH: Record<string, { type: string; save: string }> = {
  Arcane: { type: 'force', save: 'Reflex' }, Divine: { type: 'spirit', save: 'Reflex' },
  Occult: { type: 'mental', save: 'Will' }, Primal: { type: 'poison', save: 'Fortitude' },
}
const TOGGLES = new Set(['Blast Suit', 'Containment Contraption', 'Deep Sea Plate', "Autumn's Embrace",
  "Faerie Queen's Bower", 'Canopy Bulwark', 'Living Leaf Weave', 'Powered Full Plate', 'Tideplate',
  'Glorious Plate', "Hero's Plate", "Greater Hero's Plate", 'Tales in Timber', 'Tales in Timber (Greater)', 'Tales in Timber (Major)',
  "Leopard's Armor", 'Holy Chain', 'Mamlambo Scale', 'Thunder Mail', 'Command Cuirass', 'Bone Dreadnought Plate'])

export function SpecificArmorAbilities({ entry, armor, c, entries, save, update }: {
  entry: ContentEntry; armor: OwnedArmor; c: Character; entries: ContentEntry[]
  save: (patch: Partial<Character>) => void; update: (patch: Partial<OwnedArmor>) => void
}) {
  const [fuelChoice, setFuelChoice] = useState('')
  const [storedChoice, setStoredChoice] = useState('')
  const [victoryChoice, setVictoryChoice] = useState('')
  const [victoryLevel, setVictoryLevel] = useState('')
  const [victoryIndex, setVictoryIndex] = useState(0)
  const [, refreshClock] = useState(0)
  useEffect(() => {
    const remaining = (armor.namedArmorRetrieveAfter ?? 0) - Date.now()
    if (remaining <= 0) return
    const timer = setTimeout(() => refreshClock(value => value + 1), remaining + 1)
    return () => clearTimeout(timer)
  }, [armor.namedArmorRetrieveAfter])
  const source = String(entry.data.named_armor_source)
  const used = armor.namedArmorUsed ?? []
  const active = armor.namedArmorActive ?? []
  const abilities = namedArmorAbilities(entry).filter(ability => !['Summary', 'Senses'].includes(ability.name))
  const activations: NonNullable<ComponentProps<typeof NamedArmorAbilities>['activations']> = {}
  const uses: Record<string, ReactNode> = {}
  const damageRolls: NonNullable<ComponentProps<typeof NamedArmorAbilities>['damageRolls']> = {}
  const isFuel = source === 'Powered Full Plate' || source === 'Living Leaf Weave' || source === 'Bone Dreadnought Plate'
  const victory = source === 'Victory Plate'
  const stored = armor.namedArmorStored ?? []
  const patchArmor = (patch: Partial<OwnedArmor>, extra: Partial<Character> = {}) =>
    save({ ...extra, armors: (c.armors ?? []).map(item => item.id === armor.id ? { ...item, ...patch } : item) })
  const isSpent = (name: string, usageKey?: string) =>
    usageKey ? !!c.itemSpellUses?.[usageKey]?.includes(0) : used.includes(name)
  const toggle = (name: string, limited: boolean, persistent: boolean, usageKey?: string) => {
    const enabled = additionalArmorActive(armor, name)
    if (source === 'Bone Dreadnought Plate' && enabled) return
    if (!enabled && (!armor.worn || limited && isSpent(name, usageKey) || isFuel && !armor.namedArmorFuel
      || source === 'Energizing Lattice' && !active.includes('Energized')
      || source === 'Mail of Luck' && used.includes('Gemstone depleted')
      || source === 'Black Hole Armor' && name === 'Activation 2' && (armor.namedArmorProjectiles ?? 0) < 6)) return
    patchArmor({
      namedArmorActive: source === 'Energizing Lattice' ? active.filter(value => value !== 'Energized')
        : enabled ? active.filter(value => value !== name) : persistent ? [...new Set([...active, name])] : active,
      ...(limited && !enabled && !usageKey ? { namedArmorUsed: [...new Set([...used, name,
        ...(source === 'Mail of Luck' ? ['Gemstone depleted'] : [])])] } : {}),
      ...(isFuel && !enabled ? { namedArmorFuel: undefined, namedArmorFuelBonus: armor.namedArmorFuel!.bonus } : {}),
      ...(source === 'Bone Dreadnought Plate' && !enabled ? { namedArmorDuration: 20 } : {}),
      ...(source === 'Black Hole Armor' && name === 'Activation 2' ? { namedArmorProjectiles: 0 } : {}),
    }, limited && !enabled && usageKey ? { itemSpellUses: { ...c.itemSpellUses, [usageKey]: [0] } } : {})
  }
  for (const [index, ability] of abilities.entries()) {
    if (source === 'Vernai Shell' || victory) continue
    const limited = ability.paragraphs.some(paragraph => /\bFrequency\b/.test(paragraph))
    const persistent = (TOGGLES.has(source) && !(source === "Faerie Queen's Bower" && ability.name === 'Activation 2'))
      || source === 'Chained Mist' || source === 'Balloon Padding' || source === 'Fungal Armor'
      || source === 'Wisp Chain'
      || source === 'Ouroboros Buckles' && ability.name === 'Activation 1'
      || source === 'Life-Saver Mail' && ability.name === 'Shielding Light'
    const usageKey = ability.paragraphs.some(paragraph => /\b(?:cast|casts|targeted with|affected by two spells)\b/i.test(paragraph))
      ? JSON.stringify([entry.id, 'activation', index + 1]) : undefined
    const spent = isSpent(ability.name, usageKey)
    const enabled = additionalArmorActive(armor, ability.name)
    activations[ability.name] = {
      label: `${enabled ? 'End' : 'Activate'} ${ability.name}: ${entry.name}`, active: enabled,
      disabled: source === 'Bone Dreadnought Plate' && enabled || !enabled && (!armor.worn || limited && spent || isFuel && !armor.namedArmorFuel
        || source === 'Energizing Lattice' && !active.includes('Energized')
        || source === 'Mail of Luck' && used.includes('Gemstone depleted')
        || source === 'Black Hole Armor' && ability.name === 'Activation 2' && (armor.namedArmorProjectiles ?? 0) < 6),
      toggle: () => toggle(ability.name, limited, persistent, usageKey),
    }
    if (limited) uses[ability.name] = <span className="focus-tracker" role="group"
      aria-label={`${spent ? 0 : 1} of 1 ${ability.name} uses remaining`}
      onClick={event => event.stopPropagation()}>
      <button type="button" className="focus-point" aria-pressed={!spent}
        aria-label={`${spent ? 'Restore' : 'Spend'} ${ability.name} use: ${entry.name}`}
        onClick={() => usageKey
          ? save({ itemSpellUses: { ...c.itemSpellUses, [usageKey]: spent ? [] : [0] } })
          : update({ namedArmorUsed: spent ? used.filter(name => name !== ability.name) : [...used, ability.name] })} />
    </span>
  }
  if (source === 'Mail of Luck') uses['Activation 1'] = <span onClick={event => event.stopPropagation()}>
    {uses['Activation 1']}
    {used.includes('Gemstone depleted') && <button type="button" onClick={event => {
      event.preventDefault()
      update({ namedArmorUsed: used.filter(name => name !== 'Gemstone depleted') })
    }}>Restore gemstone</button>}
  </span>
  const damage = (ability: string, value: Damage) => {
    damageRolls[ability] = { name: ability, damage: value, disabled: !armor.worn, toggleResult: true, showNote: true }
  }
  if (source === 'Alkenstar Phalanx') damage('Phalanx', { label: 'Damage', dice: 6, sides: 10, type: 'slashing', note: 'DC 32 basic Fortitude save' })
  if (source === 'Mantis Plate') damage('Mandible Vambraces', { label: 'Additional damage', dice: 6, sides: 6, type: 'piercing', note: 'On a successful melee Strike; DC 30 basic Reflex save' })
  if (source === 'Dragonplate') {
    const breath = DRAGON_BREATH[String(entry.data.named_armor_dragon_tradition)]
    if (breath) damageRolls['Dragon Breath'] = { name: 'Dragon Breath',
      damage: { label: 'Damage', dice: 14, sides: 6, type: breath.type }, disabled: !armor.worn,
      toggleResult: true, showFormula: true, resultOnButton: true, omitDamageLabel: true, hideTitle: true }
  }
  if (source === 'Gleaming Cuirass') uses['Face Me'] = <span className="row" onClick={event => event.stopPropagation()}>
    {uses['Face Me']}
    {[3, 6, 12].map(dice => <DamageRoll key={dice} name={`Face Me (${dice}d8)`} damage={{
      label: 'Damage', dice, sides: 8, type: 'mental', note: 'DC 31 Will; success 3d8, failure 6d8, critical failure 12d8',
    }} disabled={!armor.worn} toggleResult />)}
  </span>
  if (source === 'Tideplate') damage('Submerge', { label: 'Expulsion damage', dice: 10, sides: 6, type: '', note: 'Only if water is electrified, destroyed, or dried; control water expels without damage' })
  if (source === 'Rusting Carapace') {
    damage('Activation 1', { label: 'Creature or hazard damage', dice: 8, sides: 6, type: '', note: 'DC 24 basic Fortitude; 2d6 persistent damage on failure' })
    uses['Activation 1'] = <span onClick={event => event.stopPropagation()}>{uses['Activation 1']}
      <DamageRoll name="Rusting Carapace item" damage={{ label: 'Item damage', dice: 2, sides: 6, type: '',
        note: 'DC 24 basic Reflex for held or worn items; 1d6 persistent damage on failure' }}
        disabled={!armor.worn} toggleResult showFormula />
    </span>
  }
  if (source === "Linnorm's Sankeit") {
    damage('Activation 1', { label: 'Breath damage', dice: 17, sides: 6, type: 'electricity', note: 'DC 38 basic Reflex; 60-foot cone' })
    damage('Activation 2', { label: 'Spine damage', dice: 4, sides: 6, type: 'piercing' })
    uses['Activation 1'] = <span onClick={event => event.stopPropagation()}>{uses['Activation 1']}
      <DamageRoll name="Linnorm mist" damage={{ label: 'Mist damage', dice: 5, sides: 6, type: 'electricity',
        note: 'DC 38 basic Reflex when ending a turn in the mist' }} disabled={!armor.worn} toggleResult showFormula />
    </span>
  }
  if (source === 'Ouroboros Buckles') {
    damage('Activation 2', { label: 'Acid damage', dice: 5, sides: 6, type: 'acid', note: 'DC 41 basic Reflex' })
    const swarm = additionalArmorActive(armor, 'Snake Swarm')
    uses['Activation 1'] = <span onClick={event => event.stopPropagation()}>{uses['Activation 1']}
      <button type="button" aria-label={`${swarm ? 'End' : 'Enter'} Snake Swarm: ${entry.name}`}
        aria-pressed={swarm} disabled={!swarm && (!additionalArmorActive(armor, 'Activation 1')
          || !!activeBattleForm(c, entries) || !!giantStatureSize(c, entries) || isFeatEffectActive(c, 'Verdant Metamorphosis'))}
        onClick={event => {
          event.preventDefault()
          const normal = withoutBattleForm(c)
          patchArmor({ namedArmorActive: swarm ? active.filter(value => value !== 'Snake Swarm') : [...active, 'Snake Swarm'] },
            swarm ? {} : { activeSpells: normal.activeSpells, animalRageForm: false, dragonTransformation: undefined,
              giantStature: undefined, activeFeatEffects: c.activeFeatEffects?.filter(effect => effect !== 'Verdant Metamorphosis') })
        }}>Snake Swarm</button>
      {swarm && <DamageRoll name="Swarming Bites" actions="Single Action"
        damage={{ label: 'Damage', dice: 4, sides: 4, type: 'piercing',
          additional: { dice: 2, sides: 6, type: 'poison' }, note: 'DC 41 basic Reflex; creatures in your space' }}
        toggleResult showFormula showNote />}
    </span>
  }
  if (source === 'Black Hole Armor') damage('Activation 2', { label: 'Damage', dice: 10, sides: 8,
    type: 'piercing', note: 'DC 35 Reflex; 10-foot burst within 120 feet' })
  if (source === 'Fungal Armor') damage('Activation 1', { label: 'Spores damage', dice: 6, sides: 8, type: 'poison', note: 'DC 35 basic Fortitude' })
  if (source === 'Hodag Leather') damage('Hodag Toss', { label: 'Collision damage', dice: 1, sides: 6, type: 'bludgeoning' })
  if (source === 'Locust Leather') damage('Poison Fumes', { label: 'Damage', dice: 5, sides: 6, type: 'poison', note: 'DC 24 basic Fortitude' })
  if (source === 'Wasp Guard') damage('Activation 1', { label: 'Persistent damage', dice: 1, sides: 8, type: 'persistent poison' })
  if (source === 'Wisp Chain') {
    const level = entry.level
    damage('Slicing Links', { label: 'Damage', dice: level >= 19 ? 16 : level >= 15 ? 12 : level >= 12 ? 9 : 6,
      sides: 6, type: 'slashing', note: `DC ${level >= 19 ? 41 : level >= 15 ? 34 : level >= 12 ? 29 : 25} basic Fortitude` })
  }
  if (source === 'Energizing Lattice') damage('Activation 1', { label: 'Additional damage', dice: 6, sides: 6, type: 'force',
    note: 'After fortification negates a critical hit; half damage on a failed Strike.' })
  if (source === 'Mitigation Mail') {
    const level = entry.level
    damage('Salve', { label: 'Healing', dice: level >= 17 ? 11 : level >= 13 ? 8 : 5, sides: 10,
      bonus: level >= 17 ? 20 : level >= 13 ? 15 : 10, type: 'HP' })
  }
  if (source === 'Reactive Mail') {
    const level = entry.level
    damage('Quick Spike', { label: 'Damage', dice: level >= 17 ? 7 : level >= 11 ? 5 : 2, sides: 8,
      type: 'piercing', note: `DC ${level >= 17 ? 36 : level >= 11 ? 28 : 20} basic Reflex save` })
  }
  if (source === 'Thunder Mail') {
    damage('Call Down Lightning', { label: 'Damage', dice: 6, sides: 6, type: 'electricity', note: '10-foot emanation' })
    uses['Call Down Lightning'] = <span onClick={event => event.stopPropagation()}>{uses['Call Down Lightning']}
      <DamageRoll name="Thunder Mail retaliation" damage={{ label: 'Damage', dice: 1, sides: 8, type: 'electricity' }}
        disabled={!armor.worn || !additionalArmorActive(armor, 'Call Down Lightning')} toggleResult showFormula />
    </span>
  }
  const fuels = isFuel ? c.equipment.flatMap((item, index) => {
    if (item.qty <= 0 || !(source === 'Powered Full Plate' ? /^Bottled Lightning(?: \(|$)/
      : source === 'Bone Dreadnought Plate' ? /^Lodestone Bomb(?: \(Greater\))?$/
      : /^Elixir of Life(?: \(|$)/).test(item.name)) return []
    const bonus = source === 'Powered Full Plate' ? /\(Major\)/.test(item.name) ? 3 : /\(Greater\)/.test(item.name) ? 2 : /\(Moderate\)/.test(item.name) ? 1 : 0
      : source === 'Bone Dreadnought Plate' ? /\(Greater\)/.test(item.name) ? 3 : 2
      : /\(True\)/.test(item.name) ? 4 : /\(Major\)/.test(item.name) ? 3 : /\((?:Moderate|Greater)\)/.test(item.name) ? 2 : 1
    return [{ index, item, bonus }]
  }) : []
  const storable = source === 'Vernai Shell' ? [
    ...c.equipment.flatMap((item, index) => {
      const source = entries.find(entry => entry.kind === 'item' && !entry.deleted && entry.name === item.name)
        ?? weaponEntry(entries, item.name)
      const bulk = source?.data.bulk
      return item.qty > 0 && !c.weapons?.some(weapon => weapon.name === item.name) && bulk !== undefined
        && (bulk === 'L' || bulk === '-' || Number.isFinite(Number(bulk)) && Number(bulk) <= 1)
        && !source?.traits.some(trait => trait.toLowerCase() === 'extradimensional')
        ? [{ key: `equipment:${index}`, label: item.name, store: () => patchArmor({
          namedArmorStored: [...stored, { kind: 'equipment', item: { ...item, qty: 1 } }],
        }, { equipment: c.equipment.map((item, i) => i === index ? { ...item, qty: item.qty - 1 } : item).filter(item => item.qty > 0) }) }] : []
    }),
    ...(c.weapons ?? []).flatMap(item => {
      const source = weaponEntry(entries, item.name, item.id)
      const bulk = source?.data.bulk
      return weaponHeld(c, entries, item) && bulk !== undefined
        && (bulk === 'L' || bulk === '-' || Number.isFinite(Number(bulk)) && Number(bulk) <= 1)
        ? [{ key: `weapon:${item.id}`, label: item.name, store: () => patchArmor({
          namedArmorStored: [...stored, { kind: 'weapon', item }],
        }, { weapons: c.weapons?.filter(weapon => weapon.id !== item.id) }) }] : []
    }),
  ] : []
  const canRetrieve = (item: typeof stored[number]) =>
    armor.worn && Date.now() >= (armor.namedArmorRetrieveAfter ?? 0)
      && equippedHands(c, entries) < totalHandCapacity(c)
      && (item.kind !== 'weapon' || equippedHands({ ...c, weapons: [...c.weapons ?? [], item.item] }, entries) <= totalHandCapacity(c))
  const retrieve = (index: number) => {
    const item = stored[index]
    if (!item || !canRetrieve(item)) return
    patchArmor({ namedArmorStored: stored.filter((_, i) => i !== index), namedArmorRetrieveAfter: Date.now() + 60_000 },
      item.kind === 'weapon' ? { weapons: [...c.weapons ?? [], item.item] }
        : { equipment: restoreArmorEquipment(c.equipment, item.item) })
  }
  return <div className="col">
    <NamedArmorAbilities entry={entry} inlineSummary activations={activations} uses={uses} damageRolls={damageRolls}
      hideDetailsFor={source === 'Dragonplate' ? ['Dragon Breath'] : undefined}
      hideActionIconFor={source === 'Dragonplate' ? ['Dragon Breath'] : undefined}
      abilityLabels={source === 'Dragonplate' && DRAGON_BREATH[String(entry.data.named_armor_dragon_tradition)]
        ? { 'Dragon Breath': `Dragon Breath (DC 36 basic ${DRAGON_BREATH[String(entry.data.named_armor_dragon_tradition)].save}, 15-foot Cone)` }
        : undefined} />
    {source === 'Life-Saver Mail' && <label><input type="checkbox" aria-label="Life-Saver light active"
      disabled={!armor.worn} checked={!active.includes('Light Suppressed')}
      onChange={event => update({ namedArmorActive: event.target.checked
        ? active.filter(name => name !== 'Light Suppressed') : [...active, 'Light Suppressed'] })} /> Light</label>}
    {source === 'Armor of the Holy Warrior' && <DamageRoll name="Holy Warrior retaliation"
      damage={{ label: 'Damage', dice: 1, sides: 6, type: 'vitality', note: 'When an undead critically fails an unarmed attack against you' }}
      disabled={!armor.worn} toggleResult showFormula showNote />}
    {isFuel && <div className="row">
      {armor.namedArmorFuel ? <span>{armor.namedArmorFuel.name} loaded</span> : <>
        <label>Fuel <select aria-label={`Fuel: ${entry.name}`} value={fuelChoice} onChange={event => setFuelChoice(event.target.value)}>
          <option value="">Choose {source === 'Powered Full Plate' ? 'bottled lightning' : source === 'Bone Dreadnought Plate' ? 'lodestone bomb' : 'elixir of life'}</option>
          {fuels.map(fuel => <option value={fuel.index} key={fuel.index}>{fuel.item.name}</option>)}
        </select></label>
        <button type="button" disabled={!fuels.some(fuel => String(fuel.index) === fuelChoice)}
          onClick={() => {
            const fuel = fuels.find(fuel => String(fuel.index) === fuelChoice)
            if (!fuel) return
            patchArmor({ namedArmorFuel: { name: fuel.item.name, bonus: fuel.bonus, item: { ...fuel.item, qty: 1 } } }, {
              equipment: c.equipment.map((item, index) => index === fuel.index ? { ...item, qty: item.qty - 1 } : item).filter(item => item.qty > 0),
            })
            setFuelChoice('')
          }}>Install fuel (3 Interact)</button>
      </>}
    </div>}
    {source === 'Bone Dreadnought Plate' && additionalArmorActive(armor, 'Activation 1') && <label>Minutes remaining
      <input type="number" min={0} max={20} step={1} aria-label="Bone Dreadnought minutes remaining"
        value={armor.namedArmorDuration ?? 20} onChange={event => {
          const minutes = Math.min(20, Math.max(0, Math.trunc(Number(event.target.value))))
          update({ namedArmorDuration: minutes, ...(!minutes ? {
            namedArmorActive: active.filter(name => name !== 'Activation 1'), namedArmorFuelBonus: undefined,
          } : {}) })
        }} />
    </label>}
    {source === 'Black Hole Armor' && <label>Absorbed projectiles
      <input type="number" min={0} step={1} aria-label="Black Hole absorbed projectiles"
        value={armor.namedArmorProjectiles ?? 0} onChange={event =>
          update({ namedArmorProjectiles: Math.max(0, Math.trunc(Number(event.target.value))) })} />
    </label>}
    {source === 'Forgotten Shell' && <label><input type="checkbox" checked={active.includes('Welded')}
      aria-label="Forgotten Shell welded shut" onChange={event => update({
        namedArmorActive: event.target.checked ? [...active, 'Welded'] : active.filter(name => name !== 'Welded'),
      })} /> Welded shut</label>}
    {source === 'Impenetrable Scale' && <label>Violet scales <input type="number" min={0} max={8} step={1}
      aria-label="Violet scales" value={armor.namedArmorVioletScales ?? 0}
      onChange={event => update({ namedArmorVioletScales: Math.min(8, Math.max(0, Math.trunc(Number(event.target.value)))) })} /></label>}
    {source === 'Energizing Lattice' && <label><input type="checkbox" aria-label="Energizing Lattice glowing"
      disabled={!armor.worn} checked={additionalArmorActive(armor, 'Energized')}
      onChange={event => update({ namedArmorActive: event.target.checked
        ? [...new Set([...active, 'Energized'])] : active.filter(name => name !== 'Energized') })} /> Glowing</label>}
    {source === 'Juggernaut Plate' && <label>Ram distance (feet) <input type="number" min={0} max={60} step={5}
      aria-label="Ram distance" value={armor.namedArmorRamDistance ?? 0}
      onChange={event => update({ namedArmorRamDistance: Math.min(60, Math.max(0, Number(event.target.value))) })} />
      <span>{armor.namedArmorRamDistance ?? 0} bludgeoning to creature (DC 39 basic Fortitude); {2 * (armor.namedArmorRamDistance ?? 0)} to object or structure</span>
    </label>}
    {victory && <div className="col">
      <div className="row">
        <label>Defeated creature level <input type="number" min={-1} max={30} aria-label="Defeated creature level"
          value={victoryLevel} onChange={event => setVictoryLevel(event.target.value)} /></label>
        <label>Victory <select aria-label="Record victory damage type" value={victoryChoice} onChange={event => setVictoryChoice(event.target.value)}>
          <option value="">Choose qualifying creature</option>
          {VICTORIES.map(([type, label]) => <option value={type} key={label}>{label}</option>)}
        </select></label>
        <button type="button" disabled={!armor.worn || !victoryChoice || !victoryLevel
          || Number(victoryLevel) < Math.max(Number(entry.data.named_armor_tier_level ?? entry.level),
            armor.potency >= 3 ? 18 : armor.potency >= 2 ? 11 : 0,
            armor.resilient >= 3 ? 20 : armor.resilient >= 2 ? 14 : armor.resilient >= 1 ? 8 : 0)}
          onClick={() => {
            const victories = [...armor.namedArmorVictories ?? []]
            if (victories.length < 4) victories.push(victoryChoice)
            else victories[victoryIndex] = victoryChoice
            update({ namedArmorVictories: victories })
          }}><ActionIcon actions="Reaction" /> Record victory</button>
      </div>
      <div className="row">
        <select aria-label="Recorded victory" value={victoryIndex} onChange={event => setVictoryIndex(Number(event.target.value))}>
          {(armor.namedArmorVictories ?? []).map((type, index) => <option value={index} key={index}>{index + 1}: {type}</option>)}
        </select>
        <button type="button" disabled={!armor.worn || !(armor.namedArmorVictories ?? [])[victoryIndex] || used.includes('Activation 2')}
          onClick={() => {
            const selected = armor.namedArmorVictories?.[victoryIndex]
            if (!selected) return
            update({ namedArmorResistance: selected, namedArmorActive: [...new Set([...active, 'Activation 2'])],
              namedArmorUsed: [...new Set([...used, 'Activation 2'])],
              namedArmorVictories: armor.namedArmorVictories?.filter((_, index) => index !== victoryIndex) })
            setVictoryIndex(0)
          }}><ActionIcon actions="Two Actions" /> Recall victory</button>
        {additionalArmorActive(armor, 'Activation 2') && <button type="button" onClick={() =>
          update({ namedArmorActive: active.filter(name => name !== 'Activation 2'), namedArmorResistance: undefined })}>End victory resistance</button>}
        {used.includes('Activation 2') && <button type="button" onClick={() =>
          update({ namedArmorUsed: used.filter(name => name !== 'Activation 2') })}>
          Reset {Number(entry.data.named_armor_tier_level ?? entry.level) >= 15 ? '1-minute' : '1-hour'} cooldown</button>}
      </div>
    </div>}
    {source === 'Vernai Shell' && <div className="col">
      <div className="row">
        <select aria-label="Vernai glove item" value={storedChoice} onChange={event => setStoredChoice(event.target.value)}>
          <option value="">Choose held item</option>
          {storable.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}
        </select>
        <button type="button" disabled={!armor.worn || stored.length >= 2 || !storable.some(item => item.key === storedChoice)}
          onClick={() => { storable.find(item => item.key === storedChoice)?.store(); setStoredChoice('') }}>
          <ActionIcon actions="Single Action" /> Store item</button>
      </div>
      {stored.map((item, index) => <div className="row" key={index}>
        <span>Glove {index + 1}: {item.item.name}</span>
        <button type="button" disabled={!canRetrieve(item)} onClick={() => retrieve(index)}>
          <ActionIcon actions="Free Action" /> Retrieve {item.item.name}</button>
      </div>)}
      {!!armor.namedArmorRetrieveAfter && <button type="button"
        onClick={() => update({ namedArmorRetrieveAfter: undefined })}>Reset 1-minute retrieval cooldown</button>}
    </div>}
  </div>
}
