export type Severity = 'mild' | 'moderate' | 'severe'
export type Effect = 'worse' | 'none' | 'little' | 'some' | 'lot'

export const SEVERITIES: Severity[] = ['mild', 'moderate', 'severe']
export const EFFECTS: { value: Effect; label: string }[] = [
  { value: 'worse', label: 'made it worse' },
  { value: 'none', label: 'no effect' },
  { value: 'little', label: 'helped a little' },
  { value: 'some', label: 'helped some' },
  { value: 'lot', label: 'helped a lot' },
]
export const effectLabel = (e: Effect) => EFFECTS.find((x) => x.value === e)!.label
const EFFECT_SCORE: Record<Effect, number> = { worse: -1, none: 0, little: 1, some: 2, lot: 3 }

export interface Tracker {
  id: string
  name: string
  icon: string
}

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
}

export interface Data {
  version: 1
  trackers: Tracker[]
  entries: Entry[]
}

export const newId = () =>
  (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36))

export const defaultData = (): Data => ({
  version: 1,
  trackers: [
    { id: 'migraine', name: 'Migraine', icon: 'bolt' },
    { id: 'overwhelmed', name: 'Overwhelmed', icon: 'waves' },
    { id: 'arthritis', name: 'Arthritis Flare', icon: 'joint' },
    { id: 'ocd', name: 'OCD', icon: 'loop' },
    { id: 'unsure', name: 'Not Sure Yet', icon: 'question' },
  ],
  entries: [],
})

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
  }
}

export interface TriggerLink {
  trigger: string
  symptom: string
  together: number // entries with both
  triggerCount: number // entries with the trigger
  typicalSeverity: Severity
}

export interface Support {
  symptom: string
  tried: string
  times: number
  typicalEffect: Effect
}

export interface Patterns {
  links: TriggerLink[]
  supports: Support[]
}

const mostCommon = <T,>(xs: T[]): T => {
  const m = new Map<T, number>()
  let best = xs[0]
  let bestN = 0
  for (const x of xs) {
    const n = (m.get(x) ?? 0) + 1
    m.set(x, n)
    if (n > bestN) [best, bestN] = [x, n]
  }
  return best
}

/**
 * Patterns for one tracker. A link is "this trigger came before this symptom";
 * it is shown once it has happened together at least `minTogether` times.
 * A support is "for this symptom, this thing was tried", with its usual effect.
 */
export function patterns(data: Data, trackerId: string, minTogether = 1): Patterns {
  const es = data.entries.filter((e) => e.trackerId === trackerId)
  const pairs = new Map<string, { trigger: string; symptom: string; sev: Severity[] }>()
  const triggerCounts = new Map<string, number>()
  const sup = new Map<string, { symptom: string; tried: string; effects: Effect[] }>()

  for (const e of es) {
    const trigs = [...new Map(e.triggers.map((t) => [norm(t), t])).values()]
    for (const t of trigs) triggerCounts.set(norm(t), (triggerCounts.get(norm(t)) ?? 0) + 1)
    for (const t of trigs)
      for (const s of e.symptoms) {
        const k = norm(t) + '\u0000' + norm(s.name)
        const p = pairs.get(k) ?? { trigger: t, symptom: s.name, sev: [] }
        p.sev.push(s.severity)
        pairs.set(k, p)
      }
    for (const s of e.symptoms)
      for (const tr of e.tried) {
        const k = norm(s.name) + '\u0000' + norm(tr.name)
        const p = sup.get(k) ?? { symptom: s.name, tried: tr.name, effects: [] }
        p.effects.push(tr.effect)
        sup.set(k, p)
      }
  }

  const links = [...pairs.values()]
    .filter((p) => p.sev.length >= minTogether)
    .map((p) => ({
      trigger: p.trigger,
      symptom: p.symptom,
      together: p.sev.length,
      triggerCount: triggerCounts.get(norm(p.trigger)) ?? p.sev.length,
      typicalSeverity: mostCommon(p.sev),
    }))
    .sort((a, b) => b.together - a.together || b.together / b.triggerCount - a.together / a.triggerCount)

  const supports = [...sup.values()]
    .map((p) => {
      const avg = p.effects.reduce((a, e) => a + EFFECT_SCORE[e], 0) / p.effects.length
      const typicalEffect = (Object.keys(EFFECT_SCORE) as Effect[]).reduce((best, e) =>
        Math.abs(EFFECT_SCORE[e] - avg) < Math.abs(EFFECT_SCORE[best] - avg) ? e : best,
      )
      return { symptom: p.symptom, tried: p.tried, times: p.effects.length, typicalEffect }
    })
    .sort((a, b) => EFFECT_SCORE[b.typicalEffect] - EFFECT_SCORE[a.typicalEffect] || b.times - a.times)

  return { links, supports }
}

/** Basic shape check for imported backups. */
export function isData(x: unknown): x is Data {
  const d = x as Data
  return !!d && d.version === 1 && Array.isArray(d.trackers) && Array.isArray(d.entries)
}
