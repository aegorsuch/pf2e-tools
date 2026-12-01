import { activeStance, availableStances, canUseThunderAndFang, conditionValue, ELEMENTAL_MEDICINES, equippedHands, equippedShield, intensifiedElementDamage, tenaciousStanceHasArmor, totalHandCapacity, type SectionProps } from './builder'
import { EntryDescription } from './EntryDescription'
import { adoptedAncestryText, featDisplayName } from './featChoices'
import { DamageRoll } from './SpellDamage'
import { SourceNote } from './Info'

export function StancesContent({ c, entries, save }: SectionProps) {
  const stances = availableStances(c, entries)
  const active = activeStance(c, entries)
  const medicine = c.intensifiedElement
  const damage = intensifiedElementDamage(c, entries)
  const group = `stance:${c.id}`
  return <div className="character-section-content">
    <fieldset className="stance-options">
      <legend>Active stance</legend>
      <label><input type="radio" name={group} checked={!active}
        onChange={() => save({ activeStance: undefined })} /> None</label>
      {stances.map(entry => <div className="stance-option" key={entry.name}>
        <input type="radio" name={group} aria-label={`Use ${adoptedAncestryText(c, featDisplayName(entry))}`}
          checked={active?.name === entry.name}
          disabled={active?.name !== entry.name && (entry.name === 'Intensified Element Stance' && (!medicine || !!medicine.used)
            || entry.name === 'Tenacious Stance' && !tenaciousStanceHasArmor(c, entries)
            || entry.name === 'All-Grabber Stance' && (!!c.dailyFeatUses?.[entry.name] || equippedHands(c, entries) >= totalHandCapacity(c))
            || entry.name === "Paragon's Guard" && !equippedShield(c)
            || entry.name === 'Thunder and Fang' && !canUseThunderAndFang(c)
            || entry.name === 'Spear of Doom' && conditionValue(c, 'doomed') < 1)}
          onChange={() => save({ activeStance: entry.name,
            ...(entry.name === 'All-Grabber Stance' ? { dailyFeatUses: { ...c.dailyFeatUses, [entry.name]: true } } : {}),
            ...(entry.name === 'Intensified Element Stance' && medicine
              ? { intensifiedElement: { ...medicine, used: true } } : {}) })} />
        <EntryDescription character={c} name={entry.name} entry={entry} entries={entries} className="feat-name" />
        {entry.name === 'All-Grabber Stance' && <span className="focus-tracker" role="group"
          aria-label={`${c.dailyFeatUses?.[entry.name] ? 0 : 1} of 1 uses remaining`}>
          <button type="button" className="focus-point"
            aria-label={`${c.dailyFeatUses?.[entry.name] ? 'Restore' : 'Spend'} All-Grabber Stance use 1`}
            title={`${c.dailyFeatUses?.[entry.name] ? 'Restore' : 'Spend'} All-Grabber Stance use 1`}
            aria-pressed={!c.dailyFeatUses?.[entry.name]}
            onClick={() => save({ dailyFeatUses: { ...c.dailyFeatUses, [entry.name]: !c.dailyFeatUses?.[entry.name] } })} />
        </span>}
        {entry.name === 'Intensified Element Stance' && <>
          <label>Elemental medicine{' '}
            <select aria-label="Intensified Element Stance medicine" value={medicine?.element ?? ''} disabled={!!medicine?.used}
              onChange={event => {
                const element = ELEMENTAL_MEDICINES.find(value => value === event.target.value)
                save({ intensifiedElement: element ? { element, legendary: medicine?.legendary } : undefined })
              }}>
              <option value="">None</option>
              {ELEMENTAL_MEDICINES.map(element => <option key={element}>{element}</option>)}
            </select>
          </label>
          {medicine && <>
            <label><input type="checkbox" aria-label="Legendary elemental medicine" checked={!!medicine.legendary}
              disabled={!!medicine.used} onChange={event => save({ intensifiedElement: { ...medicine, legendary: event.target.checked } })} /> Legendary crafter</label>
            <label><input type="checkbox" aria-label="Elemental medicine expended" checked={!!medicine.used}
              disabled={active?.name === entry.name} onChange={event => save({ intensifiedElement: { ...medicine, used: event.target.checked } })} /> Expended</label>
          </>}
          {damage && <span><DamageRoll name="Intensified Element Stance"
            damage={{ label: 'Conditional damage', dice: damage.dice, sides: 6, type: damage.type }} />
            <SourceNote source="Intensified Element Stance" note={`Additional damage on strikes and damaging spells against ${damage.targets}.`} />
          </span>}
        </>}
      </div>)}
    </fieldset>
  </div>
}
