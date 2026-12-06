export type Severity = 'mild' | 'moderate' | 'severe'
export type Effect = 'worse' | 'none' | 'little' | 'some' | 'lot'

export const SEVERITIES: Severity[] = ['mild', 'moderate', 'severe']
export const EFFECTS: { value: Effect; label: string; pattern: string }[] = [
  { value: 'worse', label: 'made it worse', pattern: 'makes it worse' },
  { value: 'none', label: 'no effect', pattern: 'has no effect' },
  { value: 'little', label: 'helped a little', pattern: 'helps a little' },
  { value: 'some', label: 'helped some', pattern: 'helps some' },
  { value: 'lot', label: 'helped a lot', pattern: 'helps a lot' },
]
export const effectLabel = (e: Effect) => EFFECTS.find((x) => x.value === e)!.label
/** Present-tense wording for a noted pattern: "compression gloves help some". */
export const effectPattern = (e: Effect) => EFFECTS.find((x) => x.value === e)!.pattern

export interface Tracker {
  id: string
  name: string
  icon: string
  /** A good thing: log the context and what it led to, with no "what did you try?". */
  good?: boolean
}

/** Severity wording: symptoms are mild/moderate/severe; good things are a little/some/a lot. */
export const severityLabel = (s: Severity, good?: boolean) =>
  good ? ({ mild: 'a little', moderate: 'some', severe: 'a lot' } as const)[s] : s

export interface SymptomLog {
  name: string
  severity: Severity
}

export interface TriedLog {
  name: string
  effect: Effect
}

export interface Entry {
  id: string
  trackerId: string
  at: string // ISO timestamp
  triggers: string[]
  symptoms: SymptomLog[]
  tried: TriedLog[]
  /** Older single note; still shown on the Events list. */
  note?: string
  /** Free-text notes, one per section of the log. */
  notes?: Notes
  example?: boolean
}

export type NoteSection = 'symptoms' | 'triggers' | 'tried'
export type Notes = Partial<Record<NoteSection, string>>

/** Trims notes and drops empty ones before saving. */
export function cleanNotes(e: Entry): Entry {
  const out: Notes = {}
  for (const [k, v] of Object.entries(e.notes ?? {}) as [NoteSection, string | undefined][]) {
    const t = v?.trim()
    if (t) out[k] = t
  }
  const { notes: _, ...rest } = e
  return Object.keys(out).length ? { ...rest, notes: out } : rest
}

/** A pattern the person noticed and wrote down. */
export type Pattern =
  | { id: string; trackerId: string; kind: 'trigger'; trigger: string; symptom: string; severity?: Severity; example?: boolean }
  | { id: string; trackerId: string; kind: 'support'; symptom: string; tried: string; effect: Effect; example?: boolean }

export interface Data {
  version: 1
  trackers: Tracker[]
  entries: Entry[]
  patterns: Pattern[]
  /** Likes, dislikes and added items on My Senses. */
  senses: SenseItem[]
  /** Lists on My Favorites: TV, music, movies, foods and any the person adds. */
  favorites: FavoriteList[]
  /** Set once the first-time note about the examples is closed. */
  introDone?: boolean
  /** Set once the default good-things category has been offered, so removing it sticks. */
  goodAdded?: boolean
  /** Set once the Sensory example category has been offered. */
  sensoryAdded?: boolean
}

export type SensePref = 'like' | 'dislike'
/** One thing in a sense list that the person marked or added. Untouched starter items aren't stored. */
export interface SenseItem { sense: string; group: string; name: string; pref?: SensePref; mine?: boolean; /** A starter item the person deleted. */ hidden?: boolean }

export interface Sense { id: string; name: string; icon: string; groups: { name: string; items: string[] }[] }

/** The senses on My Senses, each with groups of things to like or dislike. A group with no name shows no heading. */
export const SENSES: Sense[] = [
  { id: 'sight', name: 'Sight', icon: 'eye', groups: [
    { name: 'Light', items: ['Daylight', 'Dim Light', 'Bright Light', 'Overhead Lights', 'Colored Lights', 'Candlelight', 'Warm Light', 'Cool Light'] },
    { name: 'Look of a Space', items: ['Tidy and Sparse', 'Calm Colors', 'Bold Colors', 'Busy Patterns', 'Plain Colors', 'Everything in View'] },
  ] },
  { id: 'sound', name: 'Sound', icon: 'ear', groups: [
    { name: '', items: ['Quiet', 'Background Chatter', 'Music While I Stim', 'White or Brown Noise', 'Loud and Lively', 'TV in the Background', 'Sudden Noises', 'Echoes'] },
  ] },
  { id: 'touch', name: 'Touch', icon: 'hand', groups: [
    { name: 'Skin', items: ['Light Touch', 'Firm Pressure', 'Not Being Touched', 'Fidgets', 'Petting an Animal', 'Massage', 'Warm Shower or Bath', 'Soft Textures', 'Smooth Textures', 'Rough Textures'] },
    { name: 'Clothes', items: ['Snug Fit', 'Loose Fit', 'No Tags or Seams', 'Breathable Fabric', 'Layers'] },
    { name: 'Temperature', items: ['Cool', 'Warm', 'A Breeze or Fan', 'Heated Blanket', 'Cooling Blanket', 'Neither Hot nor Cold'] },
  ] },
  { id: 'taste', name: 'Taste', icon: 'mouth', groups: [
    { name: '', items: ['Gum', 'Ice', 'Crunchy Snacks', 'Spicy Food', 'Fizzy Drinks', 'Warm Drinks', 'Smooth Foods', 'Mixed Textures'] },
  ] },
  { id: 'smell', name: 'Smell', icon: 'nose', groups: [
    { name: '', items: ['Faint Scents', 'Essential Oils', 'Clean or Fresh Smells', 'Baking Smells', 'Earthy or Herbal Smells', 'Smells Tied to Good Memories', 'Perfume', 'Cleaning Products'] },
  ] },
  { id: 'balance', name: 'Balance and Movement', icon: 'balance', groups: [
    { name: '', items: ['Jumping or Bouncing', 'Stimming', 'Rocking or Swaying', 'Swinging', 'Riding a Bike', 'Keeping Still', 'Spinning'] },
  ] },
  { id: 'body', name: 'Body Position', icon: 'body', groups: [
    { name: '', items: ['Pressure', 'Weight on Me', 'Weighted Blanket', 'No Pressure', 'Lifting Heavy Things', 'Pushing or Pulling'] },
  ] },
  { id: 'inside', name: 'Inside My Body', icon: 'stomach', groups: [
    { name: '', items: ['Noticing Hunger', 'Noticing Thirst', 'Noticing I Need the Bathroom', 'Feeling My Heartbeat', 'Feeling Full', 'Feeling Tired'] },
  ] },
]

const sameItem = (a: SenseItem, b: { sense: string; group: string; name: string }) =>
  a.sense === b.sense && a.group === b.group && a.name.toLowerCase() === b.name.toLowerCase()

/** Everything in one group of a sense: the starter items, then the person's own. */
export function senseGroupItems(d: Data, sense: string, group: string, starters: string[]) {
  const here = d.senses.filter((x) => x.sense === sense && x.group === group)
  const hidden = (n: string) => here.some((x) => x.hidden && x.name.toLowerCase() === n.toLowerCase())
  const mine = here.filter((x) => x.mine && !starters.some((s) => s.toLowerCase() === x.name.toLowerCase()))
  return [...starters.filter((n) => !hidden(n)), ...mine.map((x) => x.name)]
}

export const prefOf = (d: Data, sense: string, group: string, name: string) =>
  d.senses.find((x) => sameItem(x, { sense, group, name }))?.pref

/** Sets or clears like/dislike on an item, keeping the person's own items even when cleared. */
export function setSensePref(d: Data, sense: string, group: string, name: string, pref?: SensePref): Data {
  const cur = d.senses.find((x) => sameItem(x, { sense, group, name }))
  const rest = d.senses.filter((x) => x !== cur)
  const next: SenseItem = { sense, group, name: cur?.name ?? name, ...(pref ? { pref } : {}), ...(cur?.mine ? { mine: true } : {}) }
  return { ...d, senses: next.pref || next.mine ? [...rest, next] : rest }
}

export function addSenseItem(d: Data, sense: string, group: string, name: string): Data {
  const cur = d.senses.find((x) => sameItem(x, { sense, group, name }))
  if (cur?.hidden) return { ...d, senses: d.senses.filter((x) => x !== cur) }
  if (cur) return d
  return { ...d, senses: [...d.senses, { sense, group, name, mine: true }] }
}

/** Deletes an item: your own items go away; starter items are remembered as hidden. */
export function removeSenseItem(d: Data, sense: string, group: string, name: string, starter: boolean): Data {
  const rest = d.senses.filter((x) => !sameItem(x, { sense, group, name }))
  return { ...d, senses: starter ? [...rest, { sense, group, name, hidden: true }] : rest }
}

/** A subtitle inside a favorites list, with its own items. */
export interface FavoriteGroup { id: string; name: string; items: string[] }
/** A favorites list: items with no subtitle first, then any subtitled groups. */
export interface FavoriteList { id: string; name: string; icon: string; items: string[]; groups?: FavoriteGroup[] }

/** The lists My Favorites starts with, empty until the person fills them in. */
export const defaultFavorites = (): FavoriteList[] => [
  { id: 'tv', name: 'TV', icon: 'tv', items: [] },
  { id: 'music', name: 'Music', icon: 'music', items: [] },
  { id: 'movies', name: 'Movies', icon: 'film', items: [] },
  { id: 'foods', name: 'Foods', icon: 'food', items: [] },
]

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()
const mapList = (d: Data, id: string, f: (l: FavoriteList) => FavoriteList): Data =>
  ({ ...d, favorites: d.favorites.map((l) => (l.id === id ? f(l) : l)) })
const swap = <T,>(xs: T[], i: number, by: -1 | 1) => {
  const j = i + by
  if (i < 0 || j < 0 || j >= xs.length) return xs
  const out = [...xs];
  [out[i], out[j]] = [out[j], out[i]]
  return out
}
/** Changes the items under one subtitle, or the ones with no subtitle when group is left out. */
const mapItems = (d: Data, id: string, group: string | undefined, f: (items: string[]) => string[]): Data =>
  mapList(d, id, (l) => group
    ? { ...l, groups: (l.groups ?? []).map((g) => (g.id === group ? { ...g, items: f(g.items) } : g)) }
    : { ...l, items: f(l.items) })

/** Adds a new list, unless one already has that name. */
export function addFavoriteList(d: Data, name: string): Data {
  const n = name.trim()
  if (!n || d.favorites.some((l) => sameName(l.name, n))) return d
  return { ...d, favorites: [...d.favorites, { id: newId(), name: n, icon: 'star', items: [] }] }
}

export const removeFavoriteList = (d: Data, id: string): Data => ({ ...d, favorites: d.favorites.filter((l) => l.id !== id) })

/** Adds an item to the end of a list or subtitle, skipping one that's already there. */
export const addFavorite = (d: Data, id: string, name: string, group?: string): Data => mapItems(d, id, group, (items) => {
  const n = name.trim()
  return !n || items.some((x) => sameName(x, n)) ? items : [...items, n]
})

export const removeFavorite = (d: Data, id: string, name: string, group?: string): Data =>
  mapItems(d, id, group, (items) => items.filter((x) => x !== name))

/** Moves an item one place up (-1) or down (+1), so the list can be put in order. */
export const moveFavorite = (d: Data, id: string, name: string, by: -1 | 1, group?: string): Data =>
  mapItems(d, id, group, (items) => swap(items, items.indexOf(name), by))

/** Adds a subtitle to a list, unless it already has one with that name. */
export const addFavoriteGroup = (d: Data, id: string, name: string): Data => mapList(d, id, (l) => {
  const n = name.trim(), groups = l.groups ?? []
  return !n || groups.some((g) => sameName(g.name, n)) ? l : { ...l, groups: [...groups, { id: newId(), name: n, items: [] }] }
})

/** Renames a subtitle, unless the new name is empty or another subtitle has it. */
export const renameFavoriteGroup = (d: Data, id: string, group: string, name: string): Data => mapList(d, id, (l) => {
  const n = name.trim(), groups = l.groups ?? []
  if (!n || groups.some((g) => g.id !== group && sameName(g.name, n))) return l
  return { ...l, groups: groups.map((g) => (g.id === group ? { ...g, name: n } : g)) }
})

/** Moves an item to the end of another subtitle (or to no subtitle), without doubling it up there. */
export function moveFavoriteTo(d: Data, id: string, name: string, from: string | undefined, to: string | undefined): Data {
  if (from === to) return d
  return addFavorite(removeFavorite(d, id, name, from), id, name, to)
}

export const removeFavoriteGroup = (d: Data, id: string, group: string): Data =>
  mapList(d, id, (l) => ({ ...l, groups: (l.groups ?? []).filter((g) => g.id !== group) }))

export const moveFavoriteGroup = (d: Data, id: string, group: string, by: -1 | 1): Data =>
  mapList(d, id, (l) => ({ ...l, groups: swap(l.groups ?? [], (l.groups ?? []).findIndex((g) => g.id === group), by) }))

/** Everything in a list, subtitles included. */
export const favoriteCount = (l: FavoriteList) => l.items.length + (l.groups ?? []).reduce((n, g) => n + g.items.length, 0)

export const GOOD_TRACKER: Tracker = { id: 'good', name: 'Something Good', icon: 'sun', good: true }
/** Categories that used to ship by default; dropped from saved data if never used. */
const RETIRED_DEFAULTS = ['arthritis', 'ocd']

export const newId = () =>
  (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36))

export const SENSORY_TRACKER: Tracker = { id: 'sensory', name: 'Sensory', icon: 'ear' }

export const defaultData = (): Data => ({
  version: 1,
  trackers: [
    { id: 'migraine', name: 'Migraine', icon: 'bolt' },
    { id: 'overwhelmed', name: 'Overwhelmed', icon: 'waves' },
    SENSORY_TRACKER,
    { id: 'unsure', name: 'Not Sure Yet', icon: 'question' },
    GOOD_TRACKER,
  ],
  goodAdded: true,
  sensoryAdded: true,
  entries: [],
  patterns: [],
  senses: [],
  favorites: defaultFavorites(),
})

export interface Starters { triggers: string[]; symptoms: string[]; tried: string[] }

/** Suggested chips for the built-in categories, offered until you've used your own. */
export const STARTERS: Record<string, Starters> = {
  migraine: {
    triggers: ['Poor Sleep', 'Bright Light', 'Skipped Meal', 'Stress'],
    symptoms: ['Headache', 'Light Sensitivity', 'Nausea'],
    tried: ['Dark Room', 'Water', 'Medication'],
  },
  overwhelmed: {
    triggers: ['Loud Noise', 'Crowds', 'Too Many Tasks'],
    symptoms: ['Racing Thoughts', 'Irritability', 'Shutdown'],
    tried: ['Headphones', 'Quiet Break', 'Leave'],
  },
  sensory: {
    triggers: ['Loud Noise', 'Bright Light', 'Scratchy Fabric', 'Strong Smell', 'Food Texture', 'Being Touched'],
    symptoms: ['Overload', 'Irritability', 'Headache', 'Shutdown', 'Need to Leave'],
    tried: ['Headphones', 'Sunglasses', 'Change Clothes', 'Quiet Room', 'Leave'],
  },
  good: {
    triggers: ['Music', 'Soft Fabric', 'Time with a Friend', 'Time Outside', 'Favorite Food', 'Quiet'],
    symptoms: ['Joy', 'Calm', 'Energy', 'Connection'],
    tried: [],
  },
}

/** The example categories offered on first run; "Remove them" takes away any you haven't used. */
const EXAMPLE_TRACKERS = ['migraine', 'overwhelmed', 'sensory']

export const hasExamples = (d: Data) => d.trackers.some((t) => EXAMPLE_TRACKERS.includes(t.id))

export function withoutExamples(d: Data): Data {
  const used = (id: string) => d.entries.some((e) => e.trackerId === id) || d.patterns.some((p) => p.trackerId === id)
  const trackers = d.trackers.filter((t) => !EXAMPLE_TRACKERS.includes(t.id) || used(t.id))
  return { ...d, trackers, introDone: true }
}

const norm = (s: string) => s.trim().toLowerCase()

/** Names used before for this tracker, most frequent first. */
export function vocabulary(data: Data, trackerId: string) {
  const count = (names: string[]) => {
    const m = new Map<string, { name: string; n: number }>()
    for (const name of names) {
      const k = norm(name)
      const cur = m.get(k)
      if (cur) cur.n++
      else m.set(k, { name, n: 1 })
    }
    return [...m.values()].sort((a, b) => b.n - a.n).map((x) => x.name)
  }
  const es = data.entries.filter((e) => e.trackerId === trackerId)
  return {
    triggers: count(es.flatMap((e) => e.triggers)),
    symptoms: count(es.flatMap((e) => e.symptoms.map((s) => s.name))),
    tried: count(es.flatMap((e) => e.tried.map((t) => t.name))),
    helped: helpedBefore(es),
  }
}

const HELPED: Effect[] = ['lot', 'some', 'little']

/** Everything that has helped before (a little or more), best first, then most often. */
function helpedBefore(es: Entry[]) {
  const m = new Map<string, { name: string; best: number; n: number }>()
  for (const t of es.flatMap((e) => e.tried)) {
    const rank = HELPED.indexOf(t.effect)
    if (rank < 0) continue
    const k = norm(t.name)
    const cur = m.get(k) ?? { name: t.name, best: rank, n: 0 }
    cur.best = Math.min(cur.best, rank)
    cur.n++
    m.set(k, cur)
  }
  return [...m.values()].sort((a, b) => a.best - b.best || b.n - a.n).map((x) => x.name)
}

/** Events of the pattern's type that back it up: trigger and symptom together, or the thing tried for that symptom. */
export function evidence(data: Data, p: Pattern): Entry[] {
  const hasSym = (e: Entry) => e.symptoms.some((s) => norm(s.name) === norm(p.symptom))
  return data.entries.filter((e) =>
    e.trackerId === p.trackerId && hasSym(e) &&
    (p.kind === 'trigger'
      ? e.triggers.some((t) => norm(t) === norm(p.trigger))
      : e.tried.some((t) => norm(t.name) === norm(p.tried))))
}

/** Basic shape check for imported backups. */
export function isData(x: unknown): x is Data {
  const d = x as Data
  return !!d && d.version === 1 && Array.isArray(d.trackers) && Array.isArray(d.entries)
}

/** Fills in fields added after the first release, so older saves and backups still load. */
export function upgrade(d: Data): Data {
  let out: Data = Array.isArray(d.patterns) ? d : { ...d, patterns: [] }
  if (!Array.isArray(out.senses)) out = { ...out, senses: [] }
  if (!Array.isArray(out.favorites)) out = { ...out, favorites: defaultFavorites() }
  const used = (id: string) => out.entries.some((e) => e.trackerId === id) || out.patterns.some((p) => p.trackerId === id)
  const trackers = out.trackers.filter((t) => !RETIRED_DEFAULTS.includes(t.id) || used(t.id))
  if (trackers.length !== out.trackers.length) out = { ...out, trackers }
  if (out.entries.some((e) => e.example) || out.patterns.some((p) => p.example))
    out = { ...out, entries: out.entries.filter((e) => !e.example), patterns: out.patterns.filter((p) => !p.example) }
  if (!out.sensoryAdded) {
    const add = !out.introDone && !out.trackers.some((t) => t.id === SENSORY_TRACKER.id)
    const at = out.trackers.findIndex((t) => t.id === 'overwhelmed') + 1 || out.trackers.length
    const trackers = add ? [...out.trackers.slice(0, at), SENSORY_TRACKER, ...out.trackers.slice(at)] : out.trackers
    out = { ...out, sensoryAdded: true, trackers }
  }
  if (!out.goodAdded) {
    const hasGood = out.trackers.some((t) => t.good || t.id === GOOD_TRACKER.id)
    out = { ...out, goodAdded: true, trackers: hasGood ? out.trackers : [...out.trackers, GOOD_TRACKER] }
  }
  return out
}
