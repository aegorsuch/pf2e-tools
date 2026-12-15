import type { Character } from './types'

export function migrateVersatileRacket(c: Character): Character {
  const targets = c.feats.filter(feat => feat.name === 'Versatile Rogue'
    && (!feat.sourceId || feat.sourceId === 'homebrew:versatile-rogue'))
  if (!targets.length) return c
  const occupied = new Set(c.feats.flatMap(feat => feat.slot ? [feat.slot] : []))
  const moves = new Map<string, string>()
  let extra = 0
  const existingExtra = c.extraSlots.filter(slot => slot.category === 'class' && slot.level === 12)
    .reduce((sum, slot) => sum + slot.count, 0)
  const feats = c.feats.map(feat => {
    if (!targets.includes(feat)) return feat
    const oldSlot = feat.slot
    if (oldSlot && /^class:10:\d+$/.test(oldSlot)) {
      let n = 0
      while (occupied.has(`class:12:${n}`)) n++
      const newSlot = `class:12:${n}`
      occupied.add(newSlot)
      extra = Math.max(extra, n - existingExtra)
      moves.set(oldSlot, newSlot)
      return { ...feat, name: 'Versatile Racket', level: 12, takenLevel: 12, slot: newSlot }
    }
    return { ...feat, name: 'Versatile Racket', level: 12 }
  }).map(feat => {
    for (const [from, to] of moves) {
      if (feat.slot === `archetype:1:eldritch-trickster:${from}`)
        return { ...feat, slot: `archetype:1:eldritch-trickster:${to}`, takenLevel: 12 }
    }
    return feat
  })
  return { ...c, feats, extraSlots: extra > 0
    ? [...c.extraSlots, { category: 'class', level: 12, count: extra }] : c.extraSlots }
}
