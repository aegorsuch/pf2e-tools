export function formatSenses(value: string) {
  return value
    .replace(/\bmotion sense\b/gi, 'Motion Sense')
    .replace(/\((precise|imprecise|vague),\s*(\d+)\s*(?:feet|foot|ft\.?)\)/gi,
      (_, precision: string, range: string) => `(${precision[0].toUpperCase()}${precision.slice(1).toLowerCase()}) ${range}`)
    .replace(/\((precise|imprecise|vague)\)(?:\s+(\d+)\s*(?:feet|foot|ft\.?))?/gi,
      (_, precision: string, range?: string) => `(${precision[0].toUpperCase()}${precision.slice(1).toLowerCase()})${range ? ` ${range}` : ''}`)
    .replace(/^([a-z])/, letter => letter.toUpperCase())
    .replace(/(,\s*)([a-z])(?=[^,()]*\((?:precise|imprecise|vague)\))/gi,
      (_, prefix: string, letter: string) => prefix + letter.toUpperCase())
}
