import { featSelectionPrerequisiteChecker, type PlannedSlot } from './builder'
import { getSettings, updateSettings, type Settings } from './settings'
import type { Character, ContentEntry } from './types'

type Message =
  | { type: 'catalog'; entries: ContentEntry[] }
  | { type: 'check'; id: number; character: Character; slot: PlannedSlot; entry: ContentEntry; settings: Settings }

let entries: ContentEntry[] = []
self.addEventListener('message', (event: MessageEvent<Message>) => {
  const message = event.data
  if (message.type === 'catalog') {
    entries = message.entries
    return
  }
  try {
    if ((Object.keys(message.settings) as (keyof Settings)[]).some(key => getSettings()[key] !== message.settings[key]))
      updateSettings(message.settings)
    const result = featSelectionPrerequisiteChecker(message.character, entries, message.slot)(message.entry)
    self.postMessage({ id: message.id, result }, { transfer: [] })
  } catch (error) {
    self.postMessage({ id: message.id, error: String(error) }, { transfer: [] })
  }
})
