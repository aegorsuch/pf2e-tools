import type { Character } from './types'

export type Ability = keyof Character['abilities']
export const ABILITIES: Ability[] = ['str', 'dex', 'con', 'int', 'wis', 'cha']
export const ABILITY_LABEL: Record<Ability, string> = {
  str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma',
}
export const ABILITY_NAMES: Record<string, Ability> = {
  strength: 'str', dexterity: 'dex', constitution: 'con', intelligence: 'int', wisdom: 'wis', charisma: 'cha',
}
export const parseAbilities = (value: unknown) =>
  (typeof value === 'string' ? value.split(',').map(token => token.trim()).filter(Boolean) : [])
    .flatMap(token => ABILITY_NAMES[token.toLowerCase()] ? [ABILITY_NAMES[token.toLowerCase()]] : [])
