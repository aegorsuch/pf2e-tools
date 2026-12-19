import { useCallback, useEffect, useRef, useState } from 'react'
import { db } from './db'
import {
  attachAdventurePdfBackup, sameAdventurePdfBackup, type Adventure, type AdventurePdfBackup,
} from './adventures'

const uploads = new Map<string, Promise<void>>()

export function AdventurePdfBackupControls({ adventure, file, disabled, onChange, onBusy, userId }: {
  adventure: Adventure; file: Blob | null; disabled: boolean
  onChange: (change: (adventure: Adventure) => Adventure) => Promise<boolean>; onBusy: (busy: boolean) => void
  userId?: string
}) {
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const running = useRef(false)
  const attempted = useRef<{ userId: string; file: Blob } | undefined>(undefined)
  const perform = useCallback(async (action: 'save' | 'restore') => {
    if (running.current) return
    running.current = true
    setBusy(true); onBusy(true); setError(''); setStatus('')
    try {
      const storage = await import('./adventurePdfStorage')
      const progress = (part: number, total: number) => setStatus(
        `${action === 'save' ? 'Saving' : 'Restoring'} private PDF: ${part} / ${total} parts.`)
      if (action === 'save') {
        if (!file) throw new Error('Attach the original PDF before saving a backup.')
        if (!userId) throw new Error('Sign in through Account to back up this PDF.')
        setStatus('Saving PDF to your account...')
        let pending = uploads.get(adventure.id)
        if (!pending) {
          pending = (async () => {
            let uploaded: AdventurePdfBackup | undefined
            try {
              const latest = await db.adventures.get(adventure.id)
              if (!latest || latest.deleted) throw new Error('The adventure is no longer available.')
              if (latest.pdfBackup) {
                if (latest.pdfBackup.ownerId !== userId) throw new Error('Sign in to the account that saved this PDF backup.')
                return
              }
              if (latest.pdfHash !== adventure.pdfHash) throw new Error('The adventure PDF changed. Try again.')
              uploaded = await storage.uploadAdventurePdf(latest, file, progress, userId)
              const backup = uploaded
              if (!await onChange(value => attachAdventurePdfBackup(value, backup)))
                throw new Error('PDF backup record could not be saved. Try again.')
            } catch (error) {
              let detail = error instanceof Error ? error.message : String(error)
              if (uploaded) {
                try { await storage.removeAdventurePdfBackup(adventure.id, uploaded) }
                catch (cleanupError) {
                  detail += ` Temporary private files could not be removed: ${cleanupError instanceof Error ? cleanupError.message : String(cleanupError)}`
                }
              }
              throw new Error(detail)
            }
          })()
          uploads.set(adventure.id, pending)
        }
        try { await pending }
        finally { if (uploads.get(adventure.id) === pending) uploads.delete(adventure.id) }
        setStatus('')
      } else if (action === 'restore') {
        const restored = await storage.downloadAdventurePdf(adventure, progress)
        const { validateAdventurePdfAttachment } = await import('./pdfAdventure')
        const canCopy = await validateAdventurePdfAttachment(adventure, restored)
        await db.transaction('rw', db.adventures, db.adventureFiles, async () => {
          const latest = await db.adventures.get(adventure.id)
          if (!latest || latest.deleted || latest.pdfHash !== adventure.pdfHash
            || !sameAdventurePdfBackup(latest.pdfBackup, adventure.pdfBackup))
            throw new Error('The adventure or PDF backup changed. Try restoring again.')
          if (await db.adventureFiles.get(adventure.id)) throw new Error('A PDF is already attached on this device.')
          await db.adventureFiles.put({ id: adventure.id, file: restored })
          if (latest.canCopy && !canCopy) await db.adventures.put({ ...latest, canCopy: false,
            updatedAt: Math.max(Date.now(), latest.updatedAt + 1) })
        })
        setStatus('PDF restored on this device. Adventure progress is unchanged.')
      }
    } catch (error) {
      setStatus('')
      setError(`PDF backup failed: ${error instanceof Error ? error.message : String(error)}`)
    } finally { running.current = false; setBusy(false); onBusy(false) }
  }, [adventure, file, userId, onChange, onBusy])
  useEffect(() => {
    if (!file || !userId || disabled || busy || adventure.pdfBackup
      || attempted.current?.userId === userId && attempted.current.file === file) return
    attempted.current = { userId, file }
    void perform('save')
  }, [adventure.pdfBackup, file, userId, disabled, busy, perform])
  useEffect(() => {
    const retry = () => {
      if (error && file && userId && !disabled && !adventure.pdfBackup) void perform('save')
    }
    window.addEventListener('online', retry)
    return () => window.removeEventListener('online', retry)
  }, [error, file, userId, disabled, adventure.pdfBackup, perform])
  const awaitingAccount = Boolean(file && !adventure.pdfBackup && !userId)
  const canRestore = Boolean(adventure.pdfBackup && !file)
  if (!status && !error && !awaitingAccount && !canRestore) return null
  return <div className="adventure-pdf-backup" aria-label="Private PDF backup">
    {adventure.pdfBackup ? <>
      {!file && <button type="button" disabled={disabled || busy} onClick={() => void perform('restore')}>Restore PDF from account</button>}
    </> : file && !userId && <p role="status">PDF backup pending: sign in through Account.</p>}
    {status && <p role="status">{status}</p>}
    {error && <p role="alert">{error}</p>}
    {error && file && userId && !adventure.pdfBackup && <button type="button" disabled={disabled || busy}
      onClick={() => void perform('save')}>Retry PDF backup</button>}
  </div>
}
