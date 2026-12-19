import { expect, it } from 'vitest'
import { addAdventureBookmark, adventureContext, adventurePage, adventurePdfError, linkAdventureEncounter, pageCrop, type Adventure } from './adventures'
import { createEncounter } from './encounters'

const adventure: Adventure = { id: 'book', title: 'Test adventure', fileName: 'test.pdf', pageCount: 3, currentPage: 1,
  canCopy: true, status: 'in-progress', notes: 'Party reached the gate.', bookmarks: [], updatedAt: 1 }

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
