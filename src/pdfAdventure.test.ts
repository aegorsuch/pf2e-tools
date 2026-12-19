import { expect, it, vi } from 'vitest'
import { getDocument, GlobalWorkerOptions, PermissionFlag } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { adventureMapImage, adventurePageText, canCopyAdventurePdf, readAdventurePdf } from './pdfAdventure'
import { validateAdventurePdfAttachment } from './pdfAdventure'
import { adventurePdfHash, type Adventure } from './adventures'
import { GlobalWorkerOptions as ModernWorkerOptions } from 'pdfjs-dist'

function syntheticPdf() {
  const stream = 'BT /F1 12 Tf 30 150 Td (Synthetic adventure gate.) Tj ET'
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 200] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`]
  let pdf = '%PDF-1.4\n'
  const offsets = objects.map((object, index) => {
    const offset = pdf.length
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`
    return offset
  })
  const xref = pdf.length
  pdf += `xref\n0 6\n0000000000 65535 f \n${offsets.map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}`
  pdf += `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return new Blob([pdf], { type: 'application/pdf' })
}

it('parses an original synthetic PDF and extracts actual page text with PDF.js', async () => {
  GlobalWorkerOptions.workerSrc = new URL('../node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs', import.meta.url).href
  const task = getDocument({ data: await readAdventurePdf(syntheticPdf()), useSystemFonts: true })
  try {
    const document = await task.promise
    expect(document.numPages).toBe(1)
    expect(await canCopyAdventurePdf(document)).toBe(true)
    const page = await document.getPage(1)
    expect(adventurePageText(await page.getTextContent())).toContain('Synthetic adventure gate.')
    const viewport = page.getViewport({ scale: 2 })
    const factory = document.canvasFactory
    if (!('create' in factory) || typeof factory.create !== 'function'
      || !('destroy' in factory) || typeof factory.destroy !== 'function') throw new Error('PDF.js canvas factory is unavailable')
    const create = factory.create.bind(factory), destroy = factory.destroy.bind(factory)
    const target = create(viewport.width, viewport.height)
    try {
      await page.render({ canvas: target.canvas, canvasContext: target.context, viewport }).promise
      const pixels: Uint8ClampedArray = target.context.getImageData(0, 0, viewport.width, viewport.height).data
      let ink = 0
      for (let index = 0; index < pixels.length; index += 4)
        if (pixels[index] < 128 && pixels[index + 1] < 128 && pixels[index + 2] < 128 && pixels[index + 3] > 0) ink++
      expect(ink).toBeGreaterThan(20)
      const crops: typeof target[] = []
      vi.stubGlobal('document', { createElement: () => {
        const crop = create(1, 1)
        crops.push(crop)
        crop.canvas.toBlob = (callback: BlobCallback, type: string) => callback(new Blob([crop.canvas.toBuffer(type)], { type }))
        return crop.canvas
      } })
      try {
        const image = await adventureMapImage(target.canvas, { x: 25, y: 25, width: 50, height: 50 })
        expect(image.type).toBe('image/png')
        const header = new DataView(await image.arrayBuffer())
        expect(header.getUint32(16)).toBe(300)
        expect(header.getUint32(20)).toBe(200)
      } finally {
        vi.unstubAllGlobals()
        crops.forEach(crop => destroy(crop))
      }
    } finally { destroy(target) }
  } finally { await task.destroy() }
})

it('rejects empty, invalid, and over-limit files before loading a PDF worker', async () => {
  await expect(readAdventurePdf(new Blob())).rejects.toThrow('empty')
  await expect(readAdventurePdf(new Blob(['not a PDF']))).rejects.toThrow('valid PDF')
  const oversized = syntheticPdf()
  Object.defineProperty(oversized, 'size', { value: 256 * 1024 * 1024 + 1 })
  const read = vi.spyOn(oversized, 'arrayBuffer')
  await expect(readAdventurePdf(oversized)).rejects.toThrow('256 MiB')
  expect(read).not.toHaveBeenCalled()
  const boundary = syntheticPdf()
  Object.defineProperty(boundary, 'size', { value: 256 * 1024 * 1024 })
  expect((await readAdventurePdf(boundary)).length).toBeGreaterThan(0)
})

it('honors PDF.js Set-based copying permissions', async () => {
  expect(await canCopyAdventurePdf({ getPermissions: async () => null })).toBe(true)
  expect(await canCopyAdventurePdf({ getPermissions: async () => new Set([PermissionFlag.COPY]) })).toBe(true)
  expect(await canCopyAdventurePdf({ getPermissions: async () => new Set([PermissionFlag.PRINT]) })).toBe(false)
})

it('validates matching restored PDFs and rejects changed bytes or page counts before attachment', async () => {
  ModernWorkerOptions.workerSrc = new URL('../node_modules/pdfjs-dist/build/pdf.worker.mjs', import.meta.url).href
  const file = syntheticPdf()
  const adventure: Adventure = { id: 'book', title: 'Synthetic', fileName: 'test.pdf', pageCount: 1,
    currentPage: 1, canCopy: false, notes: '', bookmarks: [], status: 'in-progress', updatedAt: 1,
    pdfHash: await adventurePdfHash(await readAdventurePdf(file)) }
  expect(await validateAdventurePdfAttachment(adventure, file)).toBe(true)
  expect(adventure.canCopy).toBe(false)
  await expect(validateAdventurePdfAttachment({ ...adventure, pageCount: 2 }, file)).rejects.toThrow('page count')
  await expect(validateAdventurePdfAttachment({ ...adventure, pdfHash: 'different' }, file)).rejects.toThrow('same original PDF')
})
