// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { ClassPick } from './CharacterBuilder'
import { SearchableFeatSlots } from './FeatSlots'
import { classKeyAbilities, dedicationKeyAbilities } from './keyAbilityFilter'
import type { Character, ContentEntry } from './types'

const klass = (name: string, attribute: string): ContentEntry => ({
  id: name, name, kind: 'class', source: 'official', systems: ['pf2e'], level: 1,
  traits: [], description: '', data: { attribute }, effects: [], updatedAt: 0,
})
const dedication = (name: string, multiclass = true): ContentEntry => ({
  id: `${name}-feat`, name: `${name} Dedication`, kind: 'feat', source: 'official', systems: ['pf2e'], level: 2,
  traits: ['Archetype', 'Dedication', ...(multiclass ? ['Multiclass'] : [])], description: '',
  data: {}, effects: [], updatedAt: 0,
})
const classes = [klass('Fighter', 'Strength, Dexterity'), klass('Wizard', 'Intelligence'),
  klass('Rogue', 'Dexterity, other')]
const character: Character = { id: 'key-ability-test', name: 'Test', systems: ['pf2e'], level: 2,
  className: 'Barbarian', abilities: { str: 14, dex: 14, con: 10, int: 14, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }

it('derives key abilities from class metadata and multiclass dedications', () => {
  expect(classKeyAbilities(classes[2])).toEqual(['dex', 'str', 'int', 'cha'])
  expect(classKeyAbilities({ ...classes[2], name: 'Rogue (Avenger)' })).toContain('str')
  expect(dedicationKeyAbilities(dedication('Fighter'), classes)).toEqual(['str', 'dex'])
  expect(dedicationKeyAbilities(dedication('Fighter', false), classes)).toEqual([])
  expect(dedicationKeyAbilities({ ...dedication('Fighter'), systems: ['sf2e'] }, classes)).toEqual([])
})

it.each(['class', 'dedication'] as const)('filters %s choices by multiple key abilities', async kind => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const entries = [...classes, dedication('Fighter'), dedication('Wizard'), dedication('Archer', false)]
  try {
    await act(async () => root.render(kind === 'class'
      ? <ClassPick c={character} entries={entries} options={classes} save={() => {}} />
      : <SearchableFeatSlots bare c={character} entries={entries} save={() => {}} categories={['archetype']}
        plannedFeatSlots={[{ key: 'archetype:2:0', category: 'archetype', level: 2 }]} />))
    const picker = kind === 'class' ? '[aria-label="Class"]' : '[aria-label="L02 Dedication feat"]'
    await act(async () => container.querySelector<HTMLButtonElement>(picker)!.click())
    if (kind === 'dedication') {
      const tab = [...document.querySelectorAll<HTMLButtonElement>('[role="tab"]')].find(button => button.textContent === 'Dedication')!
      await act(async () => tab.click())
    }
    const results = () => document.querySelector(`[aria-label="${kind === 'class' ? 'Class picker' : 'L02 Dedication feat picker'}"]`)!
    expect(results().textContent).toContain('Fighter')
    expect(results().textContent).toContain('Wizard')
    await act(async () => results().querySelector<HTMLButtonElement>('[aria-label="Key ability"]')!.click())
    const option = (name: string) => [...document.querySelectorAll<HTMLLabelElement>('[aria-label="Key ability picker"] label')]
      .find(label => label.textContent?.trim() === name)!.querySelector<HTMLInputElement>('input')!
    await act(async () => option('Strength').click())
    expect(results().textContent).toContain('Fighter')
    expect(results().textContent).not.toContain('Wizard')
    await act(async () => option('Intelligence').click())
    expect(results().textContent).toContain('Fighter')
    expect(results().textContent).toContain('Wizard')
    await act(async () => option('Strength').click())
    expect(results().textContent).not.toContain('Fighter')
    expect(results().textContent).toContain('Wizard')
    await act(async () => option('Intelligence').click())
    expect(results().textContent).toContain('Fighter')
    expect(results().textContent).toContain('Wizard')
    if (kind === 'dedication') expect(results().textContent).toContain('Archer')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
