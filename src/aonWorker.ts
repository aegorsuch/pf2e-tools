import { loadSnapshotHits, mapAonHits } from './aon'
import type { GameSystem } from './types'

self.onmessage = async (event: MessageEvent<{ system: GameSystem }>) => {
  try {
    const hits = await loadSnapshotHits(event.data.system)
    self.postMessage({ entries: hits ? mapAonHits(hits, event.data.system) : null })
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : String(error) })
  }
}
