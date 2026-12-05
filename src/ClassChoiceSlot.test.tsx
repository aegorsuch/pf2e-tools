// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { ClassChoiceSlot } from './ClassChoiceSlot'
import { SpellsContent } from './SpellsSection'
import { thaumaturgeBuildChoices } from './ThaumaturgeFeatures'
import { ritualChoiceSlots } from './ritualChoices'
import { runesmithBuildChoices } from './RunesmithFeatures'
import { RUNESMITH_RUNES } from './runesmithRunes'
import type { Character, ContentEntry } from './types'

const base: Character = { id: 'choices', name: 'Choices', className: 'Thaumaturge', systems: ['pf2e'], level: 17,
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 18 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }

it('counts selected spells and available choices in every spell subcategory', () => {
  const entry = (name: string, kind: ContentEntry['kind'], traits: string[] = []): ContentEntry => ({
    id: name, name, kind, systems: ['pf2e'], source: 'official', level: 1, traits,
    description: '', data: { tradition: 'Arcane' }, effects: [], updatedAt: 0,
  })
  const entries: ContentEntry[] = [
    entry('Light', 'spell', ['Cantrip']), entry('Fear', 'spell'), entry('Focus Spell', 'spell', ['Focus']),
    { ...entry('Innate Grant', 'feat'), spellGrants: [{ kind: 'innate', spells: ['Light'], rank: 1, tradition: 'Arcane' }] },
    { ...entry('Feat Grant', 'feat'), spellGrants: [{ kind: 'feat', spells: ['Fear'], rank: 1, tradition: 'Arcane' }] },
    { ...entry('Charm', 'item'), spellGrants: [{ kind: 'innate', spells: ['Light', 'Fear'], rank: 1 }] },
  ]
  const c: Character = { ...base, className: 'Fighter',
    feats: ['Innate Grant', 'Feat Grant'].map(name => ({ name, type: 'Class Feat', level: 1 })),
    spells: [{ name: 'Focus Spell', rank: 1, cantrip: false }], equipment: [{ name: 'Charm', qty: 1 }],
    spellcasting: { ability: 'int', tradition: 'Arcane', rank: 1, slots: { 0: 2, 1: 1 },
      prepared: { '0:0': 'Light', '1:0': 'Fear' } } }
  const render = (c: Character) => renderToStaticMarkup(<SpellsContent c={c} entries={entries} save={() => {}} />)
  const html = render(c)
  for (const label of ['Class Spells 3/4', 'Focus Spells 1/1', 'Innate Spells 1/1', 'Item Spells 2/2'])
    expect(html).toContain(`>${label}</button>`)
  expect(html).not.toContain('Feat Spells')
  expect(render({ ...c, spellcasting: { ...c.spellcasting!, spentSlots: ['1:0'] } }))
    .toContain('>Class Spells 3/4</button>')
  expect(render({ ...c, spellcasting: { ...c.spellcasting!, prepared: { '0:0': 'Light' } } }))
    .toContain('>Class Spells 2/4</button>')
})

it.each(['Mage Automaton', 'Fey-Touched Gnome', 'Wellspring Gnome'])('counts empty and selected %s innate choices once', heritage => {
  const light: ContentEntry = { id: 'light', name: 'Light', kind: 'spell', systems: ['pf2e'], source: 'official',
    level: 0, traits: ['Cantrip'], description: '', data: { tradition: 'Arcane, Primal' }, effects: [], updatedAt: 0 }
  const c = { ...base, heritage }
  const render = (c: Character) => renderToStaticMarkup(<SpellsContent c={c} entries={[light]} save={() => {}} />)
  expect(render(c)).toContain('>Innate Spells 0/1</button>')
  expect(render({ ...c, mageAutomatonCantrip: 'Light',
    gnomeHeritageMagic: { tradition: 'Arcane', cantrips: { Arcane: 'Light', Primal: 'Light' } } }))
    .toContain('>Innate Spells 1/1</button>')
})

it('routes focus-trait grants to Focus Spells instead of Class or Feat Spells', () => {
  const focus: ContentEntry = { id: 'focus', name: 'Granted Focus Spell', kind: 'spell', systems: ['pf2e'],
    source: 'official', level: 1, traits: ['Focus'], description: '', data: {}, effects: [], updatedAt: 0 }
  const source: ContentEntry = { ...focus, id: 'focus-grant', name: 'Focus Grant', kind: 'feat', traits: [],
    spellGrants: [{ kind: 'feat', spells: [focus.name], rank: 1 }] }
  const c = { ...base, feats: [{ name: source.name, type: 'Class Feat', level: 1 }] }
  const html = renderToStaticMarkup(<SpellsContent c={c} entries={[focus, source]} save={() => {}} />)
  expect(html).toContain('aria-pressed="true">Focus Spells 1/1</button>')
  expect(html).toContain('Granted Focus Spell</button>')
  expect(html).not.toContain('>Class Spells ')
  expect(html).not.toContain('Feat Spells')
})

it('uses searchable implement slots, excludes duplicates and confirms clearing dependent choices', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
  let c: Character = { ...base, thaumaturge: { implements: ['Tome', 'Wand', 'Weapon'], held: ['Tome'],
    adept: 'Tome', paragon: 'Tome' } }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = () => act(async () => root.render(<>{thaumaturgeBuildChoices({ c, entries: [],
    save: patch => { c = { ...c, ...patch } } }).map(row => <div key={row.key}>{row.control}</div>)}</>))
  const click = async (label: string) => {
    const button = document.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)
    expect(button).not.toBeNull()
    await act(async () => button!.click())
    await render()
  }
  try {
    await render()
    await click('Clear First Implement')
    expect(c.thaumaturge?.implements?.[0]).toBe('Tome')
    confirm.mockReturnValue(true)
    await click('Clear First Implement')
    expect(confirm).toHaveBeenCalledTimes(2)
    expect(c.thaumaturge).toMatchObject({ implements: ['', 'Wand', 'Weapon'], held: [] })
    expect(c.thaumaturge?.adept).toBeUndefined()
    expect(c.thaumaturge?.paragon).toBeUndefined()
    await click('First Implement feat')
    const dialog = document.querySelector('[aria-label="First Implement feat picker"]')!
    const options = [...dialog.querySelectorAll('.feat-modal-list button')]
    expect(options.some(button => button.textContent === 'Wand' || button.textContent === 'Weapon')).toBe(false)
    await act(async () => options.find(button => button.textContent === 'Tome')!.dispatchEvent(new MouseEvent('click', { bubbles: true })))
    await render()
    expect(c.thaumaturge?.implements).toEqual(['Tome', 'Wand', 'Weapon'])
    c = { ...c, level: 1 }
    await render()
    expect(container.querySelector('[aria-label="Clear Second Implement"]')).toBeNull()
    expect(c.thaumaturge?.implements).toEqual(['Tome', 'Wand', 'Weapon'])
    c = { ...c, level: 7 }
    await render()
    expect(container.querySelector('[aria-label="Adept implement feat"]')).not.toBeNull()
    expect(container.querySelector('[aria-label="Paragon implement feat"]')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('preserves string variants sharing source metadata and confirms clearing saved unavailable values', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  const change = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<ClassChoiceSlot c={base} entries={[]} label="Methodology"
      options={['Empiricism|Arcana', 'Empiricism|Religion']} entryFor={() => ({ id: 'empiricism', description: 'Method rules.' })}
      displayName={name => name.replace('|', ' (') + ')'} onChange={change} />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Methodology feat"]')!.click())
    const choices = [...document.querySelectorAll<HTMLButtonElement>('[aria-label="Methodology feat picker"] .feat-modal-list button')]
    expect(choices.map(button => button.textContent)).toEqual(['Empiricism (Arcana)', 'Empiricism (Religion)'])
    await act(async () => choices[1].click())
    expect(change).toHaveBeenCalledWith('Empiricism|Religion')
    await act(async () => root.render(<ClassChoiceSlot c={base} entries={[]} label="Methodology"
      options={[]} value="Saved method" onChange={change} />))
    expect(container.textContent).toContain('Saved method')
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Clear Methodology"]')!.click())
    expect(confirm).toHaveBeenCalledTimes(1)
    expect(change).toHaveBeenLastCalledWith('')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('adds rituals through one plus button until full and frees confirmed removals for reuse', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
  let c: Character = { ...base, level: 20, skillPicks: ['Religion'],
    feats: [{ name: 'Thaumaturgic Ritualist', type: 'Class Feat', level: 4 }] }
  const rituals: ContentEntry[] = Array.from({ length: 7 }, (_, index) => ({
    id: `ritual-${index}`, name: `Uncommon Ritual ${index + 1}`, kind: 'ritual', systems: ['pf2e'],
    source: 'official', level: index === 0 ? 2 : 4, traits: ['Uncommon'], description: 'Ritual rules.',
    data: { primary_check: 'Religion (trained)', actions: index % 2 ? '1 week' : '1 day' }, effects: [], updatedAt: 0,
  }))
  const entries = [...rituals, { ...rituals[0], id: 'duplicate-ritual' }]
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = () => act(async () => root.render(<SpellsContent c={c} entries={entries}
    save={patch => { c = { ...c, ...patch } }} />))
  const heading = () => [...container.querySelectorAll('h5')].find(node => node.textContent?.startsWith('Rituals '))
  try {
    await render()
    expect([...container.querySelectorAll('.spell-category-tabs button')].map(button => button.textContent)).toContain('Rituals 0/6')
    const slots = ritualChoiceSlots(c)
    expect(heading()?.textContent).toContain('Rituals 0/6')
    expect(container.textContent).not.toContain('Choose Thaumaturgic Ritualist')
    for (let index = 0; index < 6; index++) {
      expect(container.querySelectorAll('button[aria-label="Add ritual"]')).toHaveLength(1)
      const add = container.querySelector<HTMLButtonElement>('button[aria-label="Add ritual"]')!
      expect(add.textContent).toBe('+')
      await act(async () => add.click())
      const dialog = document.querySelector('[aria-label="Add ritual picker"]')!
      const sort = dialog.querySelector<HTMLSelectElement>('[aria-label="Sort Add ritual by"]')!
      if (index === 0) {
        expect(sort.value).toBe('level-desc')
        expect(dialog.querySelector('.picker-spell-name')?.textContent).toBe('Uncommon Ritual 2 (04)')
        await act(async () => { sort.value = 'level'; sort.dispatchEvent(new Event('change', { bubbles: true })) })
        expect(dialog.querySelector('.picker-spell-name')?.textContent).toBe('Uncommon Ritual 1 (02)')
        await act(async () => { sort.value = 'name'; sort.dispatchEvent(new Event('change', { bubbles: true })) })
      }
      const options = [...dialog.querySelectorAll<HTMLButtonElement>('.picker-add')]
      expect(options).toHaveLength(7 - index)
      const name = dialog.querySelector('.picker-spell-name')!
      expect(name.textContent).toBe(`${rituals[index].name} (${String(rituals[index].level).padStart(2, '0')})`)
      expect(name.querySelector('button[aria-haspopup="dialog"]')).not.toBeNull()
      await act(async () => options[0].click())
      await render()
      expect(document.querySelector('[aria-label="Add ritual picker"]')).toBeNull()
      expect(c.automaticFeatChoices?.[slots[index].key]).toBe(rituals[index].name)
      expect(heading()?.textContent).toContain(`Rituals ${index + 1}/6`)
      expect(container.querySelectorAll('.spell-title')).toHaveLength(index + 1)
      const title = container.querySelectorAll('.spell-title')[index]
      expect(title.querySelector('button[aria-haspopup="dialog"]')?.textContent).toBe(rituals[index].name)
      expect(title.querySelector(`[aria-label="Remove ritual ${rituals[index].name}"]`)).not.toBeNull()
      expect([...title.childNodes].filter(node => node.nodeName !== 'DIALOG').map(node => node.textContent).join(''))
        .toBe(`${rituals[index].name}×`)
      expect(title.closest('li')?.querySelector('.innate-spell-controls')).toBeNull()
    }
    expect(heading()?.textContent).toBe('Rituals 6/6')
    expect([...container.querySelectorAll('.spell-category-tabs button')].map(button => button.textContent)).toContain('Rituals 6/6')
    expect(container.querySelector('button[aria-label="Add ritual"]')).toBeNull()
    const remove = container.querySelector<HTMLButtonElement>('[aria-label="Remove ritual Uncommon Ritual 1"]')!
    await act(async () => remove.click())
    await render()
    expect(heading()?.textContent).toBe('Rituals 6/6')
    confirm.mockReturnValue(true)
    await act(async () => remove.click())
    await render()
    expect(confirm).toHaveBeenCalledTimes(2)
    expect(c.automaticFeatChoices?.[slots[0].key]).toBe('')
    expect(heading()?.textContent).toContain('Rituals 5/6')
    expect([...container.querySelectorAll('.spell-category-tabs button')].map(button => button.textContent)).toContain('Rituals 5/6')
    await act(async () => container.querySelector<HTMLButtonElement>('button[aria-label="Add ritual"]')!.click())
    const replacement = document.querySelector<HTMLButtonElement>(`[aria-label="Add ritual picker"] [aria-label="Select ${rituals[0].name} (02)"]`)!
    expect(replacement.getAttribute('aria-label')).toBe(`Select ${rituals[0].name} (02)`)
    await act(async () => replacement.click())
    await render()
    expect(c.automaticFeatChoices?.[slots[0].key]).toBe(rituals[0].name)
    expect(heading()?.textContent).toBe('Rituals 6/6')
    const savedChoices = c.automaticFeatChoices
    c = { ...c, level: 3 }
    await render()
    expect(heading()).toBeUndefined()
    expect(c.automaticFeatChoices).toEqual(savedChoices)
    c = { ...c, level: 20 }
    await render()
    expect(heading()?.textContent).toBe('Rituals 6/6')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('clears repertoire selections only after confirmation and removes their etched copies', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
  const names = RUNESMITH_RUNES.filter(rune => rune.level <= 1).slice(0, 2).map(rune => rune.name)
  let c: Character = { ...base, className: 'Runesmith', level: 5, runicRepertoire: names, etchedRunes: [names[0]] }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = () => act(async () => root.render(<>{runesmithBuildChoices({ c, entries: [],
    save: patch => { c = { ...c, ...patch } } }).map(row => <div key={row.key}>{row.control}</div>)}</>))
  try {
    await render()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Clear Runic Repertoire 1"]')!.click())
    expect(c.runicRepertoire).toEqual(names)
    expect(c.etchedRunes).toEqual([names[0]])
    confirm.mockReturnValue(true)
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Clear Runic Repertoire 1"]')!.click())
    expect(confirm).toHaveBeenCalledTimes(2)
    expect(c.runicRepertoire).toEqual([names[1]])
    expect(c.etchedRunes).toEqual([])
    await render()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Runic Repertoire 2 feat"]')!.click())
    const buttons = [...document.querySelectorAll<HTMLButtonElement>('[aria-label="Runic Repertoire 2 feat picker"] .feat-modal-list button')]
    expect(buttons.some(button => button.textContent === names[1])).toBe(false)
    await act(async () => buttons.find(button => button.textContent === names[0])!.click())
    expect(c.runicRepertoire).toEqual([names[1], names[0]])
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})
