// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { StatusesContent } from './StatusesSection'
import type { Character } from './types'

it('toggles Sneak Attack and opens details with one click', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const showModal = vi.fn(function (this: HTMLDialogElement) { this.setAttribute('open', '') })
  const previousShowModal = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal')
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: showModal })
  const initial: Character = { id: 'sneak', name: 'Test', systems: ['pf2e'], className: 'Fighter', level: 4,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Sneak Attacker', type: 'Archetype Feat', level: 4 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  function Harness({ locked = false }: { locked?: boolean }) {
    const [c, setCharacter] = useState(locked ? { ...initial, level: 8, feats: [...initial.feats,
      { name: 'Sly Striker', type: 'Archetype Feat', level: 8 }] } : initial)
    return <StatusesContent c={c} entries={[]} save={patch => setCharacter(current => ({ ...current, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Harness />))
    const checkbox = container.querySelector<HTMLInputElement>('[aria-label="Sneak Attack status"]')!
    expect(checkbox.checked).toBe(false)
    await act(async () => checkbox.click())
    expect(showModal).toHaveBeenCalledOnce()
    expect(container.querySelector('dialog[open]')?.textContent).toContain('1d4 precision damage')
    expect(checkbox.checked).toBe(true)
    await act(async () => root.render(<Harness key="locked" locked />))
    const locked = container.querySelector<HTMLInputElement>('[aria-label="Sneak Attack status"]')!
    expect(locked.checked).toBe(true)
    expect(locked.getAttribute('aria-readonly')).toBe('true')
    await act(async () => locked.click())
    expect(showModal).toHaveBeenCalledTimes(2)
    expect(locked.checked).toBe(true)
    expect(container.querySelector('dialog[open]')?.textContent).toContain('1d6 precision damage')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    if (previousShowModal) Object.defineProperty(HTMLDialogElement.prototype, 'showModal', previousShowModal)
    else Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    vi.unstubAllGlobals()
  }
})
