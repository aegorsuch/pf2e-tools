import { cpSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const target = resolve('public', 'pdfjs')
mkdirSync(target, { recursive: true })
for (const directory of ['cmaps', 'standard_fonts', 'wasm', 'iccs']) {
  cpSync(resolve('node_modules', 'pdfjs-dist', directory), resolve(target, directory), { recursive: true })
}
cpSync(resolve('node_modules', 'pdfjs-dist', 'LICENSE'), resolve(target, 'LICENSE'))
