import { useState } from 'react'
import { newId } from './db'
import { confirmRemoval } from './confirmRemoval'
import {
  addAdventureObjective, updateAdventureObjective, removeAdventureObjective, type Adventure, type AdventureObjective,
} from './adventures'

export function AdventureObjectivePicker({ objectives, selected, label, onChange }: {
  objectives: Pick<AdventureObjective, 'id' | 'title'>[]; selected: string[]; label: string; onChange: (ids: string[]) => void
}) {
  const options = [...objectives, ...selected.filter(id => !objectives.some(item => item.id === id))
    .map((id, index) => ({ id, title: `Unavailable objective ${index + 1}` }))]
  if (!options.length) return null
  return <details className="adventure-objective-picker"><summary>{label} ({selected.length})</summary>
    <fieldset><legend>{label}</legend>
    {options.map(objective => <label key={objective.id}><input type="checkbox" checked={selected.includes(objective.id)}
      onChange={event => onChange(event.target.checked ? [...selected, objective.id] : selected.filter(id => id !== objective.id))} />
      {label}: {objective.title}</label>)}
    </fieldset>
  </details>
}

export function AdventureObjectives({ adventure, onChange }: {
  adventure: Adventure; onChange: (change: (adventure: Adventure) => Adventure) => Promise<boolean>
}) {
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [sceneId, setSceneId] = useState('')
  const [editingId, setEditingId] = useState<string>()
  const [saving, setSaving] = useState(false)
  return <details className="adventure-objective-editor">
    <summary>Adventure objectives ({adventure.objectives?.length ?? 0})</summary>
    <ul>{adventure.objectives?.map(objective => <li key={objective.id}>
      <strong>{objective.title}</strong>
      {objective.notes && <p>{objective.notes}</p>}
      {objective.sceneId && <span>Scene: {adventure.bookmarks.find(scene => scene.id === objective.sceneId)?.label ?? 'Unavailable scene'}</span>}
      <button type="button" disabled={saving} onClick={() => {
        setEditingId(objective.id); setTitle(objective.title); setNotes(objective.notes); setSceneId(objective.sceneId ?? '')
      }}>Edit objective: {objective.title}</button>
      <button type="button" disabled={saving} onClick={() => confirmRemoval(`objective "${objective.title}" and its completion links`,
        () => void onChange(value => removeAdventureObjective(value, objective.id)))}>Remove objective: {objective.title}</button>
    </li>)}</ul>
    <form onSubmit={async event => {
      event.preventDefault()
      const objective: AdventureObjective = { id: editingId ?? newId(), title, notes, ...(sceneId ? { sceneId } : {}) }
      setSaving(true)
      try {
        if (await onChange(value => editingId ? updateAdventureObjective(value, objective) : addAdventureObjective(value, objective))) {
          setTitle(current => current === title ? '' : current)
          setNotes(current => current === notes ? '' : current)
          setEditingId(undefined)
        }
      } finally { setSaving(false) }
    }}>
      <label>Objective title<input required maxLength={200} value={title} onChange={event => setTitle(event.target.value)} /></label>
      <label>Objective notes<textarea maxLength={2000} value={notes} onChange={event => setNotes(event.target.value)} /></label>
      <label>Objective scene<select value={sceneId} onChange={event => setSceneId(event.target.value)}>
        <option value="">No associated scene</option>
        {adventure.bookmarks.map(scene => <option key={scene.id} value={scene.id}>{scene.label} (p. {scene.page})</option>)}
      </select></label>
      <button disabled={saving}>{editingId ? 'Save objective changes' : 'Add objective'}</button>
      {editingId && <button type="button" disabled={saving} onClick={() => {
        setEditingId(undefined); setTitle(''); setNotes(''); setSceneId('')
      }}>Cancel objective edit</button>}
    </form>
  </details>
}
