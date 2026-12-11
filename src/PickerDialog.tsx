import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { pushBackLayer } from './backLayers'

export function PickerDialog({ label, searchLabel, query, onQuery, onClose, children, container, closeLabel = 'Cancel' }: {
  label: string
  searchLabel: string
  query: string
  onQuery: (query: string) => void
  onClose: () => void
  children: ReactNode
  container?: HTMLElement
  closeLabel?: string
}) {
  const panel = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose }, [onClose])
  useEffect(() => {
    const previous = document.activeElement
    panel.current?.focus({ preventScroll: true })
    return () => { if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true }) }
  }, [])
  useEffect(() => pushBackLayer(() => close.current()), [])
  const content = <div className="feat-modal-backdrop" onClick={() => close.current()}>
    <div ref={panel} className="feat-modal" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}
      onClick={event => event.stopPropagation()} onKeyDown={event => {
        const dialog = event.target instanceof Element ? event.target.closest('dialog[open]') : null
        if (dialog && panel.current?.contains(dialog)) return
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          close.current()
        } else if (event.key === 'Tab') {
          const controls = [...(panel.current?.querySelectorAll<HTMLElement>(
            'button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href], [tabindex="0"]',
          ) ?? [])].filter(control => control.getClientRects().length > 0)
          const first = controls[0]
          const last = controls.at(-1)
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last?.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first?.focus()
          }
        }
      }}>
      <label>{searchLabel}{' '}
        <input type="search" aria-label={searchLabel} placeholder={searchLabel} value={query}
          onChange={event => onQuery(event.target.value)} />
      </label>
      {children}
      <button type="button" onClick={() => close.current()}>{closeLabel}</button>
    </div>
  </div>
  return typeof document === 'undefined' ? content : createPortal(content, container ?? document.body)
}
