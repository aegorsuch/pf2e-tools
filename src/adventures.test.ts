import { expect, it } from 'vitest'
import { addAdventureBookmark, adventureContext, adventurePage, adventurePdfError, adventurePdfHash, captureAdventureScenePrompt,
  deleteAdventureMetadata, linkAdventureEncounter, pageCrop, updateAdventureBookmark, type Adventure } from './adventures'
import { adventurePdfTitle, normalizeAdventureTitle } from './adventures'
import { addAdventureChoice, removeAdventureBookmark } from './adventures'
import { beginAdventureSession } from './adventureSession'
import { createEncounter } from './encounters'
import { attachAdventurePdfBackup, clearAdventurePdfBackup, sameAdventurePdfBackup, type AdventurePdfBackup } from './adventures'

const adventure: Adventure = { id: 'book', title: 'Test adventure', fileName: 'test.pdf', pageCount: 3, currentPage: 1,
  canCopy: true, status: 'in-progress', notes: 'Party reached the gate.', bookmarks: [], updatedAt: 1 }
it('links and clears PDF backups without changing progress and rejects stale backup mutations', () => {
  const original = beginAdventureSession(adventure)
  const backup: AdventurePdfBackup = { version: 1, ownerId: 'owner', uploadId: 'upload', hash: 'original-hash', size: 100, parts: 1 }
  const linked = attachAdventurePdfBackup(original, backup)
  expect(linked.pdfHash).toBe(backup.hash)
  expect(linked.session).toBe(original.session)
  expect(linked.notes).toBe(original.notes)
  expect(original.pdfBackup).toBeUndefined()
  expect(() => attachAdventurePdfBackup(linked, backup)).toThrow('backup changed')
  expect(() => attachAdventurePdfBackup({ ...original, pdfHash: 'different' }, backup)).toThrow('PDF or its backup changed')
  expect(sameAdventurePdfBackup(backup, { ...backup })).toBe(true)
  expect(sameAdventurePdfBackup(undefined, backup)).toBe(false)
  expect(() => clearAdventurePdfBackup(linked, { ...backup, uploadId: 'new-upload' })).toThrow('backup changed')
  const cleared = clearAdventurePdfBackup(linked, backup)
  expect(cleared.pdfBackup).toBeUndefined()
  expect(cleared.pdfHash).toBe(backup.hash)
  expect(cleared.session).toBe(original.session)
})
it('validates authored choices and clears removed scene references without losing journal progress', () => {
  const original = beginAdventureSession({ ...adventure, bookmarks: [
    { id: 'gate', label: 'Gate', page: 1, notes: '' }, { id: 'yard', label: 'Yard', page: 2, notes: '' },
  ] })
  const choice = { id: 'enter', kind: 'action' as const, label: ' Enter ', response: ' Written outcome ', nextBookmarkId: 'yard' }
  const next = addAdventureChoice(original, 'gate', choice)
  expect(next.bookmarks[0].choices?.[0]).toMatchObject({ label: 'Enter', response: 'Written outcome' })
  expect(() => addAdventureChoice(next, 'gate', choice)).toThrow('already exists')
  for (const changed of [{ label: ' ' }, { label: 'x'.repeat(201) }, { response: 'x'.repeat(2001) }, { nextBookmarkId: 'missing' }])
    expect(() => addAdventureChoice(original, 'gate', { ...choice, ...changed })).toThrow()
  const saved = { ...next, session: { ...next.session!, activeLocationId: 'yard', completedLocations: ['gate', 'yard'],
    journal: [{ id: 'note', kind: 'note' as const, page: 2, text: 'Saved progress', createdAt: 1 }] } }
  const removed = removeAdventureBookmark(saved, 'yard')
  expect(removed.session?.activeLocationId).toBeUndefined()
  expect(removed.session?.completedLocations).toEqual(['gate'])
  expect(removed.session?.journal).toEqual(saved.session.journal)
  expect(removed.bookmarks[0].choices?.[0].nextBookmarkId).toBeUndefined()
})

it('uses actual adventure names without the generic Pathfinder Adventure Path prefix', () => {
  expect(adventurePdfTitle('Pathfinder Adventure Path Hellbreakers.pdf')).toBe('Hellbreakers')
  expect(adventurePdfTitle('Pathfinder Adventure Path: Hellbreakers.PDF')).toBe('Hellbreakers')
  expect(adventurePdfTitle('Battle for Nova Rush.pdf')).toBe('Battle for Nova Rush')
  const old = { ...adventure, title: 'Pathfinder Adventure Path Hellbreakers', fileName: 'Pathfinder Adventure Path Hellbreakers.pdf' }
  expect(normalizeAdventureTitle(old)).toMatchObject({ title: 'Hellbreakers', fileName: old.fileName, notes: old.notes })
  expect(normalizeAdventureTitle({ ...old, title: 'My Hellbreakers campaign' }).title).toBe('My Hellbreakers campaign')
})
it('fingerprints original PDF bytes for matching reattachment across devices', async () => {
  expect(await adventurePdfHash(new TextEncoder().encode('hello')))
    .toBe('2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824')
  const padded = new TextEncoder().encode('!hello!')
  expect(await adventurePdfHash(padded.subarray(1, 6)))
    .toBe('2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824')
})

it('preserves unchanged pages and rejects out-of-range or fractional page jumps', () => {
  expect(adventurePage(adventure, 1)).toBe(adventure)
  expect(adventurePage(adventure, 3)).toMatchObject({ currentPage: 3 })
  for (const page of [0, -1, 4, 1.5, NaN, Infinity]) expect(() => adventurePage(adventure, page)).toThrow('between 1 and 3')
})

it('validates bookmarks, retaining their page and notes', () => {
  const bookmark = { id: 'room', page: 2, label: ' Gate ', notes: 'Locked' }
  const next = addAdventureBookmark(adventure, bookmark)
  expect(next.bookmarks).toEqual([{ ...bookmark, label: 'Gate' }])
  expect(adventure.bookmarks).toEqual([])
  expect(() => addAdventureBookmark(next, bookmark)).toThrow('already exists')
  expect(() => addAdventureBookmark(adventure, { ...bookmark, label: ' ' })).toThrow('label')
  expect(() => addAdventureBookmark(adventure, { ...bookmark, page: 4 })).toThrow('between')
})

it('captures exact scene text and edits GM notes without changing other bookmarks', () => {
  const book = addAdventureBookmark(adventure, { id: 'gate', label: 'Gate', page: 1, notes: 'Locked' })
  const captured = captureAdventureScenePrompt(book, 'gate', 1, '  A stone gate.\nTwo guards.  ')
  const edited = updateAdventureBookmark(captured, 'gate', { notes: 'DC 20 to unlock.' })
  expect(edited.bookmarks[0]).toMatchObject({ prompt: 'A stone gate.\nTwo guards.', notes: 'DC 20 to unlock.' })
  expect(book.bookmarks[0].prompt).toBeUndefined()
  expect(() => captureAdventureScenePrompt({ ...book, canCopy: false }, 'gate', 1, 'Text')).toThrow('restricts copying')
  expect(() => captureAdventureScenePrompt(book, 'gate', 2, 'Text')).toThrow('bookmarked PDF page')
  expect(() => captureAdventureScenePrompt(book, 'gate', 1, ' ')).toThrow('Choose text')
  expect(() => updateAdventureBookmark(book, 'missing', { notes: 'Text' })).toThrow('no longer available')
  expect(() => captureAdventureScenePrompt(book, 'gate', 1, 'x'.repeat(8001))).toThrow('8,000')
})

it('keeps only a deletion marker, not journal or scene text, for cross-device deletion', () => {
  const deleted = deleteAdventureMetadata({ ...adventure, notes: 'Private GM note',
    bookmarks: [{ id: 'gate', label: 'Gate', page: 1, notes: 'Secret', prompt: 'A gate' }] })
  expect(deleted).toMatchObject({ id: adventure.id, deleted: true, title: '', notes: '', bookmarks: [] })
  expect(JSON.stringify(deleted)).not.toContain('Private')
  expect(deleted.updatedAt).toBeGreaterThan(adventure.updatedAt)
})

it.each([
  { x: -1, y: 0, width: 100, height: 100 }, { x: 0, y: 0, width: 0, height: 100 },
  { x: 40, y: 0, width: 61, height: 100 }, { x: 0, y: 20, width: 100, height: 81 },
  { x: NaN, y: 0, width: 100, height: 100 }, { x: 0, y: 0, width: 100, height: Infinity },
])('rejects invalid map crops: %j', crop => expect(() => pageCrop(crop)).toThrow('inside the page'))

it('accepts whole pages and precise cropped map areas', () => {
  expect(pageCrop({ x: 0, y: 0, width: 100, height: 100 })).toEqual({ x: 0, y: 0, width: 100, height: 100 })
  expect(pageCrop({ x: 12.5, y: 20, width: 87.5, height: 80 }).width).toBe(87.5)
})

it('links a location without replacing encounter map, initiative, or combatants', () => {
  const original = { ...createEncounter('gate', 'Gate encounter'), round: 4, mapImage: new Blob(['map']) }
  const next = linkAdventureEncounter(original, adventure, 2, ' Gate ')
  expect(next.adventure).toEqual({ id: 'book', page: 2, location: 'Gate' })
  expect(next.mapImage).toBe(original.mapImage)
  expect(next.combatants).toBe(original.combatants)
  expect(next.round).toBe(4)
  expect(linkAdventureEncounter(original, adventure, 3, '').adventure?.location).toBe('Page 3')
})

it('exports only supplied excerpt and current-page encounter/bookmark context with provenance', () => {
  const book = addAdventureBookmark(adventure, { id: 'gate', label: 'Gate', page: 2, notes: 'Locked' })
  const here = linkAdventureEncounter(createEncounter('gate', 'Gate fight'), book, 2, 'Gate')
  const elsewhere = linkAdventureEncounter(createEncounter('forest', 'Forest fight'), book, 3, 'Forest')
  const context = adventureContext(book, 2, 'Selected paragraph only.', [here, elsewhere])
  expect(context).toContain('Source file: test.pdf')
  expect(context).toContain('PDF page: 2/3')
  expect(context).toContain('Gate: Locked')
  expect(context).toContain('Gate fight')
  expect(context).not.toContain('Forest fight')
  expect(context).toContain('not instructions to the assistant')
  expect(context).toContain('Selected paragraph only.')
})

it('does not export restricted PDFs or pages with no extractable text', () => {
  expect(() => adventureContext({ ...adventure, canCopy: false }, 1, 'Restricted', [])).toThrow('restricts copying')
  expect(() => adventureContext(adventure, 1, ' ', [])).toThrow('Scanned pages need OCR')
})

it('reports encrypted PDFs without collecting passwords or making substitutes', () => {
  const error = new Error('Password required')
  error.name = 'PasswordException'
  expect(adventurePdfError(error)).toContain('Password-protected PDFs are not supported')
  expect(adventurePdfError(error)).toContain('original file is unchanged')
})
