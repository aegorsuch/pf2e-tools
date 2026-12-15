import { useEffect, useRef, useState } from 'react'
import { SkillsSection } from './SkillsSection'
import { useSettings } from './settings'
import type { SectionProps } from './builder'

const PENDING_SOURCES: Record<string, string[]> = {}

export function SkillSourcesSection(props: SectionProps & { deityLores?: string[] }) {
  const { c, entries } = props
  const settings = useSettings()
  const useWorker = c.feats.length >= 100 && typeof Worker !== 'undefined'
  const workerRef = useRef<{ worker: Worker; entries: typeof entries; busy: boolean } | undefined>(undefined)
  const [result, setResult] = useState<{
    character: typeof c; entries: typeof entries; settings: typeof settings; sources?: Record<string, string[]>; error?: string
  }>()
  const current = result?.character === c && result.entries === entries && result.settings === settings ? result : undefined

  useEffect(() => () => {
    workerRef.current?.worker.terminate()
    workerRef.current = undefined
  }, [])

  useEffect(() => {
    if (!useWorker) return
    let active = workerRef.current
    let disposed = false
    try {
      if (!active) {
        const worker = new Worker(new URL('./skillRankSources.worker.ts', import.meta.url), { type: 'module' })
        active = { worker, entries, busy: false }
        workerRef.current = active
        worker.postMessage({ type: 'catalog', entries })
      } else if (active.entries !== entries) {
        active.worker.postMessage({ type: 'catalog', entries })
        active.entries = entries
      }
      const state = active
      state.busy = true
      state.worker.onmessage = (event: MessageEvent<Record<string, string[]>>) => {
        if (disposed) return
        state.busy = false
        setResult({ character: c, entries, settings, sources: event.data })
      }
      state.worker.onerror = event => {
        if (disposed) return
        console.error('Failed to calculate skill proficiency sources', event.message)
        setResult({ character: c, entries, settings, error: 'Could not calculate skill proficiency sources.' })
        state.worker.terminate()
        if (workerRef.current === state) workerRef.current = undefined
      }
      state.worker.onmessageerror = () => {
        if (disposed) return
        console.error('Could not read skill proficiency sources from worker')
        setResult({ character: c, entries, settings, error: 'Could not calculate skill proficiency sources.' })
        state.worker.terminate()
        if (workerRef.current === state) workerRef.current = undefined
      }
      state.worker.postMessage({ type: 'calculate', character: c, settings })
    } catch (error) {
      active?.worker.terminate()
      if (workerRef.current === active) workerRef.current = undefined
      console.error('Failed to start skill proficiency source calculation', error)
      // Worker construction or message cloning can fail synchronously.
      // oxlint-disable-next-line react/set-state-in-effect
      setResult({ character: c, entries, settings, error: 'Could not calculate skill proficiency sources.' })
      return
    }
    return () => {
      disposed = true
      if (active?.busy) {
        active.worker.terminate()
        if (workerRef.current === active) workerRef.current = undefined
      }
    }
  }, [c, entries, settings, useWorker])

  return <>
    {useWorker && !current && <small role="status">Calculating proficiency sources...</small>}
    {current?.error && <small role="alert">{current.error}</small>}
    <SkillsSection {...props} rankSources={useWorker ? current?.sources ?? PENDING_SOURCES : undefined} />
  </>
}
