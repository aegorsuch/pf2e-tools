import { expect, it } from 'vitest'
import { characterSaveKey, slotlessKey } from './characterMemo'
import type { Character } from './types'

it('ignores only root slot bookkeeping and pictures when comparing characters', () => {
  const character: Character = {
    id: 'one', name: 'Goblin', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Feat', type: 'Ancestry Feat', level: 1, choice: 'original' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 1,
  }
  const updated = { ...character, updatedAt: 2, picture: { id: 'picture', name: 'portrait', dataUrl: 'data:image/png;base64,AA==' },
    extraSlots: [{ category: 'skill' as const, level: 1, count: 1 }], dismissedFeatSlots: ['skill:1:0'] }
  expect(slotlessKey(updated)).toBe(slotlessKey(character))
  expect(slotlessKey({ ...updated, feats: [{ ...character.feats[0], choice: 'changed' }] }))
    .not.toBe(slotlessKey(character))
  const nested = { ...character, feats: [{ ...character.feats[0], updatedAt: 1 }] }
  const changedNested = { ...nested, feats: [{ ...nested.feats[0], updatedAt: 2 }] }
  expect(slotlessKey(changedNested)).not.toBe(slotlessKey(nested))
  expect(characterSaveKey({ ...character, updatedAt: 2, picture: updated.picture })).toBe(characterSaveKey(character))
  expect(characterSaveKey(updated)).not.toBe(characterSaveKey(character))
  expect(characterSaveKey(changedNested)).not.toBe(characterSaveKey(nested))
})
