import { useId, type ReactNode } from 'react'

export function SourceNote({ source, note, inlineSource = false, showSourceInNote = true, children }: {
  source: string; note: string; inlineSource?: boolean; showSourceInNote?: boolean; children?: ReactNode
}) {
  const id = useId()
  const summary = inlineSource || !showSourceInNote ? note : `${note} (${source})`
  return <>
    <button type="button" className="source-note-trigger" popoverTarget={id}
      aria-label={`${source} note`} title={summary}>*</button>{inlineSource && ` (${source})`}
    <span id={id} popover="auto" className="source-note" role="note">{children ?? summary}</span>
  </>
}

export function Info({ label = 'Info', children }: { label?: string; children: ReactNode }) {
  return (
    <details className="info">
      <summary>{label}</summary>
      <small>{children}</small>
    </details>
  )
}
