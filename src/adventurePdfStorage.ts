import { supabase } from './sync'
import { adventurePdfHash, MAX_ADVENTURE_PDF_BYTES, type Adventure, type AdventurePdfBackup } from './adventures'

export const ADVENTURE_PDF_BUCKET = 'adventure-pdfs'
export const ADVENTURE_PDF_PART_BYTES = 8 * 1024 * 1024
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const message = (error: unknown) => error instanceof Error ? error.message : String(error)
type Progress = (part: number, total: number) => void

export function adventurePdfBackupPaths(id: string, backup: AdventurePdfBackup) {
  if (!/^[a-z0-9_-]{1,128}$/i.test(id) || backup.version !== 1 || !uuid.test(backup.ownerId) || !uuid.test(backup.uploadId)
    || !/^[0-9a-f]{64}$/.test(backup.hash) || !Number.isInteger(backup.size) || backup.size < 1
    || backup.size > MAX_ADVENTURE_PDF_BYTES || backup.parts !== Math.ceil(backup.size / ADVENTURE_PDF_PART_BYTES))
    throw new Error('PDF backup details are invalid. Save the original PDF again.')
  return Array.from({ length: backup.parts }, (_, index) =>
    `${backup.ownerId}/${id}/${backup.uploadId}/part-${String(index).padStart(3, '0')}.bin`)
}

async function requirePdfAccount(ownerId?: string) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase.auth.getUser()
  if (error?.name === 'AuthSessionMissingError' || (!error && !data.user))
    throw new Error('Sign in through Account to save or restore PDFs.')
  if (error) throw new Error(`Could not verify account: ${error.message}`)
  if (!data.user) throw new Error('Sign in through Account to save or restore PDFs.')
  if (ownerId && ownerId !== data.user.id)
    throw new Error('Sign in to the account that saved this PDF backup.')
  return { client: supabase, ownerId: data.user.id }
}

export async function removeAdventurePdfBackup(id: string, backup: AdventurePdfBackup) {
  const paths = adventurePdfBackupPaths(id, backup)
  const { client } = await requirePdfAccount(backup.ownerId)
  const { error } = await client.storage.from(ADVENTURE_PDF_BUCKET).remove(paths)
  if (error) throw new Error(`Could not remove private PDF files: ${error.message}`)
}

export async function uploadAdventurePdf(adventure: Adventure, file: Blob, progress: Progress, expectedOwnerId?: string): Promise<AdventurePdfBackup> {
  if (!file.size || file.size > MAX_ADVENTURE_PDF_BYTES) throw new Error('Adventure PDFs must contain 1 byte to 256 MiB.')
  if (adventure.deleted || adventure.pdfBackup) throw new Error('Remove the existing PDF backup before saving again.')
  const { client, ownerId } = await requirePdfAccount(expectedOwnerId)
  const hash = await adventurePdfHash(new Uint8Array(await file.arrayBuffer()))
  if (adventure.pdfHash && adventure.pdfHash !== hash) throw new Error('The local PDF does not match this adventure.')
  const backup: AdventurePdfBackup = { version: 1, ownerId, uploadId: crypto.randomUUID(), hash, size: file.size,
    parts: Math.ceil(file.size / ADVENTURE_PDF_PART_BYTES) }
  const paths = adventurePdfBackupPaths(adventure.id, backup)
  try {
    for (const [index, path] of paths.entries()) {
      progress(index, paths.length)
      const part = file.slice(index * ADVENTURE_PDF_PART_BYTES, (index + 1) * ADVENTURE_PDF_PART_BYTES, 'application/octet-stream')
      const { error } = await client.storage.from(ADVENTURE_PDF_BUCKET).upload(path, part,
        { contentType: 'application/octet-stream', upsert: false })
      if (error) throw new Error(`PDF part ${index + 1} could not be saved: ${error.message}`)
    }
    await requirePdfAccount(ownerId)
    progress(paths.length, paths.length)
    return backup
  } catch (error) {
    try { await removeAdventurePdfBackup(adventure.id, backup) }
    catch (cleanupError) { throw new Error(`${message(error)} Temporary private files could not be removed: ${message(cleanupError)}`) }
    throw error
  }
}

export async function downloadAdventurePdf(adventure: Adventure, progress: Progress): Promise<Blob> {
  const backup = adventure.pdfBackup
  if (!backup || backup.hash !== adventure.pdfHash) throw new Error('The PDF backup does not match this adventure.')
  const paths = adventurePdfBackupPaths(adventure.id, backup)
  const { client } = await requirePdfAccount(backup.ownerId)
  const parts: Blob[] = []
  for (const [index, path] of paths.entries()) {
    progress(index, paths.length)
    const { data, error } = await client.storage.from(ADVENTURE_PDF_BUCKET).download(path)
    if (error) throw new Error(`PDF part ${index + 1} could not be restored: ${error.message}`)
    if (!data || data.size !== Math.min(ADVENTURE_PDF_PART_BYTES, backup.size - index * ADVENTURE_PDF_PART_BYTES))
      throw new Error('PDF backup is incomplete. Save the original PDF again.')
    parts.push(data)
  }
  const file = new Blob(parts, { type: 'application/pdf' })
  if (await adventurePdfHash(new Uint8Array(await file.arrayBuffer())) !== backup.hash)
    throw new Error('PDF backup failed its integrity check. The local PDF and adventure progress were not changed.')
  await requirePdfAccount(backup.ownerId)
  progress(paths.length, paths.length)
  return file
}
