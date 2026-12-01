// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { Achievements } from './Achievements'
import type { Character } from './types'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

it('shows Pathfinder Society training checked and locked even without loaded achievement content', async () => {
  const c: Character = { id: 'test', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = vi.fn()
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  await act(async () => root.render(<Achievements c={c} entries={[]} save={save} />))
  const details = container.querySelector('details')!
  await act(async () => { details.open = true; details.dispatchEvent(new Event('toggle')) })
  const checkbox = container.querySelector<HTMLInputElement>('input[type=checkbox]')!
  expect(checkbox.closest('label')?.textContent).toContain('Trained with the Pathfinder Society')
  expect(checkbox.checked).toBe(true)
  expect(checkbox.disabled).toBe(true)
  expect(save).not.toHaveBeenCalled()
  await act(async () => root.unmount())
  container.remove()
})
