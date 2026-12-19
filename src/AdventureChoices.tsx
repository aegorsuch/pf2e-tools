import { useState } from 'react'
import { newId } from './db'
import { confirmRemoval } from './confirmRemoval'
import { addAdventureChoice, type Adventure, type AdventureBookmark, type AdventureChoice } from './adventures'

export function AdventureChoices({ adventure, bookmark, onChange }: {
  adventure: Adventure; bookmark: AdventureBookmark; onChange: (change: (adventure: Adventure) => Adventure) => Promise<boolean>
}) {
  const [kind, setKind] = useState<AdventureChoice['kind']>('question')
  const [label, setLabel] = useState('')
  const [response, setResponse] = useState('')
  const [nextBookmarkId, setNextBookmarkId] = useState('')
  const [saving, setSaving] = useState(false)
  return <details className="adventure-choice-editor">
    <summary>Question / action choices for {bookmark.label}</summary>
    <ul>{bookmark.choices?.map(choice => <li key={choice.id}>
      <strong>{choice.kind === 'question' ? 'Question' : 'Action'}: {choice.label}</strong>
      {choice.response && <p>{choice.response}</p>}
      {choice.nextBookmarkId && <span>Next: {adventure.bookmarks.find(item => item.id === choice.nextBookmarkId)?.label ?? 'Unavailable scene'}</span>}
      <button type="button" onClick={() => confirmRemoval(`choice "${choice.label}"`, () => void onChange(value => {
        if (!value.bookmarks.some(item => item.id === bookmark.id)) throw new Error('Scene is no longer available.')
        return { ...value, bookmarks: value.bookmarks.map(item => item.id === bookmark.id
          ? { ...item, choices: item.choices?.filter(option => option.id !== choice.id) } : item) }
      }))}>Remove choice</button>
    </li>)}</ul>
    <form onSubmit={async event => {
      event.preventDefault()
      const choice: AdventureChoice = { id: newId(), kind, label, response, ...(nextBookmarkId ? { nextBookmarkId } : {}) }
      setSaving(true)
      try {
        if (await onChange(value => addAdventureChoice(value, bookmark.id, choice))) {
          setLabel(current => current === choice.label ? '' : current)
          setResponse(current => current === choice.response ? '' : current)
        }
      } finally { setSaving(false) }
    }}>
      <label>Choice type for {bookmark.label}<select value={kind} onChange={event => setKind(event.target.value === 'action' ? 'action' : 'question')}>
        <option value="question">Question</option><option value="action">Action</option>
      </select></label>
      <label>Choice label for {bookmark.label}<input required maxLength={200} value={label} onChange={event => setLabel(event.target.value)} /></label>
      <label>Written response for {bookmark.label}<textarea maxLength={2000} value={response} onChange={event => setResponse(event.target.value)} /></label>
      <label>Next scene for {bookmark.label}<select value={nextBookmarkId} onChange={event => setNextBookmarkId(event.target.value)}>
        <option value="">Stay in this scene</option>
        {adventure.bookmarks.map(item => <option key={item.id} value={item.id}>{item.label} (p. {item.page})</option>)}
      </select></label>
      <button disabled={saving}>Add choice to {bookmark.label}</button>
    </form>
  </details>
}
