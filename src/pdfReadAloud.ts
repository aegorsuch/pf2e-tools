import { OPS, type PDFPageProxy } from 'pdfjs-dist'

type Operators = Pick<Awaited<ReturnType<PDFPageProxy['getOperatorList']>>, 'fnArray' | 'argsArray'>

function narrationColor(color: string | null) {
  if (!color || !/^#[0-9a-f]{6}$/i.test(color)) return false
  const red = parseInt(color.slice(1, 3), 16), green = parseInt(color.slice(3, 5), 16), blue = parseInt(color.slice(5, 7), 16)
  return red >= 60 && red > green * 1.5 && red > blue * 1.5
}

function glyphText(value: unknown): string {
  if (!Array.isArray(value)) return ''
  return value.map((glyph: unknown) => {
    if (typeof glyph === 'number') return glyph < -100 ? ' ' : ''
    return glyph && typeof glyph === 'object' && 'unicode' in glyph && typeof glyph.unicode === 'string' ? glyph.unicode : ''
  }).join('')
}

function fillColor(args: unknown): string | null {
  if (typeof args === 'undefined') return null
  let values = Array.isArray(args) ? args : [args]
  if (values.length === 1 && Array.isArray(values[0])) values = values[0]
  if (values.length >= 3 && values.slice(0, 3).every(value => typeof value === 'number'))
    return `#${values.slice(0, 3).map(value =>
      Math.round(Math.max(0, Math.min(1, value)) * 255).toString(16).padStart(2, '0')).join('')}`
  if (typeof values[0] === 'string' && /^#[0-9a-f]{6}$/i.test(values[0])) return values[0]
  return null
}

export function pdfReadAloudPassages(operators: Operators): string[] {
  let color: string | null = null
  const stack: (string | null)[] = []
  const groups: { color: string | null; lines: string[] }[] = []
  for (let index = 0; index < operators.fnArray.length; index++) {
    const operation = operators.fnArray[index], args: unknown = operators.argsArray[index]
    if (operation === OPS.save) stack.push(color)
    else if (operation === OPS.restore) color = stack.pop() ?? null
    else if (operation === OPS.setFillRGBColor)
      color = fillColor(args)
    else if (operation === OPS.showText && Array.isArray(args)) {
      const line = glyphText(args[0]).trim()
      if (!line) continue
      let group = groups.at(-1)
      if (!group || group.color !== color) {
        group = { color, lines: [] }
        groups.push(group)
      }
      group.lines.push(line)
    }
  }
  return groups.filter(group => narrationColor(group.color)).flatMap(group => {
    const lines = group.lines.slice()
    while (lines.length > 1 && lines[0].length < 80 && !/[.!?:"\u201c\u201d]/.test(lines[0])) lines.shift()
    const text = lines.join('\n').replace(/\u00ad\n?/g, '').replace(/-\n(?=[a-z])/g, '').replace(/\s+/g, ' ').trim()
    const heading = text.length < 100 || /^[\s\d]*(?:A\d|B\d|CHAPTER|PART|GETTING STARTED|UPPER DECK|LOWER DECK)\b/i.test(text)
    return text.length >= 120 && text.length <= 8000 && !heading ? [text] : []
  })
}
