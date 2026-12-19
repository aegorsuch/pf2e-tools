import { useState } from 'react'
import { newId } from './db'
import { addAdventureChoice, updateAdventureBookmark, type Adventure } from './adventures'
import { startAdventureScene } from './adventureSession'

const actions = ['Inspect entrance', 'Listen', 'Call out', 'Sneak closer']

export function AdventureSceneSetup({ adventure, passages, disabled, onChange }: {
  adventure: Adventure; passages: string[]; disabled: boolean
  onChange: (change: (adventure: Adventure) => Adventure) => Promise<boolean>
}) {
  const [open, setOpen] = useState(false)
  const [label, setLabel] = useState('')
  const [prompt, setPrompt] = useState(passages[0] ?? '')
  const [notes, setNotes] = useState('')
  const [selected, setSelected] = useState(actions)
  const [saving, setSaving] = useState(false)
  if (!passages.length) return null
  return <section className="adventure-scene-setup" aria-label="Read-aloud scene setup">
    {!open ? <button type="button" disabled={disabled} onClick={() => setOpen(true)}>Prepare read-aloud scene</button> :
      <form onSubmit={async event => {
        event.preventDefault()
        const id = newId(), page = adventure.currentPage
        const choices = selected.map(action => ({ id: newId(), kind: 'action' as const, label: action, response: '' }))
        setSaving(true)
        try {
          if (await onChange(value => {
            if (!value.canCopy || value.currentPage !== page) throw new Error('The PDF page or copying permission changed. Review the scene again.')
            let next = startAdventureScene(value, id, page, label, prompt)
            next = updateAdventureBookmark(next, id, { notes })
            for (const choice of choices) next = addAdventureChoice(next, id, choice)
            return next
          })) setOpen(false)
        } finally { setSaving(false) }
      }}>
        {passages.length > 1 && <label>Read-aloud passage<select disabled={saving} onChange={event => setPrompt(passages[Number(event.target.value)])}>
          {passages.map((_, index) => <option key={index} value={index}>Passage {index + 1}</option>)}
        </select></label>}
        <label>Scene title<input maxLength={100} value={label} disabled={saving} onChange={event => setLabel(event.target.value)} /></label>
        <label>Player-facing narration<textarea required maxLength={8000} value={prompt} disabled={saving}
          onChange={event => setPrompt(event.target.value)} /></label>
        <label>GM-only scene notes<textarea maxLength={5000} value={notes} disabled={saving}
          onChange={event => setNotes(event.target.value)} /></label>
        <fieldset disabled={saving}><legend>Player actions</legend>
          {actions.map(action => <label key={action}><input type="checkbox" checked={selected.includes(action)}
            onChange={event => setSelected(current => event.target.checked ? [...current, action] : current.filter(item => item !== action))} />{action}</label>)}
        </fieldset>
        <button disabled={disabled || saving}>Save and play read-aloud scene</button>
        <button type="button" disabled={saving} onClick={() => setOpen(false)}>Close scene setup</button>
      </form>}
  </section>
}
