import { afterEach, expect, it, vi } from 'vitest'
import { confirmRemoval } from './confirmRemoval'

afterEach(() => vi.unstubAllGlobals())

it.each([false, true])('removes only after confirmation: %s', (accepted) => {
  const confirm = vi.fn(() => accepted)
  vi.stubGlobal('window', { confirm, dispatchEvent: vi.fn() })
  const remove = vi.fn()
  confirmRemoval('character "Test" and all its saved options', remove)
  expect(confirm).toHaveBeenCalledWith('Remove character "Test" and all its saved options?')
  expect(remove).toHaveBeenCalledTimes(accepted ? 1 : 0)
})

it('does not start an undo workflow after confirmation', () => {
  const dispatchEvent = vi.fn()
  vi.stubGlobal('window', { confirm: () => true, dispatchEvent })
  const remove = vi.fn()
  confirmRemoval('gear "Rope"', remove)
  expect(remove).toHaveBeenCalledOnce()
  expect(dispatchEvent).not.toHaveBeenCalled()
})

it('does not hide removal failures after confirmation', () => {
  vi.stubGlobal('window', { confirm: () => true, dispatchEvent: vi.fn() })
  expect(() => confirmRemoval('homebrew "Test"', () => { throw new Error('Delete failed') })).toThrow('Delete failed')
})
