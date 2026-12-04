import { useEffect, useMemo, useState } from 'preact/hooks'
import {
  EFFECTS, SEVERITIES, effectLabel, newId, patterns, vocabulary,
  type Data, type Effect, type Entry, type Severity, type Tracker,
} from './model'
import { exportFile, importFile, load, save } from './store'
import { ICON_NAMES, Icon, Plus } from './icons'

type Screen =
  | { name: 'home' }
  | { name: 'log'; entry: Entry; isNew: boolean }
  | { name: 'events' }
  | { name: 'patterns' }
  | { name: 'addTracker' }
  | { name: 'backup' }

const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString()
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })

export function App() {
  const [data, setData] = useState<Data | null>(null)
  const [screen, setScreen] = useState<Screen>({ name: 'home' })

  useEffect(() => { load().then(setData) }, [])
  if (!data) return <main class="app" aria-busy="true" />

  const update = (d: Data) => { setData(d); save(d) }
  const home = () => setScreen({ name: 'home' })
  const tracker = (id: string) => data.trackers.find((t) => t.id === id)

  const startLog = (t: Tracker) =>
    setScreen({ name: 'log', isNew: true, entry: { id: newId(), trackerId: t.id, at: new Date().toISOString(), triggers: [], symptoms: [], tried: [] } })
  const editLog = (e: Entry) => setScreen({ name: 'log', isNew: false, entry: structuredClone(e) })
  const saveEntry = (e: Entry) => {
    const rest = data.entries.filter((x) => x.id !== e.id)
    update({ ...data, entries: [...rest, e].sort((a, b) => b.at.localeCompare(a.at)) })
    home()
  }
  const deleteEntry = (id: string) => { update({ ...data, entries: data.entries.filter((x) => x.id !== id) }); home() }

  switch (screen.name) {
    case 'home':
      return <Home data={data} onPick={startLog} onUpdate={editLog} go={setScreen} update={update} />
    case 'log': {
      const t = tracker(screen.entry.trackerId)
      return (
        <LogScreen key={screen.entry.id} data={data} title={t?.name ?? 'Event'} initial={screen.entry} isNew={screen.isNew}
          onSave={saveEntry} onDelete={deleteEntry} onBack={home} />
      )
    }
    case 'events':
      return <Events data={data} onEdit={editLog} onBack={home} />
    case 'patterns':
      return <PatternsScreen data={data} onBack={home} />
    case 'addTracker':
      return (
        <AddTracker onBack={home} onSave={(t) => { update({ ...data, trackers: [...data.trackers, t] }); home() }} />
      )
    case 'backup':
      return <Backup data={data} onBack={home} onImport={(d) => { update(d); home() }} />
  }
}

function Header({ title, onBack, right }: { title: string; onBack?: () => void; right?: preact.ComponentChildren }) {
  return (
    <header class="header">
      <div class="header-row">
        {onBack ? <button class="link" onClick={onBack}>‹ Back</button> : <span />}
        {right}
      </div>
      <h1>{title}</h1>
    </header>
  )
}

function Home({ data, onPick, onUpdate, go, update }: {
  data: Data; onPick: (t: Tracker) => void; onUpdate: (e: Entry) => void
  go: (s: Screen) => void; update: (d: Data) => void
}) {
  const [editing, setEditing] = useState(false)
  const [confirm, setConfirm] = useState<Tracker | null>(null)
  const today = data.entries.find((e) => isToday(e.at))
  const todayName = today && data.trackers.find((t) => t.id === today.trackerId)?.name

  const remove = (t: Tracker) => {
    update({ ...data, trackers: data.trackers.filter((x) => x.id !== t.id), entries: data.entries.filter((e) => e.trackerId !== t.id) })
    setConfirm(null)
  }

  return (
    <main class="app">
      <header class="header">
        <div class="header-row">
          {today ? (
            <div class="status">
              <button class="pill" onClick={() => onUpdate(today)}>Update</button>
              <span>Today's {todayName}</span>
            </div>
          ) : <span />}
          <button class="link" onClick={() => { setEditing(!editing); setConfirm(null) }}>{editing ? 'Done' : 'Edit'}</button>
        </div>
        <h1>What's happening?</h1>
      </header>

      {confirm && (
        <div class="panel" role="alert">
          <p>Remove {confirm.name}{countFor(data, confirm.id) ? ` and its ${countFor(data, confirm.id)} logged events` : ''}? This can't be undone.</p>
          <div class="row">
            <button class="primary" onClick={() => remove(confirm)}>Remove</button>
            <button class="secondary" onClick={() => setConfirm(null)}>Keep it</button>
          </div>
        </div>
      )}

      <div class="grid">
        {data.trackers.map((t) => (
          <div class="tile-wrap" key={t.id}>
            <button class="tile" onClick={() => onPick(t)}>
              <span class="tile-icon"><Icon name={t.icon} size={34} /></span>
              <span class="tile-name">{t.name}</span>
            </button>
            {editing && (
              <button class="remove" aria-label={`Remove ${t.name}`} onClick={() => setConfirm(t)}>×</button>
            )}
          </div>
        ))}
        <button class="tile add" onClick={() => go({ name: 'addTracker' })}>
          <span class="tile-icon"><Plus size={28} /></span>
          <span>add</span>
        </button>
      </div>

      <nav class="nav">
        <button class="navbtn" onClick={() => go({ name: 'events' })}><Icon name="sun" size={22} stroke={2} /> My Events</button>
        <button class="navbtn" onClick={() => go({ name: 'patterns' })}><Icon name="joint" size={22} stroke={2} /> My Patterns</button>
      </nav>
      <button class="link small" onClick={() => go({ name: 'backup' })}>Backup and restore</button>
    </main>
  )
}

const countFor = (d: Data, trackerId: string) => d.entries.filter((e) => e.trackerId === trackerId).length

function Adder({ label, onAdd }: { label: string; onAdd: (name: string) => void }) {
  const [open, setOpen] = useState(false)
  const [v, setV] = useState('')
  const submit = (ev: Event) => { ev.preventDefault(); if (v.trim()) onAdd(v.trim()); setV(''); setOpen(false) }
  if (!open) return <button class="chip plus" aria-label={label} onClick={() => setOpen(true)}><Plus size={18} /></button>
  return (
    <form class="adder" onSubmit={submit}>
      <input aria-label={label} value={v} onInput={(e) => setV(e.currentTarget.value)} autoFocus />
      <button class="primary" type="submit">Add</button>
      <button class="secondary" type="button" onClick={() => setOpen(false)}>Cancel</button>
    </form>
  )
}

function LogScreen({ data, title, initial, isNew, onSave, onDelete, onBack }: {
  data: Data; title: string; initial: Entry; isNew: boolean
  onSave: (e: Entry) => void; onDelete: (id: string) => void; onBack: () => void
}) {
  const [e, setE] = useState(initial)
  const vocab = useMemo(() => vocabulary(data, e.trackerId), [data, e.trackerId])
  const has = (list: string[], n: string) => list.some((x) => x.toLowerCase() === n.toLowerCase())

  const triggerOptions = [...e.triggers, ...vocab.triggers.filter((t) => !has(e.triggers, t))]
  const toggleTrigger = (t: string) =>
    setE({ ...e, triggers: has(e.triggers, t) ? e.triggers.filter((x) => x.toLowerCase() !== t.toLowerCase()) : [...e.triggers, t] })

  const symptomNames = e.symptoms.map((s) => s.name)
  const triedNames = e.tried.map((s) => s.name)
  const addSymptom = (name: string) => !has(symptomNames, name) && setE({ ...e, symptoms: [...e.symptoms, { name, severity: 'mild' }] })
  const addTried = (name: string) => !has(triedNames, name) && setE({ ...e, tried: [...e.tried, { name, effect: 'some' }] })
  const lastSeverity = (name: string) => {
    const prev = data.entries.find((x) => x.id !== e.id && x.trackerId === e.trackerId && x.symptoms.some((s) => s.name.toLowerCase() === name.toLowerCase()))
    return prev?.symptoms.find((s) => s.name.toLowerCase() === name.toLowerCase())?.severity
  }

  return (
    <main class="app">
      <Header title={title} onBack={onBack} right={<span class="muted">{fmtDate(e.at)}</span>} />

      <section>
        <h2>What led up to it?</h2>
        <div class="chips">
          {triggerOptions.map((t) => (
            <button key={t} class="chip" aria-pressed={has(e.triggers, t)} onClick={() => toggleTrigger(t)}>{t}</button>
          ))}
          <Adder label="Add something that led up to it" onAdd={(t) => !has(e.triggers, t) && setE({ ...e, triggers: [...e.triggers, t] })} />
        </div>
      </section>

      <section class="boxed">
        <div class="section-head">
          <h2>Symptoms</h2>
          <span class="hint">If you can, compare to other times you've had this symptom.</span>
        </div>
        {e.symptoms.map((s, i) => {
          const last = lastSeverity(s.name)
          return (
            <div class="item" key={s.name}>
              <span class="item-name">{s.name}{last && <span class="hint"> last time: {last}</span>}</span>
              <select aria-label={`How bad was ${s.name}`} value={s.severity}
                onChange={(ev) => setE({ ...e, symptoms: e.symptoms.map((x, j) => j === i ? { ...x, severity: ev.currentTarget.value as Severity } : x) })}>
                {SEVERITIES.map((v) => <option value={v}>{v}</option>)}
              </select>
              <button class="x" aria-label={`Remove ${s.name}`} onClick={() => setE({ ...e, symptoms: e.symptoms.filter((_, j) => j !== i) })}>×</button>
            </div>
          )
        })}
        <div class="chips">
          {vocab.symptoms.filter((s) => !has(symptomNames, s)).slice(0, 8).map((s) => (
            <button key={s} class="chip ghost" onClick={() => addSymptom(s)}>+ {s}</button>
          ))}
          <Adder label="Add a symptom" onAdd={addSymptom} />
        </div>
      </section>

      <section>
        <h2>What did you try?</h2>
        {e.tried.map((t, i) => (
          <div class="item" key={t.name}>
            <span class="item-name">{t.name}</span>
            <select aria-label={`Did ${t.name} help`} value={t.effect}
              onChange={(ev) => setE({ ...e, tried: e.tried.map((x, j) => j === i ? { ...x, effect: ev.currentTarget.value as Effect } : x) })}>
              {EFFECTS.map((v) => <option value={v.value}>{v.label}</option>)}
            </select>
            <button class="x" aria-label={`Remove ${t.name}`} onClick={() => setE({ ...e, tried: e.tried.filter((_, j) => j !== i) })}>×</button>
          </div>
        ))}
        <div class="chips">
          {vocab.tried.filter((s) => !has(triedNames, s)).slice(0, 8).map((s) => (
            <button key={s} class="chip ghost" onClick={() => addTried(s)}>+ {s}</button>
          ))}
          <Adder label="Add something you tried" onAdd={addTried} />
        </div>
      </section>

      <section>
        <label class="h2" for="note">Notes</label>
        <textarea id="note" rows={3} value={e.note ?? ''} onInput={(ev) => setE({ ...e, note: ev.currentTarget.value })} />
      </section>

      <div class="row bottom">
        <button class="primary" onClick={() => onSave(e)}>Save</button>
        {!isNew && <button class="secondary" onClick={() => onDelete(e.id)}>Delete</button>}
      </div>
    </main>
  )
}

function Events({ data, onEdit, onBack }: { data: Data; onEdit: (e: Entry) => void; onBack: () => void }) {
  return (
    <main class="app">
      <Header title="Events" onBack={onBack} />
      {data.entries.length === 0 && <p class="muted">Nothing logged yet. Tap something on the home screen to start.</p>}
      {data.entries.map((e) => {
        const t = data.trackers.find((x) => x.id === e.trackerId)
        return (
          <article class="event" key={e.id}>
            <div class="event-head">
              <span><strong>{t?.name ?? 'Event'}</strong> <button class="link small" onClick={() => onEdit(e)}>edit</button></span>
              <span class="muted">{fmtDate(e.at)}, {fmtTime(e.at)}</span>
            </div>
            {e.triggers.length > 0 && <p>{e.triggers.join(', ')}</p>}
            {e.symptoms.length > 0 && <><Arrow /><p>{e.symptoms.map((s) => `${s.name} (${s.severity})`).join(', ')}</p></>}
            {e.tried.length > 0 && <><Arrow /><p>{e.tried.map((s) => `${s.name} ${effectLabel(s.effect)}`).join(', ')}</p></>}
            {e.note && <p class="muted">{e.note}</p>}
          </article>
        )
      })}
    </main>
  )
}

const Arrow = () => <span class="arrow" aria-hidden="true">↓</span>

function PatternsScreen({ data, onBack }: { data: Data; onBack: () => void }) {
  const withEntries = data.trackers.filter((t) => countFor(data, t.id) > 0)
  return (
    <main class="app">
      <Header title="Patterns" onBack={onBack} />
      {withEntries.length === 0 && <p class="muted">Patterns show up here once you've logged a few events.</p>}
      {withEntries.map((t) => {
        const p = patterns(data, t.id)
        return (
          <article class="event" key={t.id}>
            <div class="event-head"><strong>{t.name}</strong><span class="muted">{countFor(data, t.id)} logged</span></div>
            {p.links.length > 0 && (
              <>
                <h3>Triggers</h3>
                <ul>
                  {p.links.slice(0, 8).map((l) => (
                    <li key={l.trigger + l.symptom}>
                      {l.trigger} → {l.symptom} ({l.typicalSeverity})
                      <span class="hint"> {l.together} of {l.triggerCount} times</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {p.supports.length > 0 && (
              <>
                <h3>Supports</h3>
                <ul>
                  {p.supports.slice(0, 8).map((s) => (
                    <li key={s.symptom + s.tried}>
                      {s.symptom}: {s.tried} {effectLabel(s.typicalEffect)}
                      <span class="hint"> tried {s.times}×</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </article>
        )
      })}
    </main>
  )
}

function AddTracker({ onSave, onBack }: { onSave: (t: Tracker) => void; onBack: () => void }) {
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('heart')
  return (
    <main class="app">
      <Header title="Track something new" onBack={onBack} />
      <form class="stack" onSubmit={(ev) => { ev.preventDefault(); if (name.trim()) onSave({ id: newId(), name: name.trim(), icon }) }}>
        <label class="h2" for="tname">Name</label>
        <input id="tname" value={name} onInput={(e) => setName(e.currentTarget.value)} placeholder="e.g. Back pain" autoFocus />
        <span class="h2">Icon</span>
        <div class="icons">
          {ICON_NAMES.map((n) => (
            <button type="button" key={n} class="iconbtn" aria-label={n} aria-pressed={icon === n} onClick={() => setIcon(n)}>
              <Icon name={n} />
            </button>
          ))}
        </div>
        <button class="primary" type="submit" disabled={!name.trim()}>Add</button>
      </form>
    </main>
  )
}

function Backup({ data, onImport, onBack }: { data: Data; onImport: (d: Data) => void; onBack: () => void }) {
  const [err, setErr] = useState('')
  return (
    <main class="app">
      <Header title="Backup and restore" onBack={onBack} />
      <p>Everything you log stays on this device. Save a backup file now and then, or to move to a new phone.</p>
      <button class="primary" onClick={() => exportFile(data)}>Save a backup file</button>
      <label class="secondary filebtn">
        Restore from a backup file
        <input type="file" accept="application/json,.json" onChange={async (ev) => {
          const f = ev.currentTarget.files?.[0]
          if (!f) return
          try { onImport(await importFile(f)) } catch (e) { setErr((e as Error).message) }
        }} />
      </label>
      <p class="muted">Restoring replaces what's on this device.</p>
      {err && <p role="alert">{err}</p>}
    </main>
  )
}
