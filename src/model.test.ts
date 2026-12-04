import { describe, expect, it } from 'vitest'
import { defaultData, effectLabel, effectPattern, isData, upgrade, vocabulary, type Data, type Entry } from './model'

const entry = (p: Partial<Entry>): Entry => ({
  id: Math.random().toString(), trackerId: 'arthritis', at: '2026-09-24T10:00:00Z', triggers: [], symptoms: [], tried: [], ...p,
})
const data = (entries: Entry[]): Data => ({ ...defaultData(), entries })

describe('vocabulary', () => {
  it('lists past names for the tracker, most used first, ignoring letter case', () => {
    const d = data([entry({ triggers: ['Sewing'] }), entry({ triggers: ['Dishes', 'sewing'] }), entry({ trackerId: 'migraine', triggers: ['Light'] })])
    expect(vocabulary(d, 'arthritis').triggers).toEqual(['Sewing', 'Dishes'])
  })
})

describe('effect wording', () => {
  it('uses the mockup wording for events and present tense for patterns', () => {
    expect(effectLabel('some')).toBe('helped some')
    expect(effectLabel('none')).toBe('no effect')
    expect(effectPattern('some')).toBe('help some')
  })
})

describe('saved data', () => {
  it('accepts a backup and rejects other JSON', () => {
    expect(isData(defaultData())).toBe(true)
    expect(isData({ foo: 1 })).toBe(false)
  })

  it('upgrades saves from before noted patterns existed', () => {
    const { patterns: _, ...old } = defaultData()
    expect(upgrade(old as Data).patterns).toEqual([])
  })
})

describe('what did you try suggestions', () => {
  it('lists everything that helped before for this tracker, best first, and leaves out what never helped', () => {
    const d = data([
      entry({ tried: [{ name: 'Rest', effect: 'little' }, { name: 'Coffee', effect: 'worse' }, { name: 'Ice', effect: 'none' }] }),
      entry({ tried: [{ name: 'Compression Gloves', effect: 'lot' }, { name: 'rest', effect: 'little' }] }),
      entry({ tried: [{ name: 'Heat', effect: 'some' }, { name: 'Ice', effect: 'little' }] }),
      entry({ trackerId: 'migraine', tried: [{ name: 'Dark room', effect: 'lot' }] }),
    ])
    expect(vocabulary(d, 'arthritis').helped).toEqual(['Compression Gloves', 'Heat', 'Rest', 'Ice'])
  })
})
