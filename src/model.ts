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
  note?: string
  example?: boolean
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
  /** Set once the first-time note about the examples is closed. */
  introDone?: boolean
  /** Set once the default good-things category has been offered, so removing it sticks. */
  goodAdded?: boolean
}

export const GOOD_TRACKER: Tracker = { id: 'good', name: 'Something Good', icon: 'sun', good: true }
/** Categories that used to ship by default; dropped from saved data if never used. */
const RETIRED_DEFAULTS = ['arthritis', 'ocd']

export const newId = () =>
  (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36))

export const defaultData = (): Data => ({
  version: 1,
  trackers: [
    { id: 'migraine', name: 'Migraine', icon: 'bolt' },
    { id: 'overwhelmed', name: 'Overwhelmed', icon: 'waves' },
    { id: 'unsure', name: 'Not Sure Yet', icon: 'question' },
    GOOD_TRACKER,
  ],
  goodAdded: true,
  entries: exampleEntries(),
  patterns: [
    { id: 'ex-p1', trackerId: 'migraine', kind: 'trigger', trigger: 'Bright Light', symptom: 'Headache', severity: 'severe', example: true },
    { id: 'ex-p2', trackerId: 'migraine', kind: 'support', symptom: 'Headache', tried: 'Dark Room', effect: 'lot', example: true },
    { id: 'ex-p3', trackerId: 'overwhelmed', kind: 'trigger', trigger: 'Loud Noise', symptom: 'Shutdown', severity: 'moderate', example: true },
    { id: 'ex-p4', trackerId: 'overwhelmed', kind: 'support', symptom: 'Shutdown', tried: 'Quiet Break', effect: 'lot', example: true },
  ],
})

const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString()

/** Two example events, shown the first time the app opens. */
function exampleEntries(): Entry[] {
  return [
    {
      id: 'ex-migraine', trackerId: 'migraine', at: daysAgo(1), example: true,
      triggers: ['Poor Sleep', 'Bright Light', 'Skipped Meal'],
      symptoms: [{ name: 'Headache', severity: 'severe' }, { name: 'Light Sensitivity', severity: 'moderate' }, { name: 'Nausea', severity: 'mild' }],
      tried: [{ name: 'Dark Room', effect: 'lot' }, { name: 'Water', effect: 'little' }],
    },
    {
      id: 'ex-overwhelmed', trackerId: 'overwhelmed', at: daysAgo(2), example: true,
      triggers: ['Loud Noise', 'Crowds', 'Too Many Tasks'],
      symptoms: [{ name: 'Racing Thoughts', severity: 'moderate' }, { name: 'Irritability', severity: 'mild' }, { name: 'Shutdown', severity: 'moderate' }],
      tried: [{ name: 'Headphones', effect: 'some' }, { name: 'Quiet Break', effect: 'lot' }],
    },
  ]
}

export const hasExamples = (d: Data) => d.entries.some((e) => e.example) || d.patterns.some((p) => p.example)
/** The example categories; removing the examples removes these tiles too unless you've used them. */
const EXAMPLE_TRACKERS = ['migraine', 'overwhelmed']

export function withoutExamples(d: Data): Data {
  const entries = d.entries.filter((e) => !e.example)
  const patterns = d.patterns.filter((p) => !p.example)
  const used = (id: string) => entries.some((e) => e.trackerId === id) || patterns.some((p) => p.trackerId === id)
  const trackers = d.trackers.filter((t) => !EXAMPLE_TRACKERS.includes(t.id) || used(t.id))
  return { ...d, trackers, entries, patterns, introDone: true }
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
  const used = (id: string) => out.entries.some((e) => e.trackerId === id) || out.patterns.some((p) => p.trackerId === id)
  const trackers = out.trackers.filter((t) => !RETIRED_DEFAULTS.includes(t.id) || used(t.id))
  if (trackers.length !== out.trackers.length) out = { ...out, trackers }
  if (!out.goodAdded) {
    const hasGood = out.trackers.some((t) => t.good || t.id === GOOD_TRACKER.id)
    out = { ...out, goodAdded: true, trackers: hasGood ? out.trackers : [...out.trackers, GOOD_TRACKER] }
  }
  return out
}
