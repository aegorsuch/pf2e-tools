import { memo, useEffect, useRef, useState, type RefObject } from 'react'
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import { adventurePageText, adventurePdfError, createAdventurePdfTask, readAdventurePdf } from './pdfAdventure'
import type { PageCrop } from './adventures'

export const PdfAdventureViewer = memo(function PdfAdventureViewer({ file, page, canCopy, canvasRef, onReady, crop, cropping, onCrop }: {
  file: Blob; page: number; canCopy: boolean; canvasRef: RefObject<HTMLCanvasElement | null>
  onReady: (page: number, text: string) => void; crop: PageCrop; cropping: boolean; onCrop: (crop: PageCrop) => void
}) {
  const [document, setDocument] = useState<PDFDocumentProxy | null>(null)
  const [error, setError] = useState('')
  const [rendered, setRendered] = useState(0)
  const [zoom, setZoom] = useState(100)
  const frame = useRef<HTMLDivElement>(null)
  const start = useRef<{ x: number; y: number } | null>(null)
  useEffect(() => {
    let live = true
    let task: PDFDocumentLoadingTask | undefined
    void readAdventurePdf(file).then(bytes => {
      if (!live) return
      task = createAdventurePdfTask(bytes)
      return task.promise
    }).then(document => {
      if (document && live) setDocument(document)
    }).catch(error => { if (live) setError(`Could not open PDF: ${adventurePdfError(error)}`) })
    return () => {
      live = false
      if (task) void task.destroy().catch(error => console.error('Could not close PDF worker:', error))
    }
  }, [file])
  useEffect(() => {
    if (!document || !canvasRef.current) return
    let live = true
    let render: RenderTask | undefined
    void document.getPage(page).then(async pdfPage => {
      if (!live) return
      const base = pdfPage.getViewport({ scale: 1 })
      if (![base.width, base.height].every(value => Number.isFinite(value) && value > 0))
        throw new Error('This PDF page has invalid dimensions.')
      const viewport = pdfPage.getViewport({ scale: Math.min(2, 1400 / base.width, 2000 / base.height) })
      const canvas = canvasRef.current
      if (!canvas) return
      canvas.width = Math.ceil(viewport.width)
      canvas.height = Math.ceil(viewport.height)
      render = pdfPage.render({ canvas, viewport })
      try {
        const [, text] = await Promise.all([render.promise,
          canCopy ? pdfPage.getTextContent().then(adventurePageText) : Promise.resolve('')])
        if (live) { setRendered(page); setError(''); onReady(page, text) }
      } finally { pdfPage.cleanup() }
    }).catch(error => { if (live) setError(`Could not render PDF page: ${adventurePdfError(error)}`) })
    return () => { live = false; render?.cancel() }
  }, [document, page, canCopy, canvasRef, onReady])
  const pointAt = (clientX: number, clientY: number) => {
    const bounds = frame.current?.getBoundingClientRect()
    if (!bounds || !bounds.width || !bounds.height) return null
    return { x: Math.max(0, Math.min(100, (clientX - bounds.left) / bounds.width * 100)),
      y: Math.max(0, Math.min(100, (clientY - bounds.top) / bounds.height * 100)) }
  }
  return <div className="adventure-pdf">
    {error && <p role="alert">{error}</p>}
    {!error && rendered !== page && <p role="status">Loading PDF page {page}...</p>}
    <label>PDF zoom<input type="range" min={50} max={200} value={zoom} onChange={event => setZoom(Number(event.target.value))} /></label>
    <div className="adventure-pdf-scroll">
      <div ref={frame} className={`adventure-pdf-frame${cropping ? ' adventure-pdf-cropping' : ''}`} style={{ width: `${zoom}%` }}
        onPointerDown={event => {
          if (!cropping || event.button !== 0 || rendered !== page) return
          start.current = pointAt(event.clientX, event.clientY)
          event.currentTarget.setPointerCapture(event.pointerId)
          event.preventDefault()
        }}
        onPointerMove={event => {
          const from = start.current
          const to = pointAt(event.clientX, event.clientY)
          if (!from || !to) return
          const width = Math.abs(to.x - from.x), height = Math.abs(to.y - from.y)
          if (width > 0 && height > 0) onCrop({ x: Math.min(from.x, to.x), y: Math.min(from.y, to.y), width, height })
        }}
        onPointerUp={() => { start.current = null }}
        onPointerCancel={() => { start.current = null }}>
        <canvas ref={canvasRef} aria-label={`PDF page ${page}`} aria-busy={rendered !== page}
          style={{ visibility: rendered === page ? 'visible' : 'hidden' }} />
        {cropping && <div className="adventure-crop-selection" aria-hidden="true"
          style={{ left: `${crop.x}%`, top: `${crop.y}%`, width: `${crop.width}%`, height: `${crop.height}%` }} />}
      </div>
    </div>
  </div>
})
