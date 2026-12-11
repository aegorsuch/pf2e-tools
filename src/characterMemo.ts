import { createElement, memo, type ComponentType } from 'react'
import { getSettings, useSettings } from './settings'
import type { Character, ContentEntry } from './types'

type Cache = { settings: unknown, values: Map<string, unknown>, objects: WeakMap<object, unknown> }
const caches = new WeakMap<Character, WeakMap<ContentEntry[], Map<string, Cache>>>()

// Characters are replaced on every edit, so a result stays valid for the lifetime of one character object.
export function memoForCharacter<T>(c: Character, entries: ContentEntry[], tag: string, key: string | object, compute: () => T): T {
  let byEntries = caches.get(c)
  if (!byEntries) caches.set(c, byEntries = new WeakMap())
  let byTag = byEntries.get(entries)
  if (!byTag) byEntries.set(entries, byTag = new Map())
  const settings = getSettings()
  let cache = byTag.get(tag)
  if (!cache || cache.settings !== settings) byTag.set(tag, cache = { settings, values: new Map(), objects: new WeakMap() })
  if (typeof key === 'string') {
    if (cache.values.has(key)) return cache.values.get(key) as T
    const value = compute()
    cache.values.set(key, value)
    return value
  }
  if (cache.objects.has(key)) return cache.objects.get(key) as T
  const value = compute()
  cache.objects.set(key, value)
  return value
}

const slotlessKeys = new WeakMap<Character, string>()

export function characterSaveKey({ updatedAt: _updatedAt, picture: _picture, ...content }: Character) {
  return JSON.stringify(content)
}

// Identifies a character's content ignoring blank-slot bookkeeping, so slot edits don't invalidate unrelated sections.
export function slotlessKey(c: Character) {
  let key = slotlessKeys.get(c)
  if (key === undefined) {
    const { picture: _picture, extraSlots: _extraSlots, dismissedFeatSlots: _dismissedFeatSlots, updatedAt: _updatedAt, ...content } = c
    key = JSON.stringify(content)
    slotlessKeys.set(c, key)
  }
  return key
}

// Wraps a section so it re-renders only when its props, the settings or the character's non-slot content change.
export function memoSlotless<P extends { c: Character }>(Component: ComponentType<P>): ComponentType<P> {
  type Wrapped = P & { settingsSnapshot: unknown }
  const Inner = memo(function SlotlessSection({ settingsSnapshot: _settings, ...rest }: Wrapped) {
    return createElement(Component as ComponentType<object>, rest)
  }, (previous, next) => {
    const keys = Object.keys(next) as (keyof Wrapped)[]
    if (keys.length !== Object.keys(previous).length) return false
    return keys.every(key => key === 'c' ? previous.c === next.c || slotlessKey(previous.c) === slotlessKey(next.c)
      : Object.is(previous[key], next[key]))
  })
  const Slotless = (props: P) => createElement(Inner as ComponentType<Wrapped>, { ...props, settingsSnapshot: useSettings() })
  Slotless.displayName = `Slotless(${Component.displayName ?? Component.name})`
  return Slotless
}
