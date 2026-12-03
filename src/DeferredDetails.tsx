import { Children, memo, useDeferredValue, useState, type ReactNode } from 'react'

const DeferredBody = memo(function DeferredBody({ children }: { open: boolean; children: ReactNode }) {
  return useDeferredValue(children)
}, (_previous, next) => !next.open)

export function DeferredContent({ children }: { children: () => ReactNode }) {
  return children()
}

export function DeferredDetails({ children, className = 'character-section' }: { children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false)
  const [opened, setOpened] = useState(false)
  const [summary, ...body] = Children.toArray(children)

  return <details className={className} onToggle={event => {
    if (event.target !== event.currentTarget) return
    const next = event.currentTarget.open
    setOpen(next)
    if (next) setOpened(true)
  }}>
    {summary}
    {opened && <DeferredBody open={open}>{body}</DeferredBody>}
  </details>
}
