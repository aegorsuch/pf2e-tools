import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, newId } from './db'
import { confirmRemoval } from './confirmRemoval'
import { AddIcon } from './Icons'
import { createEncounter } from './encounters'
import {
  addAdventureBookmark, adventureContext, adventurePage, adventurePdfError, linkAdventureEncounter, pageCrop,
  captureAdventureScenePrompt, updateAdventureBookmark,
  adventurePdfHash, deleteAdventureMetadata,
  adventurePdfTitle, normalizeAdventureTitle,
  removeAdventureBookmark,
  sameAdventurePdfBackup,
  type Adventure, type AdventureStatus, type PageCrop,
} from './adventures'
import './AdventureWorkspace.css'
import { AdventurePlay } from './AdventurePlay'
import { AdventureChoices } from './AdventureChoices'
import { AdventureObjectives } from './AdventureObjectives'
import { AdventurePdfBackupControls } from './AdventurePdfBackup'
import { selectAdventureScene, startAdventureScene } from './adventureSession'
import type { Character } from './types'

const PdfAdventureViewer = lazy(() => import('./PdfAdventureViewer').then(module => ({ default: module.PdfAdventureViewer })))
type AdventureChange = (change: (adventure: Adventure) => Adventure) => Promise<boolean>
export interface AdventureFocus { id: string; page: number }
const message = (error: unknown) => error instanceof Error ? error.message : String(error)

export function AdventureWorkspace({ initialFocus, initialId, onSelectAdventure, characters = [], onOpenEncounter }: {
  initialFocus?: AdventureFocus; initialId?: string; onSelectAdventure?: (id: string) => void
  characters?: Character[]; onOpenEncounter: (id: string) => void
}) {
  const [selectedId, setSelectedId] = useState(initialFocus?.id ?? initialId ?? '')
  const [error, setError] = useState('')
  const [importing, setImporting] = useState(false)
  const [pdfBusy, setPdfBusy] = useState(false)
  const [gmConnection, setGmConnection] = useState('')
  const focused = useRef(false)
  const importInput = useRef<HTMLInputElement>(null)
  const result = useLiveQuery(async () => {
    try { return { adventures: (await db.adventures.orderBy('updatedAt').reverse().toArray()).filter(adventure => !adventure.deleted)
      .sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base', numeric: true })), error: '' } }
    catch (error) { return { adventures: null, error: `Could not load adventures: ${message(error)}` } }
  }, [])
  const selected = result?.adventures?.find(adventure => adventure.id === selectedId)
  useEffect(() => {
    const ids = result?.adventures?.filter(adventure => normalizeAdventureTitle(adventure) !== adventure).map(adventure => adventure.id)
    if (!ids?.length) return
    void db.transaction('rw', db.adventures, async () => {
      for (const id of ids) {
        const latest = await db.adventures.get(id)
        if (!latest) continue
        const renamed = normalizeAdventureTitle(latest)
        if (renamed !== latest) await db.adventures.put(renamed)
      }
    }).catch(error => setError(`Could not rename adventure: ${message(error)}`))
  }, [result])
  const change: AdventureChange = useCallback(async transform => {
    setError('')
    try {
      await db.transaction('rw', db.adventures, async () => {
        const latest = await db.adventures.get(selectedId)
        if (!latest || latest.deleted) throw new Error('The adventure is no longer available.')
        const next = transform(latest)
        if (next !== latest) await db.adventures.put({ ...next, updatedAt: Math.max(Date.now(), latest.updatedAt + 1) })
      })
      return true
    } catch (error) { setError(`Could not save adventure: ${message(error)}`); return false }
  }, [selectedId])
  useEffect(() => {
    onSelectAdventure?.(selectedId)
  }, [selectedId, onSelectAdventure])
  useEffect(() => {
    if (focused.current || !selected || initialFocus?.id !== selected.id) return
    focused.current = true
    void change(adventure => adventurePage(adventure, initialFocus.page))
  }, [selected, initialFocus, change])
  const removeAdventure = async (snapshot: Adventure) => {
    setPdfBusy(true)
    let removedBackup = false
    try {
      if (snapshot.pdfBackup) {
        const { removeAdventurePdfBackup } = await import('./adventurePdfStorage')
        await removeAdventurePdfBackup(snapshot.id, snapshot.pdfBackup)
        removedBackup = true
      }
      await db.transaction('rw', db.adventures, db.adventureFiles, db.encounters, async () => {
        const latest = await db.adventures.get(snapshot.id)
        if (!latest) throw new Error('The adventure is no longer available.')
        if (!sameAdventurePdfBackup(latest.pdfBackup, snapshot.pdfBackup)) throw new Error('The PDF backup changed. Try deleting again.')
        await db.encounters.filter(encounter => encounter.adventure?.id === snapshot.id).modify(encounter => {
          delete encounter.adventure
          encounter.updatedAt = Date.now()
        })
        await db.adventureFiles.delete(snapshot.id)
        await db.adventures.put(deleteAdventureMetadata(latest))
      })
      setSelectedId(''); setError('')
    } catch (error) {
      setError(`${removedBackup ? 'Private PDF backup removed, but adventure deletion failed. Retry Delete adventure: '
        : 'Could not remove adventure: '}${message(error)}`)
    } finally { setPdfBusy(false) }
  }
  return <section className="adventure-workspace" aria-label="Adventure PDFs">
    <div className="adventure-library">
      <h3>Adventure PDFs</h3>
      <label>Adventure<select disabled={pdfBusy} value={selected?.id ?? ''} onChange={event => { setSelectedId(event.target.value); setError('') }}>
        <option value="">Select adventure</option>
        {result?.adventures?.map(adventure => <option key={adventure.id} value={adventure.id}>{adventure.title}</option>)}
      </select></label>
      <button type="button" className="icon-button" title="Import adventure PDF" aria-label="Import adventure PDF"
        disabled={importing || pdfBusy || !result?.adventures} onClick={() => importInput.current?.click()}><AddIcon /></button>
      <input ref={importInput} hidden aria-label="Import adventure PDF" type="file" accept="application/pdf,.pdf"
        disabled={importing || pdfBusy || !result?.adventures}
        onChange={async event => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (!file) return
          setError('')
          setImporting(true)
          try {
            const { readAdventurePdf, createAdventurePdfTask, canCopyAdventurePdf } = await import('./pdfAdventure')
            const bytes = await readAdventurePdf(file)
            const pdfHash = await adventurePdfHash(bytes)
            const task = createAdventurePdfTask(bytes)
            let pageCount: number
            let canCopy: boolean
            try {
              const document = await task.promise
              pageCount = document.numPages
              canCopy = await canCopyAdventurePdf(document)
            } finally { await task.destroy() }
            if (!Number.isInteger(pageCount) || pageCount < 1) throw new Error('The PDF has no pages.')
            const id = newId()
            const adventure: Adventure = { id, title: adventurePdfTitle(file.name),
              fileName: file.name, pageCount, currentPage: 1, canCopy, status: 'not-started', notes: '',
              bookmarks: [], updatedAt: Date.now(), pdfHash }
            await db.transaction('rw', db.adventures, db.adventureFiles, async () => {
              await db.adventureFiles.add({ id, file })
              await db.adventures.add(adventure)
            })
            setSelectedId(id)
          } catch (error) {
            setError(`Could not import PDF: ${adventurePdfError(error)}`)
          } finally { setImporting(false) }
        }} />
      {selected && <button type="button" disabled={pdfBusy} onClick={() => confirmRemoval(
        `adventure "${selected.title}", its local PDF${selected.pdfBackup ? ', and its private PDF backup' : ''}`,
        () => void removeAdventure(selected))}>Delete adventure</button>}
    </div>
    {!selected && <details className="adventure-ai">
      <summary>AI GM (optional)</summary>
      <button type="button" onClick={async () => {
        try {
          const { adventureGmStatus } = await import('./adventureGm')
          setGmConnection(await adventureGmStatus() ? 'AI GM ready' : 'AI GM unavailable: server-side OpenAI key is not configured.')
        } catch (error) { setGmConnection(`AI GM unavailable: ${message(error)}`) }
      }}>Check AI GM connection</button>
      {gmConnection && <p role="status">{gmConnection}</p>}
    </details>}
    {(error || result?.error) && <p role="alert">{error || result?.error}</p>}
    {importing && <p role="status">Importing PDF...</p>}
    {!result && <p role="status">Loading adventures...</p>}
    {result?.adventures?.length === 0 && <p>No adventure PDFs yet.</p>}
    {selected && <AdventureReader key={selected.id} adventure={selected} characters={characters} onChange={change}
      onPdfBusy={setPdfBusy} onOpenEncounter={onOpenEncounter} />}
  </section>
}

export function AdventureReader({ adventure, characters = [], onChange, onOpenEncounter, onPdfBusy }: {
  adventure: Adventure; characters?: Character[]; onChange: AdventureChange; onOpenEncounter: (id: string) => void
  onPdfBusy?: (busy: boolean) => void
}) {
  const fileResult = useLiveQuery(async () => {
    try {
      const record = await db.adventureFiles.get(adventure.id)
      return { file: record?.file ?? null, error: '' }
    } catch (error) { return { file: null, error: `Could not load PDF: ${message(error)}` } }
  }, [adventure.id])
  const encounterResult = useLiveQuery(async () => {
    try { return { encounters: await db.encounters.toArray(), error: '' } }
    catch (error) { return { encounters: null, error: `Could not load encounters: ${message(error)}` } }
  }, [])
  const [pageDraft, setPageDraft] = useState<string | null>(null)
  const [notesDraft, setNotesDraft] = useState<string | null>(null)
  const [bookmarkLabel, setBookmarkLabel] = useState('')
  const [creatingScene, setCreatingScene] = useState(false)
  const [bookmarkDrafts, setBookmarkDrafts] = useState<Record<string, Partial<{ notes: string; prompt: string }>>>({})
  const [pageResult, setPageResult] = useState<{ page: number; text: string } | null>(null)
  const [selection, setSelection] = useState('')
  const [crop, setCrop] = useState<PageCrop>({ x: 0, y: 0, width: 100, height: 100 })
  const [cropping, setCropping] = useState(false)
  const [encounterId, setEncounterId] = useState('')
  const [encounterName, setEncounterName] = useState('')
  const [location, setLocation] = useState('')
  const [exporting, setExporting] = useState(false)
  const [attaching, setAttaching] = useState(false)
  const [cloudBusy, setCloudBusy] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)
  const attachmentInput = useRef<HTMLInputElement>(null)
  const excerpt = useRef<HTMLTextAreaElement>(null)
  const ready = pageResult?.page === adventure.currentPage
  const encounters = encounterResult?.encounters ?? []
  const linked = encounters.filter(encounter => encounter.adventure?.id === adventure.id)
  const onReady = useCallback((page: number, text: string) => {
    setPageResult({ page, text })
    setSelection('')
  }, [])
  const jump = async (page: number) => {
    if (await onChange(value => adventurePage(value, page))) { setPageDraft(null); setSelection('') }
  }
  const getContext = (text: string) => adventureContext(adventure, adventure.currentPage, text, encounters)
  const exportMap = async () => {
    setError('')
    setStatus('')
    setExporting(true)
    try {
      if (!adventure.canCopy) throw new Error('This PDF restricts copying. Map export is disabled.')
      if (!ready || !canvas.current) throw new Error('Wait for the PDF page to finish loading.')
      pageCrop(crop)
      const target = encounters.find(encounter => encounter.id === encounterId)
      if (!target) throw new Error('Select an encounter.')
      if (target.mapImage) {
        let approved = false
        confirmRemoval('the existing encounter map image before replacing it', () => { approved = true })
        if (!approved) return
      }
      const { adventureMapImage } = await import('./pdfAdventure')
      const image = await adventureMapImage(canvas.current, crop)
      await db.transaction('rw', db.encounters, async () => {
        const latest = await db.encounters.get(target.id)
        if (!latest) throw new Error('The encounter is no longer available.')
        if (latest.updatedAt !== target.updatedAt) throw new Error('The encounter changed. Try exporting the map again.')
        await db.encounters.put({ ...linkAdventureEncounter(latest, adventure, adventure.currentPage, location),
          mapImage: image, updatedAt: Date.now() })
      })
      onOpenEncounter(target.id)
    } catch (error) { setError(`Could not export map: ${message(error)}`) }
    finally { setExporting(false) }
  }
  return <div className="adventure-reader">
    {(fileResult?.error || encounterResult?.error || error) && <p role="alert">{fileResult?.error || encounterResult?.error || error}</p>}
    {!fileResult && <p role="status">Loading saved PDF...</p>}
    <AdventurePdfBackupControls adventure={adventure} file={fileResult?.file ?? null} disabled={!fileResult || attaching}
      onChange={onChange} onBusy={busy => { setCloudBusy(busy); onPdfBusy?.(busy) }} />
    {fileResult?.file === null && <>
      <button type="button" title={adventure.fileName} aria-label={`Attach original PDF (${adventure.fileName})`}
        disabled={attaching || cloudBusy} onClick={() => attachmentInput.current?.click()}>Attach original PDF</button>
      <input ref={attachmentInput} hidden aria-label={`Attach original PDF (${adventure.fileName})`}
        type="file" accept="application/pdf,.pdf" disabled={attaching || cloudBusy} onChange={async event => {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (!file) return
        setError('')
        setAttaching(true)
        try {
          const { validateAdventurePdfAttachment } = await import('./pdfAdventure')
          const canCopy = await validateAdventurePdfAttachment(adventure, file)
          await db.transaction('rw', db.adventures, db.adventureFiles, async () => {
            const latest = await db.adventures.get(adventure.id)
            if (!latest || latest.deleted || latest.pdfHash !== adventure.pdfHash) throw new Error('The adventure changed. Try attaching again.')
            await db.adventureFiles.put({ id: adventure.id, file })
            if (latest.canCopy && !canCopy) await db.adventures.put({ ...latest, canCopy: false,
              updatedAt: Math.max(Date.now(), latest.updatedAt + 1) })
          })
        } catch (error) { setError(`Could not attach PDF: ${adventurePdfError(error)}`) }
        finally { setAttaching(false) }
      }} />
    </>}
    <div className="adventure-page-controls">
      <h3>{adventure.title}</h3>
      <button type="button" disabled={adventure.currentPage === 1} onClick={() => void jump(adventure.currentPage - 1)}>Previous page</button>
      <form onSubmit={event => { event.preventDefault(); void jump(Number(pageDraft ?? adventure.currentPage)) }}>
        <label>PDF page<input type="number" min={1} max={adventure.pageCount}
          value={pageDraft ?? adventure.currentPage} onChange={event => setPageDraft(event.target.value)} required /></label>
        <span>of {adventure.pageCount}</span><button>Go to page</button>
      </form>
      <button type="button" disabled={adventure.currentPage === adventure.pageCount}
        onClick={() => void jump(adventure.currentPage + 1)}>Next page</button>
    </div>
    <AdventurePlay adventure={adventure} characters={characters} onChange={onChange} onPage={page => void jump(page)}
      sourceText={ready ? selection || pageResult.text : ''} encounters={linked} onOpenEncounter={onOpenEncounter} />
    <div className="adventure-reading-layout">
      <div className="adventure-document">
        <div className="adventure-crop-controls">
          <button type="button" disabled={!ready || !adventure.canCopy} aria-pressed={cropping}
            onClick={() => setCropping(value => !value)}>Select map area</button>
          <button type="button" disabled={!adventure.canCopy} onClick={() => setCrop({ x: 0, y: 0, width: 100, height: 100 })}>Use whole page</button>
          <span>Map area: {Math.round(crop.width)}% x {Math.round(crop.height)}%</span>
        </div>
        <details className="adventure-crop-fields">
          <summary>Map crop</summary>
          <div>{([{ key: 'x', label: 'Crop left (%)' }, { key: 'y', label: 'Crop top (%)' },
            { key: 'width', label: 'Crop width (%)' }, { key: 'height', label: 'Crop height (%)' }] as const).map(field =>
            <label key={field.key}>{field.label}<input type="number" min={0} max={100} step="any" disabled={!adventure.canCopy}
              value={crop[field.key]} onChange={event => setCrop(value => ({ ...value, [field.key]: Number(event.target.value) }))} /></label>)}</div>
        </details>
        {fileResult?.file && <Suspense fallback={<p role="status">Loading PDF viewer...</p>}>
          <PdfAdventureViewer file={fileResult.file} page={adventure.currentPage} canCopy={adventure.canCopy}
            canvasRef={canvas} onReady={onReady} crop={crop} cropping={cropping && ready} onCrop={setCrop} />
        </Suspense>}
        {!adventure.canCopy && <p role="alert">This PDF restricts copying. Text and map export are disabled.</p>}
        {adventure.canCopy && <details className="adventure-text">
          <summary>Page text</summary>
          <textarea ref={excerpt} aria-label="Extracted page text" readOnly value={ready ? pageResult.text : ''}
            onSelect={() => {
              const field = excerpt.current
              setSelection(field ? field.value.slice(field.selectionStart, field.selectionEnd) : '')
            }} />
          {ready && !pageResult.text && <p role="status">No extractable text. Scanned pages need OCR.</p>}
          <div className="adventure-context-controls">
            <button type="button" disabled={!ready || !selection} onClick={async () => {
              setError('')
              try { await navigator.clipboard.writeText(getContext(selection)); setStatus('Selected adventure context copied.') }
              catch (error) { setError(`Could not copy context: ${message(error)}`) }
            }}>Copy selected text context</button>
            <button type="button" disabled={!ready || !pageResult?.text} onClick={() => {
              setError('')
              try {
                const url = URL.createObjectURL(new Blob([getContext(pageResult?.text ?? '')], { type: 'text/plain;charset=utf-8' }))
                const link = document.createElement('a')
                link.href = url
                link.download = `adventure-page-${adventure.currentPage}.txt`
                link.click()
                setTimeout(() => URL.revokeObjectURL(url), 1000)
                setStatus('Adventure context download started.')
              } catch (error) { setError(`Could not export context: ${message(error)}`) }
            }}>Download page context</button>
          </div>
        </details>}
      </div>
      <aside className="adventure-notebook" aria-label="Adventure notebook">
        <label>Progress<select value={adventure.status} onChange={event => {
          const status = event.target.value as AdventureStatus
          void onChange(value => ({ ...value, status }))
        }}>
          <option value="not-started">Not started</option><option value="in-progress">In progress</option><option value="completed">Completed</option>
        </select></label>
        <label>Adventure notes<textarea maxLength={20000} value={notesDraft ?? adventure.notes} onChange={event => setNotesDraft(event.target.value)}
          onBlur={async () => {
            if (notesDraft !== null && await onChange(value => ({ ...value, notes: notesDraft })))
              setNotesDraft(current => current === notesDraft ? null : current)
          }} /></label>
        <AdventureObjectives adventure={adventure} onChange={onChange} />
        <h4>Bookmarks</h4>
        <form onSubmit={async event => {
          event.preventDefault()
          if (await onChange(value => addAdventureBookmark(value,
            { id: newId(), page: adventure.currentPage, label: bookmarkLabel, notes: '' }))) setBookmarkLabel('')
        }}>
          <label>Bookmark label<input maxLength={100} required value={bookmarkLabel} onChange={event => setBookmarkLabel(event.target.value)} /></label>
          <button>Bookmark this page</button>
          <button type="button" disabled={creatingScene || !adventure.canCopy || !ready || !(selection || pageResult?.text || '').trim()}
            onClick={async () => {
              const id = newId(), label = bookmarkLabel, page = adventure.currentPage, text = selection || pageResult?.text || ''
              setCreatingScene(true)
              try {
                if (await onChange(value => startAdventureScene(value, id, page, label, text)))
                  setBookmarkLabel(current => current === label ? '' : current)
              } finally { setCreatingScene(false) }
            }}>Create and play scene</button>
        </form>
        <ul className="adventure-bookmarks">
          {adventure.bookmarks.map(bookmark => <li key={bookmark.id}>
            <button type="button" onClick={() => {
              if (adventure.session) void onChange(value => selectAdventureScene(value, bookmark.id))
              else void jump(bookmark.page)
            }}>{bookmark.label} - p. {bookmark.page}</button>
            {(['prompt', 'notes'] as const).map(field => <label key={field}>
              {field === 'prompt' ? `Scene prompt for ${bookmark.label}` : `Notes for ${bookmark.label}`}
              <textarea maxLength={field === 'prompt' ? 8000 : 5000}
                value={bookmarkDrafts[bookmark.id]?.[field] ?? bookmark[field] ?? ''}
                onChange={event => {
                  const text = event.target.value
                  setBookmarkDrafts(current => ({ ...current, [bookmark.id]: { ...current[bookmark.id], [field]: text } }))
                }}
                onBlur={async event => {
                  const text = event.target.value
                  if (text === (bookmark[field] ?? '') || await onChange(value => updateAdventureBookmark(value, bookmark.id, { [field]: text }))) {
                    setBookmarkDrafts(current => {
                      if (current[bookmark.id]?.[field] !== text) return current
                      const next = { ...current, [bookmark.id]: { ...current[bookmark.id] } }
                      delete next[bookmark.id][field]
                      return next
                    })
                  }
                }} />
            </label>)}
            <button type="button" disabled={!adventure.canCopy || !ready || bookmark.page !== adventure.currentPage
              || !(selection || pageResult?.text) || bookmarkDrafts[bookmark.id]?.prompt !== undefined}
              onClick={() => {
                const save = () => void onChange(value => captureAdventureScenePrompt(value, bookmark.id,
                  adventure.currentPage, selection || pageResult?.text || ''))
                if (bookmark.prompt) confirmRemoval(`the scene prompt for "${bookmark.label}" before replacing it`, save)
                else save()
              }}>Use selected / page text for {bookmark.label}</button>
            <AdventureChoices adventure={adventure} bookmark={bookmark} onChange={onChange} />
            <button type="button" onClick={() => confirmRemoval(`bookmark "${bookmark.label}"`, () =>
              void onChange(value => removeAdventureBookmark(value, bookmark.id)))}>Remove bookmark</button>
          </li>)}
        </ul>
        <h4>Encounter links</h4>
        <label>Location<input maxLength={100} value={location} onChange={event => setLocation(event.target.value)} /></label>
        <form onSubmit={async event => {
          event.preventDefault()
          setError('')
          try {
            const encounter = linkAdventureEncounter(createEncounter(newId(), encounterName), adventure, adventure.currentPage, location)
            await db.encounters.add(encounter)
            onOpenEncounter(encounter.id)
          } catch (error) { setError(`Could not create encounter: ${message(error)}`) }
        }}>
          <label>New encounter name<input required maxLength={100} value={encounterName} onChange={event => setEncounterName(event.target.value)} /></label>
          <button>Create encounter at this page</button>
        </form>
        <label>Encounter to link<select value={encounterId} onChange={event => setEncounterId(event.target.value)}>
          <option value="">Select encounter</option>
          {encounters.map(encounter => <option key={encounter.id} value={encounter.id}>{encounter.name}</option>)}
        </select></label>
        <div className="adventure-link-controls">
          <button type="button" disabled={!encounterId} onClick={async () => {
            setError('')
            try {
              await db.transaction('rw', db.encounters, async () => {
                const latest = await db.encounters.get(encounterId)
                if (!latest) throw new Error('The encounter is no longer available.')
                await db.encounters.put({ ...linkAdventureEncounter(latest, adventure, adventure.currentPage, location), updatedAt: Date.now() })
              })
              setStatus('Encounter linked to this PDF page.')
            } catch (error) { setError(`Could not link encounter: ${message(error)}`) }
          }}>Link to this page</button>
          <button type="button" disabled={!ready || !encounterId || !adventure.canCopy || exporting}
            onClick={() => void exportMap()}>{exporting ? 'Exporting map...' : 'Use map area in encounter'}</button>
        </div>
        <ul className="adventure-linked-encounters">
          {linked.map(encounter => <li key={encounter.id}>
            <button type="button" onClick={() => onOpenEncounter(encounter.id)}>
              {encounter.name} - {encounter.adventure?.location} (p. {encounter.adventure?.page})
            </button>
          </li>)}
        </ul>
      </aside>
    </div>
    <p role="status">{status}</p>
  </div>
}
