import { getSettings } from './settings'
import type { Character } from './types'

export const SHOANTI_EMBLEMS = {
  'Unifying Emblem (Lyrune-Quah)': 'Vanishing Tracks',
  'Unifying Emblem (Shadde-Quah)': 'Cleanse Cuisine',
  'Unifying Emblem (Shriikirri-Quah)': 'Liberating Command',
  'Unifying Emblem (Shundar-Quah)': 'Thoughtful Gift',
  'Unifying Emblem (Sklar-Quah)': 'Concordant Choir',
  'Unifying Emblem (Skoan-Quah)': 'Ventriloquism',
  'Unifying Emblem (Tamiir-Quah)': 'Tailwind',
} as const

export function shoantiEmblemAvailable(c: Character) {
  return getSettings().shoantiUnifyingEmblem && c.systems.includes('pf2e')
    && c.ethnicity?.trim().toLowerCase() === 'shoanti'
}

export function selectedShoantiEmblem(c: Character) {
  if (!shoantiEmblemAvailable(c)) return undefined
  const quah = c.feats.find(feat => feat.name === 'Quah Bond' && feat.choice)?.choice?.split(' - ')[0].trim()
  const emblem = `Unifying Emblem (${quah})`
  return quah && Object.hasOwn(SHOANTI_EMBLEMS, emblem) ? emblem : undefined
}
