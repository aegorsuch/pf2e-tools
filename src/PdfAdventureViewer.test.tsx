// @vitest-environment jsdom
import { act, createRef } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getPage: vi.fn(), load: vi.fn(), destroy: vi.fn(), ready: vi.fn(), text: vi.fn(), cancel: vi.fn(), cleanup: vi.fn(), operators: vi.fn(),
}))
vi.mock('./pdfAdventure', () => ({
  readAdventurePdf: async () => new Uint8Array([1]),
  createAdventurePdfTask: () => ({ promise: mocks.load(), destroy: mocks.destroy }),
  adventurePdfError: (error: Error) => error.message,
  adventurePageText: () => 'Synthetic text',
}))
import { PdfAdventureViewer } from './PdfAdventureViewer'

let root: Root
let container: HTMLDivElement
let file: Blob
let canvasRef: ReturnType<typeof createRef<HTMLCanvasElement>>
let pending: { resolve: () => void; reject: (error: Error) => void }[]
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.clearAllMocks()
  mocks.destroy.mockResolvedValue(undefined)
  file = new Blob(['pdf'])
  canvasRef = createRef<HTMLCanvasElement>()
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  pending = []
  mocks.load.mockResolvedValue({ getPage: mocks.getPage })
  mocks.text.mockResolvedValue({ items: [] })
  mocks.operators.mockResolvedValue({ fnArray: [], argsArray: [] })
  mocks.getPage.mockImplementation(async () => ({
    getViewport: ({ scale }: { scale: number }) => ({ width: 300 * scale, height: 200 * scale }),
    getTextContent: mocks.text,
    getOperatorList: mocks.operators,
    cleanup: mocks.cleanup,
    render: () => {
      let rejectRender: (error: Error) => void = () => {}
      const promise = new Promise<void>((resolve, reject) => { pending.push({ resolve, reject }); rejectRender = reject })
      return { promise, cancel: () => { mocks.cancel(); rejectRender(new Error('Rendering cancelled')) } }
    },
  }))
})
afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
})
async function render(page = 1, canCopy = true) {
  await act(async () => root.render(<PdfAdventureViewer file={file} page={page} canCopy={canCopy}
    canvasRef={canvasRef} onReady={mocks.ready} crop={{ x: 0, y: 0, width: 100, height: 100 }}
    cropping={false} onCrop={() => {}} />))
}

it('cancels obsolete page renders, hides unfinished pages, and destroys the PDF worker on close', async () => {
  await render()
  expect(container.querySelector('input[type="range"]')).toBeNull()
  expect(container.textContent).not.toContain('PDF zoom')
  expect(canvasRef.current?.width).toBe(600)
  expect(canvasRef.current?.style.visibility).toBe('hidden')
  await render(2)
  expect(mocks.cancel).toHaveBeenCalledOnce()
  await act(async () => pending[1].resolve())
  expect(mocks.ready).toHaveBeenCalledExactlyOnceWith(2, 'Synthetic text', [])
  expect(canvasRef.current?.style.visibility).toBe('visible')
  expect(container.querySelector('[role="alert"]')).toBeNull()
  await act(async () => root.unmount())
  expect(mocks.destroy).toHaveBeenCalledOnce()
})

it('renders restricted documents without extracting their text', async () => {
  await render(1, false)
  await act(async () => pending[0].resolve())
  expect(mocks.text).not.toHaveBeenCalled()
  expect(mocks.operators).not.toHaveBeenCalled()
  expect(mocks.ready).toHaveBeenCalledWith(1, '', [])
})

it('reports page failures instead of exposing a stale page as ready', async () => {
  await render()
  await act(async () => pending[0].reject(new Error('Invalid page data')))
  expect(container.querySelector('[role="alert"]')?.textContent).toContain('Invalid page data')
  expect(mocks.ready).not.toHaveBeenCalled()
  expect(canvasRef.current?.style.visibility).toBe('hidden')
})
