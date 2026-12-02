import { expect, it } from 'vitest'
import { formatSenses } from './senseDisplay'

it('formats sense precision and ranges without changing unrelated sense details', () => {
  expect(formatSenses('low-light vision, scent (imprecise) 30 feet, hearing (precise, 20 feet)'))
    .toBe('Low-light vision, Scent (Imprecise) 30, Hearing (Precise) 20')
  expect(formatSenses('Thoughtsense (vague) 30 feet')).toBe('Thoughtsense (Vague) 30')
  expect(formatSenses('motion sense (imprecise) 30 feet')).toBe('Motion Sense (Imprecise) 30')
  expect(formatSenses('Detect magic (30-foot emanation, rank 2)')).toBe('Detect magic (30-foot emanation, rank 2)')
})
