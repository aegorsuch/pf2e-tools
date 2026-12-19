import { getDocument, GlobalWorkerOptions, PermissionFlag, type PDFDocumentProxy, type PDFPageProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { adventurePdfHash, MAX_ADVENTURE_PDF_BYTES, pageCrop, type Adventure, type PageCrop } from './adventures'
export { adventurePdfError } from './adventures'

GlobalWorkerOptions.workerSrc = workerUrl

export async function readAdventurePdf(file: Blob) {
  if (!file.size) throw new Error('The PDF is empty.')
  if (file.size > MAX_ADVENTURE_PDF_BYTES) throw new Error('Adventure PDFs must be 256 MiB or smaller.')
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (!new TextDecoder().decode(bytes.subarray(0, 1024)).includes('%PDF-'))
    throw new Error('Choose a valid PDF file.')
  return bytes
}

export function createAdventurePdfTask(bytes: Uint8Array) {
  return getDocument({
    data: bytes,
    enableXfa: false,
    useSystemFonts: true,
    cMapUrl: `${import.meta.env.BASE_URL}pdfjs/cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${import.meta.env.BASE_URL}pdfjs/standard_fonts/`,
    wasmUrl: `${import.meta.env.BASE_URL}pdfjs/wasm/`,
    iccUrl: `${import.meta.env.BASE_URL}pdfjs/iccs/`,
  })
}

export async function canCopyAdventurePdf(document: Pick<PDFDocumentProxy, 'getPermissions'>) {
  const permissions = await document.getPermissions()
  return permissions === null || permissions.has(PermissionFlag.COPY)
}

export async function validateAdventurePdfAttachment(adventure: Adventure, file: Blob) {
  const bytes = await readAdventurePdf(file)
  if (!adventure.pdfHash) throw new Error('Back up from the device containing the original PDF before attaching it here.')
  if (await adventurePdfHash(bytes) !== adventure.pdfHash) throw new Error('Choose the same original PDF used for this adventure.')
  const task = createAdventurePdfTask(bytes)
  try {
    const document = await task.promise
    if (document.numPages !== adventure.pageCount) throw new Error('The PDF page count does not match this adventure.')
    return await canCopyAdventurePdf(document)
  } finally { await task.destroy() }
}

export function adventurePageText(content: Awaited<ReturnType<PDFPageProxy['getTextContent']>>) {
  return content.items.map(item => 'str' in item ? item.str + (item.hasEOL ? '\n' : ' ') : '').join('').trim()
}

export async function adventureMapImage(canvas: HTMLCanvasElement, selection: PageCrop): Promise<Blob> {
  const crop = pageCrop(selection)
  const target = document.createElement('canvas')
  target.width = Math.max(1, Math.round(canvas.width * crop.width / 100))
  target.height = Math.max(1, Math.round(canvas.height * crop.height / 100))
  const context = target.getContext('2d')
  if (!context || !canvas.width || !canvas.height) throw new Error('The PDF page is not ready for map export.')
  context.drawImage(canvas, canvas.width * crop.x / 100, canvas.height * crop.y / 100,
    canvas.width * crop.width / 100, canvas.height * crop.height / 100, 0, 0, target.width, target.height)
  const image = await new Promise<Blob>((resolve, reject) => target.toBlob(blob =>
    blob ? resolve(blob) : reject(new Error('Could not create the map image.')), 'image/png'))
  if (image.size > 8 * 1024 * 1024) throw new Error('Map image exceeds 8 MB. Select a smaller map area.')
  return image
}
