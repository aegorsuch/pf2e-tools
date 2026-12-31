const speedPattern = /(^|[,;]\s*)((?:land|climb|fly|swim|burrow)\s+)?(\d+)(\s*(?:feet|foot|ft)\b)/gi

export function highestMinionSpeeds(speed: string) {
  const highest = Math.max(0, ...[...speed.matchAll(speedPattern)].map(match => Number(match[3])))
  return speed.replace(speedPattern, (match, prefix: string, movement: string | undefined, feet: string, unit: string) =>
    Number(feet) > 0 ? `${prefix}${movement ?? ''}${highest}${unit}` : match)
}
