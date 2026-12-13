// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { skillMasterySlots, ranksAt } from './builder'
import { SkillsSection } from './SkillsSection'
import { getSettings, updateSettings } from './settings'
import type { Character } from './types'

it.each([false, true])('spends Skill Mastery increases on different skills with token conversion %s', async conversion => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const previous = getSettings()
  updateSettings({ skillTokenConversion: conversion, pathfinderAgent: false })
  let c: Character = { id: 'mastery', name: 'Test', systems: ['pf2e'], className: 'Fighter', level: 8,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    skillPicks: ['Acrobatics', 'Athletics', 'Society', 'Nature'],
    skillIncreases: { '3': 'Acrobatics', '5': 'Society', '7': 'Nature' },
    feats: [{ name: 'Skill Mastery (Rogue)', type: 'Archetype Feat', level: 8, slot: 'archetype:8:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const div = document.createElement('div')
  const root = createRoot(div)
  const render = async () => act(async () => root.render(<SkillsSection c={c} entries={[]} part="skills"
    save={patch => { c = { ...c, ...patch } }} />))
  try {
    await render()
    const expert = div.querySelector<HTMLButtonElement>('[aria-label="Athletics Expert"]')!
    expect(expert.disabled).toBe(false)
    await act(async () => expert.click())
    await render()
    const grant = skillMasterySlots(c)[0]
    expect(c.skillIncreases).toEqual(expect.objectContaining({ [grant.expert]: 'Athletics' }))
    await act(async () => div.querySelector<HTMLButtonElement>('[aria-label="Acrobatics Master"]')!.click())
    await render()
    expect(c.skillIncreases?.[grant.master]).toBe('Acrobatics')
    expect(ranksAt(c, [])).toMatchObject({ Acrobatics: 3, Athletics: 2 })
  } finally {
    await act(async () => root.unmount())
    updateSettings({ skillTokenConversion: previous.skillTokenConversion, pathfinderAgent: previous.pathfinderAgent })
    vi.unstubAllGlobals()
  }
})
