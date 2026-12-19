import { useState } from 'react'
import { db } from './db'
import { confirmRemoval } from './confirmRemoval'
import {
  attachAdventurePdfBackup, clearAdventurePdfBackup, sameAdventurePdfBackup, type Adventure, type AdventurePdfBackup,
} from './adventures'

export function AdventurePdfBackupControls({ adventure, file, disabled, onChange, onBusy }: {
  adventure: Adventure; file: Blob | null; disabled: boolean
  onChange: (change: (adventure: Adventure) => Adventure) => Promise<boolean>; onBusy: (busy: boolean) => void
}) {
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const perform = async (action: 'save' | 'restore' | 'remove') => {
    setBusy(true); onBusy(true); setError(''); setStatus('')
    let uploaded: AdventurePdfBackup | undefined
    let linked = false
    let removed = false
    try {
      const storage = await import('./adventurePdfStorage')
      const progress = (part: number, total: number) => setStatus(
        `${action === 'save' ? 'Saving' : 'Restoring'} private PDF: ${part} / ${total} parts.`)
      if (action === 'save') {
        if (!file) throw new Error('Attach the original PDF before saving a backup.')
        uploaded = await storage.uploadAdventurePdf(adventure, file, progress)
        const backup = uploaded
        if (!await onChange(value => attachAdventurePdfBackup(value, backup))) throw new Error('PDF backup record could not be saved. Try again.')
        linked = true
        setStatus('PDF backed up privately to your account.')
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
      } else {
        const backup = adventure.pdfBackup
        if (!backup) throw new Error('PDF backup is no longer available.')
        await storage.removeAdventurePdfBackup(adventure.id, backup)
        removed = true
        if (!await onChange(value => clearAdventurePdfBackup(value, backup)))
          throw new Error('Private PDF files were removed, but the backup record could not be cleared. Retry Remove PDF backup.')
        setStatus('Private PDF backup removed. Local PDF and progress are unchanged.')
      }
    } catch (error) {
      let detail = error instanceof Error ? error.message : String(error)
      if (uploaded && !linked) {
        try {
          const storage = await import('./adventurePdfStorage')
          await storage.removeAdventurePdfBackup(adventure.id, uploaded)
        } catch (cleanupError) {
          detail += ` Temporary private files could not be removed: ${cleanupError instanceof Error ? cleanupError.message : String(cleanupError)}`
        }
      }
      setStatus('')
      setError(`${removed ? '' : 'PDF backup failed: '}${detail}`)
    } finally { setBusy(false); onBusy(false) }
  }
  return <div className="adventure-pdf-backup" aria-label="Private PDF backup">
    {adventure.pdfBackup ? <>
      <span>Private PDF backup saved</span>
      {!file && <button type="button" disabled={disabled || busy} onClick={() => void perform('restore')}>Restore PDF from account</button>}
      <button type="button" disabled={disabled || busy} onClick={() => confirmRemoval(`private PDF backup for "${adventure.title}"`,
        () => void perform('remove'))}>Remove PDF backup</button>
    </> : file && <button type="button" disabled={disabled || busy} onClick={() => void perform('save')}>Save PDF to account</button>}
    {status && <p role="status">{status}</p>}
    {error && <p role="alert">{error}</p>}
  </div>
}
