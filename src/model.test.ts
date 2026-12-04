import { describe, expect, it } from 'vitest'
import { defaultData, isData, patterns, vocabulary, type Data, type Entry } from './model'

const entry = (p: Partial<Entry>): Entry => ({
  id: Math.random().toString(), trackerId: 'arthritis', at: '2026-09-24T10:00:00Z', triggers: [], symptoms: [], tried: [], ...p,
})

const data = (entries: Entry[]): Data => ({ ...defaultData(), entries })

describe('patterns', () => {
  const d = data([
    entry({ triggers: ['Cold Weather', 'Sewing'], symptoms: [{ name: 'Stiff Hands', severity: 'mild' }], tried: [{ name: 'Compression Gloves', effect: 'some' }] }),
    entry({ triggers: ['cold weather'], symptoms: [{ name: 'stiff hands', severity: 'mild' }], tried: [{ name: 'Compression Gloves', effect: 'lot' }] }),
    entry({ triggers: ['Cold Weather'], symptoms: [{ name: 'Clumsiness', severity: 'moderate' }] }),
    entry({ trackerId: 'migraine', triggers: ['Cold Weather'], symptoms: [{ name: 'Aura', severity: 'severe' }] }),
  ])

  it('links triggers to symptoms, ignoring letter case and other trackers', () => {
    const { links } = patterns(d, 'arthritis')
    expect(links[0]).toMatchObject({ trigger: 'Cold Weather', symptom: 'Stiff Hands', together: 2, triggerCount: 3, typicalSeverity: 'mild' })
    expect(links.some((l) => l.symptom === 'Aura')).toBe(false)
  })

  it('respects the minimum number of times together', () => {
    expect(patterns(d, 'arthritis', 2).links).toHaveLength(1)
  })

  it('summarises what helped each symptom', () => {
    const { supports } = patterns(d, 'arthritis')
    expect(supports).toEqual([{ symptom: 'Stiff Hands', tried: 'Compression Gloves', times: 2, typicalEffect: 'some' }])
  })

  it('handles a tracker with no entries', () => {
    expect(patterns(d, 'ocd')).toEqual({ links: [], supports: [] })
  })
})

describe('vocabulary', () => {
  it('lists past names for the tracker, most used first', () => {
    const d = data([entry({ triggers: ['Sewing'] }), entry({ triggers: ['Dishes', 'sewing'] })])
    expect(vocabulary(d, 'arthritis').triggers).toEqual(['Sewing', 'Dishes'])
  })
})

describe('isData', () => {
  it('accepts a backup and rejects other JSON', () => {
    expect(isData(defaultData())).toBe(true)
    expect(isData({ foo: 1 })).toBe(false)
  })
})
