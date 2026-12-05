import { activeFeatsNamed, byName, classDifficultyClass, equippedHands, ownedShields, ownedWeapons,
  signed, statDefs, totalHandCapacity, weaponHands, type SectionProps } from './builder'
import { ActionIcon } from './ActionIcon'
import { ClassChoiceSlot, type ClassChoiceRow } from './ClassChoiceSlot'
import { AttackRollButton } from './AttackRollButton'
import { confirmRemoval } from './confirmRemoval'
import { EntryDescription } from './EntryDescription'
import { SourceNote } from './Info'
import { SearchableSelect } from './SearchableSelect'
import { DamageRoll } from './SpellDamage'
import { esotericLoreBaseBonus, exploitVulnerabilityDC, rollExploitVulnerability, heldThaumaturgeImplements,
  isThaumaturge, personalAntithesisWeakness, THAUMATURGE_IMPLEMENTS, thaumaturgeChalice, thaumaturgeImplementRank,
  thaumaturgeImplements, thaumaturgeImplementSlots, thaumaturgeTomeTrainings, thaumaturgeWand } from './thaumaturge'
import type { Character, ThaumaturgeImplement } from './types'

export function thaumaturgeBuildChoices({ c, entries, save }: SectionProps): ClassChoiceRow[] {
  if (!isThaumaturge(c)) return []
  const state = c.thaumaturge ?? {}
  const update = (patch: Partial<NonNullable<Character['thaumaturge']>>) => save({ thaumaturge: { ...state, ...patch } })
  const selected = thaumaturgeImplements(c)
  const rows: ClassChoiceRow[] = Array.from({ length: thaumaturgeImplementSlots(c) }, (_, index) => {
    const name = state.implements?.[index] ?? ''
    const label = `${['First', 'Second', 'Third'][index]} Implement`
    return { key: `thaumaturge:implement:${index}`, level: [1, 5, 15][index], name: name || label,
      control: <ClassChoiceSlot c={c} entries={entries} label={label} value={name}
        entryFor={value => entries.find(entry => entry.kind === 'implement' && entry.name === value && !entry.deleted)}
        options={THAUMATURGE_IMPLEMENTS.filter(option => option === name || !state.implements?.includes(option))}
        onChange={next => {
          if (next && !THAUMATURGE_IMPLEMENTS.some(name => name === next)) return
          const change = () => {
            const chosen = [...(state.implements ?? [])]
            chosen[index] = next as ThaumaturgeImplement | ''
            update({ implements: chosen, held: state.held?.filter(held => held !== name), intensified: undefined,
              ...(state.adept === name ? { adept: undefined } : {}), ...(state.paragon === name ? { paragon: undefined } : {}) })
          }
          if (name && next && name !== next) confirmRemoval(`${name} implement`, change)
          else change()
        }} /> }
  })
  if (c.level >= 7 && c.level < 11) rows.push({ key: 'thaumaturge:adept', level: 7, name: 'Adept Implement',
    control: <ClassChoiceSlot c={c} entries={entries} label="Adept implement" value={state.adept}
      options={selected.slice(0, 2)}
      entryFor={name => entries.find(entry => entry.kind === 'implement' && entry.name === name && !entry.deleted)}
      onChange={value => update({ adept: selected.find(name => name === value) })} /> })
  if (c.level >= 17) rows.push({ key: 'thaumaturge:paragon', level: 17, name: 'Paragon Implement',
    control: <ClassChoiceSlot c={c} entries={entries} label="Paragon implement" value={state.paragon}
      options={selected.filter(name => thaumaturgeImplementRank(c, name) >= 2)}
      entryFor={name => entries.find(entry => entry.kind === 'implement' && entry.name === name && !entry.deleted)}
      onChange={value => update({ paragon: selected.find(name => name === value && thaumaturgeImplementRank(c, name) >= 2) })} /> })
  return rows
}

export function ThaumaturgeFeatures({ c, entries, save }: SectionProps) {
  if (!isThaumaturge(c)) return null
  const state = c.thaumaturge ?? {}
  const update = (patch: Partial<NonNullable<Character['thaumaturge']>>) => save({ thaumaturge: { ...state, ...patch } })
  const selectedImplements = thaumaturgeImplements(c)
  const held = heldThaumaturgeImplements(c, entries)
  const dc = classDifficultyClass(c, entries)
  const lore = esotericLoreBaseBonus(c, entries)
  const recallBonus = lore + (held.includes('Tome') ? thaumaturgeImplementRank(c, 'Tome') >= 3 ? 2 : 1 : 0)
  const targetDC = exploitVulnerabilityDC(state.targetLevel ?? c.level)
  const successful = state.exploitResult === 'Success' || state.exploitResult === 'Critical Success'
  const exploited = !!state.exploitResult && state.exploitResult !== 'Critical Failure'
  const wand = thaumaturgeWand(c)
  const chalice = thaumaturgeChalice(c)
  const tome = thaumaturgeTomeTrainings(c)
  const skills = [...new Set([...statDefs(c).filter(stat => stat.kind === 'skill').map(stat => stat.name), ...c.lores.map(lore => lore.name)])].sort()
  const weapons = ownedWeapons(c, entries).filter(weapon => weaponHands(entries, { ...weapon, handsHeld: 1 }, c) === 1)
  const shields = ownedShields(c).filter(shield => {
    const bulk = byName(entries, 'shield', shield.name)?.data.bulk
    return bulk === 'L' || bulk === '-' || Number(bulk ?? 1) <= 1
  })
  const canExploit = held.length > 0 && !state.esotericaUnavailable && !state.exploitUsed
  const handleExploit = () => {
    const { die, result } = rollExploitVulnerability(lore, targetDC)
    update({ exploitDie: die, exploitResult: result, exploitation: 'Personal Antithesis', exploitUsed: true,
      exploitOffGuard: result === 'Critical Failure', intensified: undefined })
  }
  const spellResult = (name: ThaumaturgeImplement) => thaumaturgeImplementRank(c, name)
  const clearTurn = () => update({ exploitUsed: false, intensifyUsed: false, intensified: undefined,
    exploitOffGuard: false, chaliceUsed: false, chaliceEmpowered: false, mirrorActive: false,
    wandRecharge: Math.max(0, (state.wandRecharge ?? 0) - 1), censerUsed: spellResult('Censer') >= 3 ? false : state.censerUsed })
  return <div className="col" aria-label="Thaumaturge features">
    <div className="row">
      <AttackRollButton label="Esoteric Lore" prefix="Esoteric Lore" bonus={recallBonus} penalties={[0]} />
      {activeFeatsNamed(c, 'Diverse Lore').length > 0 && <AttackRollButton label="Diverse Lore" prefix="Diverse Lore" bonus={recallBonus - 2} penalties={[0]} />}
      <span>Class DC {dc ?? '\u2014'}</span>
      <label><input type="checkbox" checked={!!state.esotericaUnavailable}
        onChange={event => update({ esotericaUnavailable: event.target.checked })} />Esoterica unavailable</label>
      <label><input type="checkbox" checked={!!state.otherHeldItem}
        onChange={event => update({ otherHeldItem: event.target.checked })} />Other held item</label>
    </div>
    {selectedImplements.map(name => <div className="row" key={name}>
      <EntryDescription name={`${name} (${['', 'Initiate', 'Adept', 'Paragon'][spellResult(name)]})`}
        entry={entries.find(entry => entry.kind === 'implement' && entry.name === name && !entry.deleted)} deferDetails />
      {name === 'Weapon' ? <label>Weapon{' '}<SearchableSelect aria-label="Weapon implement weapon" value={state.weaponId ?? ''}
        onChange={event => update({ weaponId: event.target.value || undefined })}>
        <option value="">Choose weapon</option>{weapons.map(weapon => <option key={weapon.id} value={weapon.id}>{weapon.name}</option>)}
      </SearchableSelect></label> : name === 'Shield' ? <label>Shield{' '}<SearchableSelect aria-label="Shield implement shield" value={state.shieldId ?? ''}
        onChange={event => update({ shieldId: event.target.value || undefined })}>
        <option value="">Choose shield</option>{shields.map(shield => <option key={shield.id} value={shield.id}>{shield.name}</option>)}
      </SearchableSelect></label> : <label><input type="checkbox" checked={!!state.held?.includes(name)}
        disabled={!state.held?.includes(name) && equippedHands(c, entries) >= totalHandCapacity(c)}
        onChange={event => update({ held: [...(state.held ?? []).filter(held => held !== name), ...(event.target.checked ? [name] : [])] })} />Held</label>}
      {held.includes(name) && c.level >= 9 && <button type="button" disabled={!exploited || state.intensifyUsed}
        aria-pressed={state.intensified === name}
        onClick={() => update({ intensified: name, intensifyUsed: true })}>
        <ActionIcon actions={c.level >= 19 ? 'Free Action' : 'Single Action'} /> Intensify {name}
      </button>}
      {name === 'Lantern' && <label><input type="checkbox" checked={!!state.lanternLit}
        onChange={event => update({ lanternLit: event.target.checked })} />Lit</label>}
      {name === 'Censer' && <><label><input type="checkbox" checked={!!state.censerLit}
        onChange={event => update({ censerLit: event.target.checked })} />Lit</label>
        <button type="button" disabled={!held.includes(name) || !state.censerLit || !!state.censerUsed}
          onClick={() => update({ censerUsed: true })}><ActionIcon actions="Single Action" /> Swing the Censer</button></>}
      {name === 'Mirror' && <button type="button" disabled={!held.includes(name)} aria-pressed={!!state.mirrorActive}
        onClick={() => update({ mirrorActive: !state.mirrorActive })}><ActionIcon actions="Single Action" /> Mirror's Reflection</button>}
      {name === 'Amulet' && <span><ActionIcon actions="Reaction" /> Amulet's Abeyance: resistance {2 + c.level}</span>}
      {name === 'Bell' && <span><ActionIcon actions="Reaction" /> Ring Bell: DC {dc ?? '\u2014'}</span>}
      {name === 'Weapon' && <span><ActionIcon actions="Reaction" /> Implement's Interruption</span>}
    </div>)}
    {!!tome.length && <div className="row">{tome.map((training, index) => <label key={index}>Tome Skill {index + 1} ({['', 'Trained', 'Expert', 'Master', 'Legendary'][training.rank]}){' '}
      <SearchableSelect aria-label={`Tome skill ${index + 1}`} value={training.skill ?? ''} onChange={event => {
        const next = [...(state.tomeSkills ?? [])]
        next[index] = event.target.value || undefined
        update({ tomeSkills: next })
      }}><option value="">Choose skill</option>{skills.filter(skill => skill === training.skill || !state.tomeSkills?.includes(skill))
        .map(skill => <option key={skill}>{skill}</option>)}</SearchableSelect>
    </label>)}</div>}
    {wand && <div className="row">
      {Array.from({ length: spellResult('Wand') >= 3 ? 0 : spellResult('Wand') >= 2 ? 2 : 1 }, (_, index) => <label key={index}>Wand damage {index + 1}{' '}
        <select aria-label={`Wand damage ${index + 1}`} value={state.wandTypes?.[index] ?? ''}
          onChange={event => {
            const type = (['cold', 'electricity', 'fire'] as const).find(type => type === event.target.value)
            const types = [...(state.wandTypes ?? [])]
            if (type) { types[index] = type; update({ wandTypes: types }) }
          }}><option value="">Choose damage</option>{(['cold', 'electricity', 'fire'] as const)
            .filter(type => type === state.wandTypes?.[index] || !state.wandTypes?.includes(type)).map(type => <option key={type}>{type}</option>)}</select>
      </label>)}
      <label><input type="checkbox" checked={!!state.wandBoost} disabled={(state.wandRecharge ?? 0) > 0}
        onChange={event => update({ wandBoost: event.target.checked })} />Boosted</label>
      <span>{wand.range}-foot range; basic Reflex DC {dc ?? '\u2014'}</span>
      {held.includes('Wand') && wand.types.map(type => <DamageRoll key={type} name="Fling Magic" actions="Two Actions"
        onRoll={() => { if (state.wandBoost) update({ wandBoost: false, wandRecharge: 2 }) }}
        preserveDamage damage={{ label: type, dice: wand.dice, sides: wand.sides, type }} />)}
      {spellResult('Wand') >= 2 && <SourceNote source="Fling Magic"
        note={`Cold: -10-foot Speed for 1 round. Electricity: off-guard until the end of your next turn. Fire: ${spellResult('Wand') >= 3 ? 2 : 1}d10 persistent fire damage, doubled on a critical failure. Intensify adds ${c.level} status damage only against your Exploit Vulnerability target.`} />}
    </div>}
    {selectedImplements.includes('Chalice') && <div className="row">
      <label><input type="checkbox" checked={!!state.chaliceEmpowered} disabled={spellResult('Chalice') < 2}
        onChange={event => update({ chaliceEmpowered: event.target.checked })} />Empowered Chalice</label>
      <button type="button" disabled={!held.includes('Chalice') || state.chaliceUsed}
        onClick={() => update({ chaliceUsed: true })}><ActionIcon actions="Single Action" /> Sip: {chalice.sip} temporary HP</button>
      <button type="button" disabled={!held.includes('Chalice') || state.chaliceUsed || state.chaliceDrained}
        onClick={() => update({ chaliceUsed: true, chaliceDrained: true })}><ActionIcon actions="Single Action" /> Drain: {chalice.drain} healing</button>
    </div>}
    <div className="row" aria-label="Exploit Vulnerability">
      <label>Target <input aria-label="Exploit Vulnerability target" value={state.target ?? ''} onChange={event => update({
        target: event.target.value, exploitResult: undefined, exploitDie: undefined, intensified: undefined,
      })} /></label>
      <label>Level <input type="number" min={-1} max={25} aria-label="Exploit Vulnerability target level"
        value={state.targetLevel ?? c.level} onChange={event => {
          const value = Number(event.target.value)
          if (Number.isInteger(value) && value >= -1 && value <= 25) update({ targetLevel: value, exploitResult: undefined, exploitDie: undefined })
        }} /></label>
      <button type="button" aria-label="Roll Exploit Vulnerability" disabled={!canExploit || !state.target?.trim()} onClick={handleExploit}>
        <ActionIcon actions={c.level >= 19 ? 'Free Action' : 'Single Action'} /> Exploit Vulnerability {signed(lore)}</button>
      <span>DC {targetDC}</span>
      {state.exploitResult && <output>{state.exploitDie === undefined ? '' : `${state.exploitDie + lore}: `}{state.exploitResult}</output>}
      {exploited && <>
        <select aria-label="Exploitation" value={successful ? state.exploitation ?? 'Personal Antithesis' : 'Personal Antithesis'}
          onChange={event => update({ exploitation: event.target.value === 'Mortal Weakness' ? 'Mortal Weakness' : 'Personal Antithesis' })}>
          <option>Personal Antithesis</option>{successful && <option>Mortal Weakness</option>}
        </select>
        {successful && state.exploitation === 'Mortal Weakness' ? <>
          <label>Weakness <input type="number" min={0} aria-label="Mortal Weakness value" value={state.mortalWeakness ?? ''}
            onChange={event => update({ mortalWeakness: Math.max(0, Number(event.target.value)) })} /></label>
          <label>Damage <input aria-label="Mortal Weakness damage type" value={state.mortalDamage ?? ''}
            onChange={event => update({ mortalDamage: event.target.value })} /></label>
        </> : <span>Weakness {personalAntithesisWeakness(c)}</span>}
      </>}
      <button type="button" aria-label="Next Thaumaturge turn" onClick={clearTurn}>Next turn</button>
      {(state.chaliceDrained || state.censerUsed) && <button type="button"
        onClick={() => update({ chaliceDrained: false, censerUsed: false })}>10 minutes</button>}
    </div>
    {exploited && <SourceNote source="Exploit Vulnerability"
      note="Strikes count as magical. Apply the selected weakness only to the exploited target; mortal weakness can also affect creatures of exactly the same kind. Weakness is not a flat damage bonus." />}
    {state.exploitOffGuard && <SourceNote source="Exploit Vulnerability"
      note="You are off-guard until the beginning of your next turn." />}
    {state.intensified && <SourceNote source={`Intensify ${state.intensified}`}
      note={`Until the beginning of your next turn, against ${state.target ?? 'your exploited target'} only. See the implement's Intensify Vulnerability benefit.`} />}
    {selectedImplements.includes('Tome') && <SourceNote source="Tome" note={`While held, +${spellResult('Tome') >= 3 ? 2 : 1} circumstance to Recall Knowledge. Temporary skill ranks do not satisfy permanent prerequisites.`} />}
  </div>
}
