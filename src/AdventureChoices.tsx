import { useState } from 'react'
import { newId } from './db'
import { confirmRemoval } from './confirmRemoval'
import { addAdventureChoice, updateAdventureChoice, type Adventure, type AdventureBookmark, type AdventureChoice } from './adventures'
import {
  ADVENTURE_DEGREES, ADVENTURE_DEGREE_LABELS, type AdventureDegree, type AdventureOutcome,
} from './adventureChecks'
import { AdventureObjectivePicker } from './AdventureObjectives'

interface OutcomeDraft { enabled: boolean; response: string; nextBookmarkId: string; completeObjectiveIds: string[] }

export function AdventureChoices({ adventure, bookmark, onChange }: {
  adventure: Adventure; bookmark: AdventureBookmark; onChange: (change: (adventure: Adventure) => Adventure) => Promise<boolean>
}) {
  const [kind, setKind] = useState<AdventureChoice['kind']>('question')
  const [label, setLabel] = useState('')
  const [response, setResponse] = useState('')
  const [nextBookmarkId, setNextBookmarkId] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string>()
  const [hasCheck, setHasCheck] = useState(false)
  const [statistic, setStatistic] = useState('')
  const [dc, setDc] = useState('15')
  const [secret, setSecret] = useState(false)
  const [outcomes, setOutcomes] = useState<Partial<Record<AdventureDegree, OutcomeDraft>>>({})
  const [completeObjectiveIds, setCompleteObjectiveIds] = useState<string[]>([])
  const [requiresObjectiveIds, setRequiresObjectiveIds] = useState<string[]>([])
  const [forbidsObjectiveIds, setForbidsObjectiveIds] = useState<string[]>([])
  const updateOutcome = (degree: AdventureDegree, fields: Partial<OutcomeDraft>) => setOutcomes(current => ({
    ...current, [degree]: { enabled: false, response: '', nextBookmarkId: '', completeObjectiveIds: [], ...current[degree], ...fields },
  }))
  return <details className="adventure-choice-editor">
    <summary>Question / action choices for {bookmark.label}</summary>
    <ul>{bookmark.choices?.map(choice => <li key={choice.id}>
      <strong>{choice.kind === 'question' ? 'Question' : 'Action'}: {choice.label}</strong>
      {choice.response && <p>{choice.response}</p>}
      {choice.nextBookmarkId && <span>Next: {adventure.bookmarks.find(item => item.id === choice.nextBookmarkId)?.label ?? 'Unavailable scene'}</span>}
      {!!choice.completeObjectiveIds?.length && <p>Default objectives: {choice.completeObjectiveIds.map(id =>
        adventure.objectives?.find(objective => objective.id === id)?.title ?? 'Unavailable objective').join(', ')}</p>}
      {choice.check && <details><summary>{choice.check.statistic} - DC {choice.check.dc}</summary>
        <ul>{ADVENTURE_DEGREES.map(degree => {
          const outcome = choice.check?.outcomes?.[degree]
          return outcome && <li key={degree}><strong>{ADVENTURE_DEGREE_LABELS[degree]}</strong>
            <p>{outcome.response}</p>
            {outcome.nextBookmarkId && <span>Next: {adventure.bookmarks.find(item => item.id === outcome.nextBookmarkId)?.label ?? 'Unavailable scene'}</span>}
            {!!outcome.completeObjectiveIds?.length && <p>Completes: {outcome.completeObjectiveIds.map(id =>
              adventure.objectives?.find(objective => objective.id === id)?.title ?? 'Unavailable objective').join(', ')}</p>}
          </li>
        })}</ul>
      </details>}
      <button type="button" disabled={saving} onClick={() => {
        setEditingId(choice.id); setKind(choice.kind); setLabel(choice.label); setResponse(choice.response)
        setNextBookmarkId(choice.nextBookmarkId ?? ''); setHasCheck(Boolean(choice.check))
        setCompleteObjectiveIds(choice.completeObjectiveIds ?? [])
        setRequiresObjectiveIds(choice.requiresObjectiveIds ?? []); setForbidsObjectiveIds(choice.forbidsObjectiveIds ?? [])
        setStatistic(choice.check?.statistic ?? ''); setDc(String(choice.check?.dc ?? 15))
        setSecret(choice.check?.secret ?? false)
        const drafts: Partial<Record<AdventureDegree, OutcomeDraft>> = {}
        for (const degree of ADVENTURE_DEGREES) {
          const outcome = choice.check?.outcomes?.[degree]
          if (outcome) drafts[degree] = { enabled: true, response: outcome.response, nextBookmarkId: outcome.nextBookmarkId ?? '',
            completeObjectiveIds: outcome.completeObjectiveIds ?? [] }
        }
        setOutcomes(drafts)
      }}>Edit choice: {choice.label}</button>
      <button type="button" onClick={() => confirmRemoval(`choice "${choice.label}"`, () => void onChange(value => {
        if (!value.bookmarks.some(item => item.id === bookmark.id)) throw new Error('Scene is no longer available.')
        return { ...value, bookmarks: value.bookmarks.map(item => item.id === bookmark.id
          ? { ...item, choices: item.choices?.filter(option => option.id !== choice.id) } : item) }
      }))}>Remove choice</button>
    </li>)}</ul>
    <form onSubmit={async event => {
      event.preventDefault()
      const choice: AdventureChoice = { id: editingId ?? newId(), kind, label, response, ...(nextBookmarkId ? { nextBookmarkId } : {}) }
      if (completeObjectiveIds.length) choice.completeObjectiveIds = completeObjectiveIds
      if (requiresObjectiveIds.length) choice.requiresObjectiveIds = requiresObjectiveIds
      if (forbidsObjectiveIds.length) choice.forbidsObjectiveIds = forbidsObjectiveIds
      const submittedOutcomes = outcomes
      if (hasCheck) {
        const branches: Partial<Record<AdventureDegree, AdventureOutcome>> = {}
        for (const degree of ADVENTURE_DEGREES) {
          const draft = outcomes[degree]
          if (draft?.enabled) branches[degree] = { response: draft.response,
            ...(draft.nextBookmarkId ? { nextBookmarkId: draft.nextBookmarkId } : {}),
            ...(draft.completeObjectiveIds.length ? { completeObjectiveIds: draft.completeObjectiveIds } : {}) }
        }
        choice.check = { statistic, dc: Number(dc), ...(secret ? { secret: true } : {}), outcomes: branches }
      }
      setSaving(true)
      try {
        if (await onChange(value => editingId
          ? updateAdventureChoice(value, bookmark.id, choice) : addAdventureChoice(value, bookmark.id, choice))) {
          setLabel(current => current === choice.label ? '' : current)
          setResponse(current => current === choice.response ? '' : current)
          setOutcomes(current => current === submittedOutcomes ? {} : current)
          setCompleteObjectiveIds(current => current === completeObjectiveIds ? [] : current)
          setRequiresObjectiveIds(current => current === requiresObjectiveIds ? [] : current)
          setForbidsObjectiveIds(current => current === forbidsObjectiveIds ? [] : current)
          setEditingId(undefined)
          setSecret(false)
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
      <AdventureObjectivePicker objectives={adventure.objectives ?? []} selected={completeObjectiveIds}
        label={`Choice objectives for ${bookmark.label}`} onChange={setCompleteObjectiveIds} />
      <AdventureObjectivePicker objectives={adventure.objectives ?? []} selected={requiresObjectiveIds}
        label={`Required objectives for ${bookmark.label}`} onChange={setRequiresObjectiveIds} />
      <AdventureObjectivePicker objectives={adventure.objectives ?? []} selected={forbidsObjectiveIds}
        label={`Blocked by completed objectives for ${bookmark.label}`} onChange={setForbidsObjectiveIds} />
      <label className="adventure-choice-toggle"><input type="checkbox" checked={hasCheck} onChange={event => setHasCheck(event.target.checked)} />
        Require a check for {bookmark.label}</label>
      {hasCheck && <>
        <label>Check statistic for {bookmark.label}<input required maxLength={100} value={statistic} onChange={event => setStatistic(event.target.value)} /></label>
        <label>Check DC for {bookmark.label}<input required type="number" min={1} max={100} step={1} value={dc} onChange={event => setDc(event.target.value)} /></label>
        <label className="adventure-choice-toggle"><input type="checkbox" checked={secret}
          onChange={event => setSecret(event.target.checked)} />Secret check for {bookmark.label}</label>
        <details><summary>Check outcomes for {bookmark.label}</summary>
          {ADVENTURE_DEGREES.slice().reverse().map(degree => {
            const draft = outcomes[degree]
            const name = ADVENTURE_DEGREE_LABELS[degree]
            return <div key={degree}>
              <label className="adventure-choice-toggle"><input type="checkbox" checked={draft?.enabled ?? false}
                onChange={event => updateOutcome(degree, { enabled: event.target.checked })} />Custom {name.toLowerCase()} outcome for {bookmark.label}</label>
              {draft?.enabled && <>
                <label>{name} response for {bookmark.label}<textarea maxLength={2000} value={draft.response}
                  onChange={event => updateOutcome(degree, { response: event.target.value })} /></label>
                <label>{name} next scene for {bookmark.label}<select value={draft.nextBookmarkId}
                  onChange={event => updateOutcome(degree, { nextBookmarkId: event.target.value })}>
                  <option value="">Stay in this scene</option>
                  {adventure.bookmarks.map(item => <option key={item.id} value={item.id}>{item.label} (p. {item.page})</option>)}
                </select></label>
                <AdventureObjectivePicker objectives={adventure.objectives ?? []} selected={draft.completeObjectiveIds}
                  label={`${name} objectives for ${bookmark.label}`} onChange={ids => updateOutcome(degree, { completeObjectiveIds: ids })} />
              </>}
            </div>
          })}
        </details>
      </>}
      <button disabled={saving}>{editingId ? `Save choice changes for ${bookmark.label}` : `Add choice to ${bookmark.label}`}</button>
      {editingId && <button type="button" disabled={saving} onClick={() => {
        setEditingId(undefined); setLabel(''); setResponse(''); setNextBookmarkId(''); setHasCheck(false); setSecret(false); setOutcomes({}); setCompleteObjectiveIds([]); setRequiresObjectiveIds([]); setForbidsObjectiveIds([])
      }}>Cancel choice edit</button>}
    </form>
  </details>
}
