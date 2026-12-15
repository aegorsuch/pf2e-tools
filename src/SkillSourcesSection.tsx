import { useEffect, useState } from 'react'
import { SkillsSection } from './SkillsSection'
import { useSettings } from './settings'
import type { SectionProps } from './builder'

const PENDING_SOURCES: Record<string, string[]> = {}

export function SkillSourcesSection(props: SectionProps & { deityLores?: string[] }) {
  const { c, entries } = props
  const settings = useSettings()
  const useWorker = c.feats.length >= 100 && typeof Worker !== 'undefined'
  const [result, setResult] = useState<{
    character: typeof c; entries: typeof entries; settings: typeof settings; sources?: Record<string, string[]>; error?: string
  }>()
  const current = result?.character === c && result.entries === entries && result.settings === settings ? result : undefined

  useEffect(() => {
    if (!useWorker) return
    let worker: Worker | undefined
    let disposed = false
    try {
      worker = new Worker(new URL('./skillRankSources.worker.ts', import.meta.url), { type: 'module' })
      const activeWorker = worker
      worker.onmessage = (event: MessageEvent<Record<string, string[]>>) => {
        if (disposed) return
        setResult({ character: c, entries, settings, sources: event.data })
        activeWorker.terminate()
      }
      worker.onerror = event => {
        if (disposed) return
        console.error('Failed to calculate skill proficiency sources', event.message)
        setResult({ character: c, entries, settings, error: 'Could not calculate skill proficiency sources.' })
        activeWorker.terminate()
      }
      worker.onmessageerror = () => {
        if (disposed) return
        console.error('Could not read skill proficiency sources from worker')
        setResult({ character: c, entries, settings, error: 'Could not calculate skill proficiency sources.' })
        activeWorker.terminate()
      }
      worker.postMessage({ character: c, entries, settings })
    } catch (error) {
      worker?.terminate()
      console.error('Failed to start skill proficiency source calculation', error)
      // Worker construction or message cloning can fail synchronously.
      // oxlint-disable-next-line react/set-state-in-effect
      setResult({ character: c, entries, settings, error: 'Could not calculate skill proficiency sources.' })
      return
    }
    return () => {
      disposed = true
      worker?.terminate()
    }
  }, [c, entries, settings, useWorker])

  return <>
    {useWorker && !current && <small role="status">Calculating proficiency sources...</small>}
    {current?.error && <small role="alert">{current.error}</small>}
    <SkillsSection {...props} rankSources={useWorker ? current?.sources ?? PENDING_SOURCES : undefined} />
  </>
}
