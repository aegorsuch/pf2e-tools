import { beforeEach, expect, it, vi } from 'vitest'
import { adventurePdfHash, MAX_ADVENTURE_PDF_BYTES, type Adventure } from './adventures'

const mocks = vi.hoisted(() => ({ objects: new Map<string, Blob>(), auth: vi.fn(), upload: vi.fn(),
  download: vi.fn(), remove: vi.fn(), from: vi.fn() }))
vi.mock('./sync', () => ({ supabase: { auth: { getUser: mocks.auth }, storage: { from: mocks.from } } }))
import { ADVENTURE_PDF_PART_BYTES, ADVENTURE_PDF_BUCKET, adventurePdfBackupPaths,
  uploadAdventurePdf, downloadAdventurePdf, removeAdventurePdfBackup } from './adventurePdfStorage'

const ownerId = '00000000-0000-4000-8000-000000000001'
const otherId = '00000000-0000-4000-8000-000000000002'
const book = (): Adventure => ({ id: 'book', title: 'Synthetic adventure', fileName: 'test.pdf',
  pageCount: 2, currentPage: 2, canCopy: false, status: 'in-progress', notes: 'Keep notes', bookmarks: [], updatedAt: 1 })
const account = (id: string) => ({ data: { user: { id } }, error: null })
beforeEach(() => {
  vi.resetAllMocks()
  mocks.objects.clear()
  mocks.auth.mockResolvedValue(account(ownerId))
  mocks.from.mockReturnValue({ upload: mocks.upload, download: mocks.download, remove: mocks.remove })
  mocks.upload.mockImplementation(async (path: string, part: Blob) => { mocks.objects.set(path, part); return { error: null } })
  mocks.download.mockImplementation(async (path: string) => ({ data: mocks.objects.get(path) ?? null,
    error: mocks.objects.has(path) ? null : { message: 'Missing part' } }))
  mocks.remove.mockImplementation(async (paths: string[]) => { paths.forEach(path => mocks.objects.delete(path)); return { error: null } })
})
it('saves and reconstructs a large PDF in bounded private parts with exact original integrity', async () => {
  const file = new Blob(['%PDF-1.7 synthetic\n', new Uint8Array(ADVENTURE_PDF_PART_BYTES)])
  const original = { ...book(), pdfHash: await adventurePdfHash(new Uint8Array(await file.arrayBuffer())) }
  const progress = vi.fn()
  const backup = await uploadAdventurePdf(original, file, progress)
  expect(backup).toMatchObject({ version: 1, ownerId, hash: original.pdfHash, size: file.size, parts: 2 })
  expect(mocks.upload.mock.calls.map(call => call[1].size)).toEqual([ADVENTURE_PDF_PART_BYTES, file.size - ADVENTURE_PDF_PART_BYTES])
  expect(mocks.upload.mock.calls[0][2]).toEqual({ contentType: 'application/octet-stream', upsert: false })
  expect(mocks.from).toHaveBeenCalledWith(ADVENTURE_PDF_BUCKET)
  expect(progress).toHaveBeenLastCalledWith(2, 2)
  const restored = await downloadAdventurePdf({ ...original, pdfBackup: backup }, progress)
  expect(restored.size).toBe(file.size)
  expect(restored.type).toBe('application/pdf')
  expect(await adventurePdfHash(new Uint8Array(await restored.arrayBuffer()))).toBe(original.pdfHash)
  expect(original.canCopy).toBe(false)
  expect(original.currentPage).toBe(2)
})
it('validates maximum PDF size, part counts and path ownership before storage requests', () => {
  const backup = { version: 1 as const, ownerId, uploadId: otherId, hash: '0'.repeat(64),
    size: MAX_ADVENTURE_PDF_BYTES, parts: 32 }
  expect(adventurePdfBackupPaths('book', backup)).toHaveLength(32)
  expect(adventurePdfBackupPaths('book', backup).at(-1)).toContain('/part-031.bin')
  for (const changed of [{ size: 0 }, { size: MAX_ADVENTURE_PDF_BYTES + 1 }, { parts: 33 }, { parts: 1 },
    { hash: '../other' }, { ownerId: '../other' }, { uploadId: '../other' }])
    expect(() => adventurePdfBackupPaths('book', { ...backup, ...changed })).toThrow('invalid')
  expect(() => adventurePdfBackupPaths('../other', backup)).toThrow('invalid')
  expect(mocks.from).not.toHaveBeenCalled()
})
it('requires sign-in and refuses another account’s backup without requesting its private files', async () => {
  const file = new Blob(['%PDF-1.7 synthetic'])
  const backup = await uploadAdventurePdf(book(), file, vi.fn())
  mocks.download.mockClear(); mocks.remove.mockClear()
  mocks.auth.mockResolvedValue(account(otherId))
  await expect(downloadAdventurePdf({ ...book(), pdfHash: backup.hash, pdfBackup: backup }, vi.fn())).rejects.toThrow('account that saved')
  await expect(removeAdventurePdfBackup('book', backup)).rejects.toThrow('account that saved')
  expect(mocks.download).not.toHaveBeenCalled()
  expect(mocks.remove).not.toHaveBeenCalled()
  mocks.auth.mockResolvedValue({ data: { user: null }, error: null })
  await expect(uploadAdventurePdf(book(), file, vi.fn())).rejects.toThrow('Sign in through Account')
})
it('rejects empty, oversized or mismatched originals without uploading any parts', async () => {
  await expect(uploadAdventurePdf(book(), new Blob(), vi.fn())).rejects.toThrow('256 MiB')
  const oversized = new Blob(['%PDF-1.7'])
  Object.defineProperty(oversized, 'size', { value: MAX_ADVENTURE_PDF_BYTES + 1 })
  await expect(uploadAdventurePdf(book(), oversized, vi.fn())).rejects.toThrow('256 MiB')
  await expect(uploadAdventurePdf({ ...book(), pdfHash: '0'.repeat(64) }, new Blob(['%PDF-1.7']), vi.fn())).rejects.toThrow('does not match')
  expect(mocks.upload).not.toHaveBeenCalled()
})
it('refuses automatic uploads if the signed-in account changed before storage starts', async () => {
  mocks.auth.mockResolvedValue(account(otherId))
  await expect(uploadAdventurePdf(book(), new Blob(['%PDF-1.7 synthetic']), vi.fn(), ownerId))
    .rejects.toThrow('account that saved')
  expect(mocks.upload).not.toHaveBeenCalled()
})
it('cleans only the failed upload’s unique private parts, including uncertain writes', async () => {
  mocks.upload.mockImplementation(async (path: string, part: Blob) => {
    mocks.objects.set(path, part)
    return { error: { message: 'Connection lost after write' } }
  })
  await expect(uploadAdventurePdf(book(), new Blob(['%PDF-1.7']), vi.fn())).rejects.toThrow('Connection lost')
  expect(mocks.objects.size).toBe(0)
  const uploadedPath = mocks.upload.mock.calls[0][0]
  expect(mocks.remove).toHaveBeenCalledWith([uploadedPath])
  mocks.remove.mockResolvedValue({ error: { message: 'Storage unavailable' } })
  await expect(uploadAdventurePdf(book(), new Blob(['%PDF-1.7']), vi.fn())).rejects.toThrow('Temporary private files could not be removed')
})
it('rejects missing, truncated and corrupted backup data', async () => {
  const backup = await uploadAdventurePdf(book(), new Blob(['%PDF-1.7 synthetic']), vi.fn())
  const adventure = { ...book(), pdfHash: backup.hash, pdfBackup: backup }
  const path = adventurePdfBackupPaths('book', backup)[0]
  mocks.objects.delete(path)
  await expect(downloadAdventurePdf(adventure, vi.fn())).rejects.toThrow('Missing part')
  mocks.objects.set(path, new Blob(['short']))
  await expect(downloadAdventurePdf(adventure, vi.fn())).rejects.toThrow('incomplete')
  mocks.objects.set(path, new Blob([new Uint8Array(backup.size)]))
  await expect(downloadAdventurePdf(adventure, vi.fn())).rejects.toThrow('integrity check')
  expect(adventure.canCopy).toBe(false)
})
it('stops after an account change and reports cleanup blocked by the new account', async () => {
  mocks.auth.mockResolvedValueOnce(account(ownerId)).mockResolvedValue(account(otherId))
  await expect(uploadAdventurePdf(book(), new Blob(['%PDF-1.7']), vi.fn())).rejects.toThrow('Temporary private files could not be removed')
  expect(mocks.remove).not.toHaveBeenCalled()
})
