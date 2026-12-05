import { DRONE_CUSTOMIZATIONS, droneCustomizationSlots, droneCustomizations, droneStats } from './drone'
import { activeFeatsNamed, featTakenLevel, ranksAt, signed, type SectionProps } from './builder'
import { confirmRemoval } from './confirmRemoval'
import { DroneEquipment } from './DroneEquipment'
import { DroneHealth } from './DroneHealth'
import { DRONE_CHASSIS, switchDroneChassis } from './droneChassis'
import { mechanicClassDC } from './mechanicRules'
import { DebilitatingExocortex } from './DebilitatingExocortex'
import { EnergyNeutralizer } from './EnergyNeutralizer'
import { setEnduringMod } from './mechanicEnduring'
import { ItemTroubleshoot } from './ItemTroubleshoot'
import type { Character, DroneCustomization, DroneCustomizationGrade } from './types'
import { Info, SourceNote } from './Info'
import { ClassChoiceSlot, type ClassChoiceRow } from './ClassChoiceSlot'

const GRADES: DroneCustomizationGrade[] = ['Commercial', 'Tactical', 'Advanced', 'Superior']

function droneSizeOptions(c: Character) {
  const slots = droneCustomizationSlots(c)
  return c.mechanicDroneChassis === 'Agile' ? ['Small', 'Medium', ...(slots?.Tactical ? ['Large'] : [])]
    : c.mechanicDroneChassis === 'Surveillance' ? ['Small', ...(slots?.Tactical ? ['Medium'] : []), ...(slots?.Advanced ? ['Large'] : [])]
      : c.mechanicDroneChassis === 'Powerful' || c.mechanicDroneChassis === 'Tank' ? ['Medium', 'Large']
        : c.mechanicDroneChassis === 'Imitator' ? ['Tiny', 'Small', 'Medium', 'Large', 'Huge', 'Gargantuan'] : []
}

export function droneBuildChoices({ c, entries, save }: SectionProps): ClassChoiceRow[] {
  const slots = droneCustomizationSlots(c)
  if (!slots) return []
  const saved = c.mechanicDroneCustomizations ?? {}
  const stats = droneStats(c, entries)
  const convertible = activeFeatsNamed(c, 'Convertible Chassis')
  const base = c.mechanicDroneBaseChassis ?? c.mechanicDroneChassis
  const alternates = DRONE_CHASSIS.filter(chassis => chassis !== base && convertible.some(feat => feat.choice === chassis))
  const configured = !!c.mechanicDroneBaseChassis || convertible.length > 0
  const active = GRADES.flatMap(grade => droneCustomizations(c, grade))
  const update = (grade: DroneCustomizationGrade, index: number, customization: DroneCustomization) => {
    const values = [...(saved[grade] ?? [])]
    while (values.length <= index) values.push({ name: '' })
    values[index] = customization
    save({ mechanicDroneCustomizations: { ...saved, [grade]: values } })
  }
  const hasPersonality = active.some(option => option.name === 'Artificial Personality' || option.name === 'Sapient')
  const sizes = droneSizeOptions(c)
  const droneSize = c.mechanicDroneSize && sizes.includes(c.mechanicDroneSize) ? c.mechanicDroneSize : undefined
  const acquired = c.subclass === 'Drone' ? 1 : Math.min(c.level,
    ...activeFeatsNamed(c, 'Exocortex Experimenter').filter(feat => feat.choice === 'Drone').map(featTakenLevel))
  const gradeLevel = (grade: DroneCustomizationGrade) => grade === 'Commercial' ? acquired
    : Math.max(acquired, Math.min(...activeFeatsNamed(c, `${grade} Drone`).map(featTakenLevel)))
  const rows: ClassChoiceRow[] = [{ key: 'drone:chassis', level: acquired, name: 'Drone chassis', control:
    <ClassChoiceSlot c={c} entries={entries} label="Drone chassis" value={base}
      options={DRONE_CHASSIS.filter(chassis => !alternates.includes(chassis))} onChange={value => {
      const chassis = DRONE_CHASSIS.find(option => option === value && !alternates.includes(option))
      if (chassis) {
        if (configured && c.mechanicDroneChassis) save({ ...switchDroneChassis(c, chassis), mechanicDroneBaseChassis: chassis })
        else save({ mechanicDroneChassis: chassis, ...(configured ? { mechanicDroneBaseChassis: chassis } : {}) })
      } else if (!value) save({ mechanicDroneChassis: undefined, mechanicDroneBaseChassis: undefined })
    }} /> }]
  if (stats) rows.push({ key: 'drone:size', level: acquired, name: 'Drone size',
    control: <ClassChoiceSlot c={c} entries={entries} label="Drone size" value={droneSize} options={sizes} onChange={value => {
        const choice = ['Tiny', 'Small', 'Medium', 'Large', 'Huge', 'Gargantuan'] as const
        const size = choice.find(option => option === value && sizes.includes(option))
        if (!value || size) save({ mechanicDroneSize: size })
      }} /> })
  if (c.mechanicDroneChassis === 'Imitator') rows.push({ key: 'drone:imitation', level: acquired, name: 'Imitated species',
    control: <div className="col">
      {(['species', 'attack', 'damageType'] as const).map(field => <label key={field}>
        {field === 'species' ? 'Imitated species' : field === 'attack' ? 'Imitated attack' : 'Attack damage type'}{' '}
        <input aria-label={field === 'species' ? 'Imitated species' : field === 'attack' ? 'Imitated attack' : 'Attack damage type'}
          value={c.mechanicDroneImitator?.[field] ?? ''} onChange={event => save({
            mechanicDroneImitator: { ...c.mechanicDroneImitator, [field]: event.target.value },
          })} />
      </label>)}
      {(['Land', 'Climb', 'Swim', 'Fly', 'Burrow'] as const).map(name => <label key={name}>
        {name} Speed{' '}<input type="number" min={0} step={5} aria-label={`Imitated ${name} Speed`}
          value={c.mechanicDroneImitator?.speed?.[name] ?? ''} onChange={event => {
            const value = event.target.value === '' ? undefined : Number(event.target.value)
            if (value !== undefined && (!Number.isInteger(value) || value < 0)) return
            save({ mechanicDroneImitator: { ...c.mechanicDroneImitator,
              speed: { ...c.mechanicDroneImitator?.speed, [name]: value } } })
          }} />
      </label>)}
    </div> })
  const racer = activeFeatsNamed(c, 'Superior Drone').find(feat => feat.choice === 'Racer')
  if (stats?.specs.includes('Racer') && racer) rows.push({ key: 'drone:racer', level: Math.max(acquired, featTakenLevel(racer)), name: 'Racer speed',
    control: <ClassChoiceSlot c={c} entries={entries} label="Drone Racer speed" value={c.mechanicDroneRacerSpeed}
      options={['Land', 'Swim', 'Fly'].filter(name => stats.speed[name] > 0)} onChange={value => {
        const choices = ['Land', 'Swim', 'Fly'] as const
        const choice = choices.find(option => option === value && stats.speed[option] > 0)
        if (!value || choice) save({ mechanicDroneRacerSpeed: choice })
      }} /> })
  for (const grade of GRADES) for (let index = 0; index < slots[grade]; index++) {
    const selected = droneCustomizations(c, grade)[index]
    const baseCount = grade === 'Commercial' ? 3 : 2
    const feat = index >= baseCount ? activeFeatsNamed(c, `${grade} Customization`)[index - baseCount] : undefined
    const storageIndex = feat ? baseCount + c.feats.filter(item => item.name === feat.name).indexOf(feat) : index
    const options = DRONE_CUSTOMIZATIONS[grade]
    const customization = options.find(option => option.name === selected?.name)
    const used = active.filter(item => item.name === selected?.name)
    const valid = !customization || customization.repeatable || used.length <= 1
    const needsPersonality = selected?.name === 'Linguistic Upload' || selected?.name === 'Glow Up'
    const other = GRADES.flatMap(otherGrade => droneCustomizations(c, otherGrade)
      .filter((_, otherIndex) => otherGrade !== grade || otherIndex !== index))
    const withoutCurrent = { ...saved, [grade]: (saved[grade] ?? []).map((item, i) => i === storageIndex ? { name: '' } : item) }
    const otherStats = droneStats({ ...c, mechanicDroneCustomizations: withoutCurrent,
      feats: feat ? c.feats.map(item => item === feat ? { ...item, choice: undefined } : item) : c.feats }, entries)
    const otherChoices = other.filter(item => item.name === selected?.name).flatMap(item => [item.choice, item.choice2])
    const characterRanks = selected?.name === 'Assistant' ? ranksAt(c, entries) : undefined
    const choiceAllowed = (choice: string) => {
      if (selected?.name === 'Skill Module' && otherChoices.includes(choice)) return false
      if (selected?.name === 'Expertise Module' && (otherChoices.includes(choice) || !otherStats?.ranks[choice])) return false
      if (selected?.name === 'Assistant' && (!otherStats?.ranks[choice] || !characterRanks?.[choice])) return false
      if (selected?.name === 'High Speed' && !otherStats?.speed[choice]) return false
      if (selected?.name === 'Maneuver Module' && otherChoices.includes(choice)) return false
      return true
    }
    rows.push({ key: `drone:${grade}:${storageIndex}`, level: feat ? Math.max(acquired, featTakenLevel(feat)) : gradeLevel(grade),
      name: `${grade} customization ${index + 1}`, control: <div className="col">
        {feat?.choice ? <strong>{grade} customization {index + 1}: {selected?.name}</strong> : <ClassChoiceSlot c={c} entries={entries}
          label={`${grade} drone customization ${index + 1}`} value={selected?.name}
          options={options.filter(option => option.name === selected?.name || (
            (option.repeatable || !active.some(item => item.name === option.name))
            && (!['Linguistic Upload', 'Glow Up'].includes(option.name)
              || other.some(item => item.name === 'Artificial Personality' || item.name === 'Sapient')))).map(option => option.name)}
          entryFor={name => ({ description: options.find(option => option.name === name)?.description ?? '' })}
          onChange={name => {
            const option = options.find(item => item.name === name)
            if (!name || option && (option.repeatable || !active.some(item => item.name === name))) {
              const apply = () => update(grade, storageIndex, { name })
              if (name && selected?.name && name !== selected.name) confirmRemoval(`drone customization "${selected.name}"`, apply)
              else apply()
            }
          }} />}
        {customization && <>
          <Info label="Customization details">{customization.description}</Info>
          {!valid && <small role="status">This customization cannot be selected more than once.</small>}
          {needsPersonality && !hasPersonality && <small role="status">Requires Artificial Personality or Sapient.</small>}
          {customization.choices && <ClassChoiceSlot c={c} entries={entries} label={`${grade} customization ${index + 1} choice`}
            value={selected?.choice} options={customization.choices.filter(choiceAllowed)}
            onChange={choice => {
              if (!choice || choiceAllowed(choice)) update(grade, storageIndex, { ...selected!, choice: choice || undefined,
                ...(selected?.name === 'Maneuver Module' && selected.choice2 === choice ? { choice2: undefined } : {}) })
            }} />}
          {customization.choices && selected?.choice && !choiceAllowed(selected.choice)
            && <small role="status">Saved choice does not currently meet this customization's requirements.</small>}
          {selected?.name === 'Maneuver Module' && <ClassChoiceSlot c={c} entries={entries}
            label={`${grade} customization ${index + 1} second choice`} value={selected.choice2}
            options={(customization.choices ?? []).filter(choice => choice !== selected.choice && choiceAllowed(choice))}
            onChange={choice => {
              if (!choice || choice !== selected.choice && choiceAllowed(choice))
                update(grade, storageIndex, { ...selected, choice2: choice || undefined })
            }} />}
          {selected?.name === 'Linguistic Upload' && <>
            {(['choice', 'choice2'] as const).map((field, languageIndex) => <label key={field}>Language {languageIndex + 1}{' '}
              <input aria-label={`Drone language ${languageIndex + 1}`} value={selected[field] ?? ''}
                onChange={event => update(grade, storageIndex, { ...selected, [field]: event.target.value })} />
            </label>)}
          </>}
          {selected?.name === 'Camoflage' && <label>Biome{' '}
            <input aria-label="Drone camouflage biome" value={selected.choice ?? ''}
              onChange={event => update(grade, storageIndex, { ...selected, choice: event.target.value })} />
          </label>}
        </>}
      </div> })
  }
  return rows
}

export function DroneFeatures({ c, entries, save }: SectionProps) {
  const slots = droneCustomizationSlots(c)
  if (!slots) return null
  const stats = droneStats(c, entries)
  const convertible = activeFeatsNamed(c, 'Convertible Chassis')
  const base = c.mechanicDroneBaseChassis ?? c.mechanicDroneChassis
  const alternates = DRONE_CHASSIS.filter(chassis => chassis !== base && convertible.some(feat => feat.choice === chassis))
  const configured = !!c.mechanicDroneBaseChassis || convertible.length > 0
  const active = GRADES.flatMap(grade => droneCustomizations(c, grade))
  const sizes = droneSizeOptions(c)
  const droneSize = c.mechanicDroneSize && sizes.includes(c.mechanicDroneSize) ? c.mechanicDroneSize : undefined
  return <div className="col">
    <strong>Drone exocortex</strong>
    {configured && base && <label>Active chassis{' '}
      <select aria-label="Active drone chassis" value={c.mechanicDroneChassis ?? base} onChange={event => {
        const chassis = [base, ...alternates].find(option => option === event.target.value)
        if (chassis && chassis !== c.mechanicDroneChassis) save(switchDroneChassis(c, chassis))
      }}>
        {c.mechanicDroneChassis && ![base, ...alternates].includes(c.mechanicDroneChassis)
          && <option value={c.mechanicDroneChassis} disabled>{c.mechanicDroneChassis} (unavailable)</option>}
        {[base, ...alternates].map(chassis => <option key={chassis}>{chassis}</option>)}
      </select>
    </label>}
    {alternates.length > 0 && <small>Mobile Reconfiguration: your drone spends two actions to switch chassis.</small>}
    {configured && base && !stats && <small role="status">Select an available chassis to restore drone statistics.</small>}
    <small>Control range 150 feet. Command with one action for two drone actions, or two actions for three.
      At 0 HP, the drone shuts down and reboots to 1 HP after one minute.</small>
    {slots.Tactical > 0 && <small>Without a Command, the tactical drone can Stride or Strike once on your turn.</small>}
    {stats && <>
      <small>Size: {droneSize ?? stats.chassis.size}. AC {stats.ac}
        {stats.protectCompanion && <SourceNote source="Protect Companion" note="+1 Circumstance (Protect Companion)" inlineSource />}; HP {stats.hp}.
        Perception {signed(stats.perception)}; Fortitude {signed(stats.fortitude)}, Reflex {signed(stats.reflex)}, Will {signed(stats.will)}.</small>
      <small>Attributes: Str {signed(stats.mods.str)}, Dex {signed(stats.mods.dex)}, Con {signed(stats.mods.con)},
        Int {signed(stats.mods.int)}, Wis {signed(stats.mods.wis)}, Cha {signed(stats.mods.cha)}.</small>
      <small>Speeds: {Object.entries(stats.speed).map(([name, feet]) => `${name} ${feet} feet`).join(', ') || 'determined by imitated creature'}.
        Senses: {stats.senses}{stats.scent ? ', imprecise scent 30 feet' : ''}
        {stats.preciseHearing ? ', precise hearing 30 feet' : ''}.</small>
      <small>Skills: {stats.skills.map(skill => `${skill.name} ${signed(skill.bonus)} (${['U', 'T', 'E', 'M', 'L'][skill.rank]})`).join(', ')}.</small>
      {stats.attacks.map(attack => <div key={attack.id} className="col">
          <small>{attack.name} {signed(attack.attack)}, {attack.damage}{attack.splash ? ` + ${attack.splash}` : ''}
            {attack.incapacitant ? ', nonlethal' : ''}{attack.range ? `; range ${attack.range} feet` : ''}.</small>
        </div>)}
      <small>Electricity weakness {stats.electricityWeakness}; immune to bleed, death, disease, doomed, drained, fatigued,
        {active.some(item => item.name === 'Biotech Healing Circuit') ? '' : ' healing,'}
        {active.some(item => item.name === 'Sapient') ? '' : ' mental,'} nonlethal attacks, paralyzed, poison, sickened, spirit, unconscious, vitality, and void.</small>
      {stats.resistances.map(resistance =>
        <small key={resistance.damage}>{resistance.damage} resistance {resistance.value} ({resistance.source}).</small>)}
      {active.filter(item => item.name === 'Maneuver Module').flatMap(item => [item.choice, item.choice2])
        .filter((choice): choice is string => !!choice && ['Disarm', 'Grapple', 'Reposition', 'Shove', 'Trip'].includes(choice))
        .map(choice => <small key={choice}>{choice} {signed((stats.skills.find(skill => skill.name === 'Athletics')?.bonus ?? 0)
          + (stats.superior ? 2 : 1))} (Maneuver Module).</small>)}
      {active.some(item => item.name === 'Emergency Repair') && <small>
        Emergency Repair: restore {c.level * (stats.superior ? 2 : 1)} HP as one action, once per 10 minutes.
      </small>}
      {!!stats.specs.length && <small>Specializations: {stats.specs.join(', ')}.</small>}
      {activeFeatsNamed(c, 'High Voltage').length > 0 && <small>
        Electrical Discharge (two actions): {Math.ceil(c.level / 2)}d6 electricity; 15-foot cone, 10-foot emanation,
        or 30-foot line; basic Reflex DC {mechanicClassDC(c)}. Recharges after 1d4 rounds.
      </small>}
      {activeFeatsNamed(c, 'Rocket Boosters').length > 0 && <small>
        Activate Thrusters (two actions, once per 10 minutes): Stride twice through creatures without triggering reactions;
        {` ${5 + Math.max(0, Math.floor((c.level - 10) / 2))}d6`} bludgeoning, basic Reflex DC {mechanicClassDC(c)};
        critical failure also knocks prone.
      </small>}
      {activeFeatsNamed(c, 'Spinning Blades').length > 0 && <small>
        Spin to Win (two actions): melee Strike each enemy within a 15-foot emanation.
        Each attack counts toward multiple attack penalty, which increases after all attacks.
      </small>}
    </>}
    {stats && <DroneHealth c={c} entries={entries} save={save} />}
    {active.some(item => item.name === 'Assistant' && item.choice) && <label>
      <input type="checkbox" checked={!!c.mechanicDroneAssistantActive}
        onChange={event => save({ mechanicDroneAssistantActive: event.target.checked })} /> Drone assistant within reach
    </label>}
    {stats && <div className="col">
      <ItemTroubleshoot c={c} save={save} kind="drone" id="mechanic:drone" label="Drone" creature
        compensator={active.some(item => item.name === 'Upgrade Slot') && entries.some(entry =>
          entry.id === c.mechanicDroneArmorUpgrades?.[0] && !entry.deleted && entry.kind === 'item'
          && entry.systems.includes('sf2e') && entry.data.item_subcategory === 'Armor Upgrades' && entry.name === 'Glitch Compensator')} />
      <EnergyNeutralizer c={c} save={save} id="mechanic:drone" label="drone" />
      <DebilitatingExocortex c={c} choices={c.mechanicExocortexDebilitation}
        onChange={choices => save({ mechanicExocortexDebilitation: choices,
          ...(!choices.some(Boolean) && c.mechanicEnduringMod?.kind === 'exo' ? { mechanicEnduringMod: undefined } : {}) })}
        enduring={{ active: c.mechanicEnduringMod?.kind === 'exo', onChange: active => save(setEnduringMod(c, active
          ? { kind: 'exo', item: 'mechanic:exo', mod: 'debilitation', value: c.mechanicExocortexDebilitation ?? [], label: 'Drone' }
          : undefined)) }} />
      <label><input type="checkbox" checked={!!c.mechanicArmorMods?.['mechanic:drone']?.magneticLevitators}
        onChange={event => save({ mechanicArmorMods: { ...c.mechanicArmorMods,
          'mechanic:drone': { ...c.mechanicArmorMods?.['mechanic:drone'], magneticLevitators: event.target.checked } },
          ...(!event.target.checked && c.mechanicEnduringMod?.kind === 'armor'
            && c.mechanicEnduringMod.item === 'mechanic:drone' && c.mechanicEnduringMod.mod === 'magneticLevitators'
            ? { mechanicEnduringMod: undefined } : {}) })} />
        {' '}Magnetic Levitators (Modify)</label>
      {c.mechanicArmorMods?.['mechanic:drone']?.magneticLevitators && <small>Land Speed gains hover.</small>}
      <label><input type="checkbox" checked={!!c.mechanicDroneKillbotActive}
        onChange={event => save({ mechanicDroneKillbotActive: event.target.checked,
          ...(!event.target.checked && c.mechanicEnduringMod?.kind === 'drone' && c.mechanicEnduringMod.mod === 'killbot'
            ? { mechanicEnduringMod: undefined } : {}) })} /> Killbot (Modify)</label>
      <label><input type="checkbox" checked={!!c.mechanicDroneDesperateRepairActive}
        onChange={event => save({ mechanicDroneDesperateRepairActive: event.target.checked,
          ...(!event.target.checked && c.mechanicEnduringMod?.kind === 'drone' && c.mechanicEnduringMod.mod === 'desperateRepair'
            ? { mechanicEnduringMod: undefined } : {}) })} /> Desperate Repair (Modify)</label>
      {c.mechanicDroneDesperateRepairActive && <small>Temporary HP: {Math.max(0, c.level + Math.floor((c.abilities.int - 10) / 2))}.</small>}
      {c.level >= 13 && <label>Enduring Mod{' '}<select aria-label="Enduring mod: drone"
        value={c.mechanicEnduringMod?.item === 'mechanic:drone'
          && (c.mechanicEnduringMod.kind === 'drone'
            || c.mechanicEnduringMod.kind === 'armor' && c.mechanicEnduringMod.mod === 'magneticLevitators')
          ? c.mechanicEnduringMod.mod : ''} onChange={event => {
          if (event.target.value === 'magneticLevitators')
            save(setEnduringMod(c, { kind: 'armor', item: 'mechanic:drone', mod: 'magneticLevitators', label: 'Drone' }))
          else if (event.target.value === 'killbot' || event.target.value === 'desperateRepair')
            save(setEnduringMod(c, { kind: 'drone', item: 'mechanic:drone', mod: event.target.value, label: 'Drone' }))
          else if (!event.target.value && c.mechanicEnduringMod?.item === 'mechanic:drone'
            && (c.mechanicEnduringMod.kind === 'drone'
              || c.mechanicEnduringMod.kind === 'armor' && c.mechanicEnduringMod.mod === 'magneticLevitators')) save(setEnduringMod(c))
        }}>
        <option value="">Not enduring</option>
        <option value="desperateRepair">Desperate Repair</option>
        <option value="killbot">Killbot</option>
        <option value="magneticLevitators">Magnetic Levitators</option>
      </select></label>}
    </div>}
    {activeFeatsNamed(c, 'Advanced Drone').length > 0 && !['Burly', 'Deft'].includes(activeFeatsNamed(c, 'Advanced Drone')[0].choice ?? '')
      && <small role="status">Choose Burly or Deft in the Advanced Drone feat.</small>}
    {activeFeatsNamed(c, 'Superior Drone').some(feat => !feat.choice)
      && <small role="status">Choose a specialization in each Superior Drone feat.</small>}
    {stats && <DroneEquipment c={c} entries={entries} save={save} />}
  </div>
}
