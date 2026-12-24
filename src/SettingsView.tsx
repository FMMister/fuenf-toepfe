import { useState } from 'react'
import { useApp } from './ctx'
import * as DB from './db'
import { addDays, CURRENCIES, nextDate, parseAmount, parseBackup, sum, toCsv, type Category, type Kind, type Lang, type Rule } from './logic'
import { saveBackup, saveFile } from './files'

const LANG_NAMES: Record<Lang, string> = { de: 'Deutsch', en: 'English', es: 'Español' }

export function SettingsView() {
  return <><General /><PotEditor /><Rules /><Categories /><DataCard /></>
}

function General() {
  const { data, t, run } = useApp()
  const s = data.settings
  return (
    <section className="card"><h2>{t.general}</h2>
      <div className="two">
        <label className="field">{t.language}
          <select value={s.lang} onChange={e => run(() => DB.patchSettings({ lang: e.target.value as Lang }))}>{Object.entries(LANG_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="field">{t.currency}
          <select value={s.currency} onChange={e => run(() => DB.patchSettings({ currency: e.target.value }))}>{CURRENCIES.map(c => <option key={c}>{c}</option>)}</select></label>
      </div>
      <p className="hint">{t.currencyHint}</p>
    </section>
  )
}

function PotEditor() {
  const { data, t, f, run, potName } = useApp()
  const [rows, setRows] = useState(() => data.settings.pots.map((p, i) => ({ name: potName(i), pct: String(p.pct), opening: f.input(p.opening) })))
  const [err, setErr] = useState('')
  const pcts = rows.map(r => (/^\d{1,3}$/.test(r.pct.trim()) ? Number(r.pct) : NaN))
  const total = sum(pcts)
  const set = (i: number, patch: Partial<(typeof rows)[0]>) => { setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r))); setErr('') }
  function save() {
    if (total !== 100) return setErr(t.mustBe100)
    const opening = rows.map(r => (r.opening.trim() === '' ? 0 : parseAmount(r.opening)))
    if (opening.some(o => o === null)) return setErr(t.badOpening)
    // Unveraenderte Standardnamen leer speichern, damit sie der Sprache folgen.
    const pots = rows.map((r, i) => ({ name: r.name.trim() === t.potNames[i] ? '' : r.name.trim(), pct: pcts[i], opening: opening[i]! }))
    run(() => DB.patchSettings({ pots }), t.saved)
  }
  return (
    <section className="card"><h2>{t.potSettings}</h2>
      <div className="stack" aria-hidden="true">{pcts.map((p, i) => p > 0 && <i key={i} className={`p${i}`} style={{ flexGrow: p }} />)}</div>
      <div className="potgrid">
        <span>{t.name}</span><span>{t.share}</span><span>{t.opening}</span>
        {rows.map((r, i) => [
          <div key={`n${i}`} className="potname"><i className={`dot p${i}`} /><input aria-label={`${t.name} ${i + 1}`} maxLength={40} value={r.name} onChange={e => set(i, { name: e.target.value })} /></div>,
          <input key={`p${i}`} aria-label={`${t.share} ${r.name}`} inputMode="numeric" value={r.pct} onChange={e => set(i, { pct: e.target.value })} />,
          <input key={`o${i}`} aria-label={`${t.opening} ${r.name}`} inputMode="decimal" value={r.opening} onChange={e => set(i, { opening: e.target.value })} />,
        ])}
      </div>
      <p className={total === 100 ? 'hint' : 'hint bad'}>{t.total}: {Number.isNaN(total) ? '–' : total} %. {t.potNote}</p>
      <p className="err" role="alert">{err}</p>
      <div className="actions"><button className="primary" onClick={save}>{t.save}</button></div>
    </section>
  )
}

function Rules() {
  const { data, t, f, now, run, open, catName } = useApp()
  // Beim Fortsetzen werden die pausierten Termine uebersprungen, nicht nachgebucht.
  const toggle = (r: Rule) => run(() => {
    const y = addDays(now, -1)
    return DB.putRule(r.paused ? { ...r, paused: false, bookedUntil: r.bookedUntil && r.bookedUntil > y ? r.bookedUntil : y } : { ...r, paused: true })
  })
  return (
    <section className="card"><h2>{t.recurring}</h2>
      {!data.rules.length && <p className="hint">{t.recurringNone}</p>}
      {data.rules.map(r => (
        <div className="row item" key={r.id}>
          <span className="grow"><span>{catName(data.categories.find(c => c.id === r.categoryId))} · {f.signed(r.kind === 'income' ? r.amount : -r.amount)}</span>
            <small>{t[r.freq]} · {r.paused ? t.paused : `${t.next}: ${f.date(nextDate(r, now))}`}{r.note && ` · ${r.note}`}</small></span>
          <span className="btns"><button onClick={() => toggle(r)}>{r.paused ? t.resume : t.pause}</button>
          <button onClick={() => open({ rule: r })}>{t.edit}</button></span>
        </div>
      ))}
    </section>
  )
}

function Categories() {
  const { data, t, potName, catName } = useApp()
  const [edit, setEdit] = useState<Category | null>(null)
  const blank = (kind: Kind): Category => ({ id: crypto.randomUUID(), kind, name: '', pot: 0, saving: false, archived: false })
  return (
    <section className="card"><h2>{t.categories}</h2>
      {(['expense', 'income'] as Kind[]).map(k => (
        <div key={k}><h3>{t[k]}</h3>
          <div className="chips">
            {data.categories.filter(c => c.kind === k).sort((a, b) => a.pot - b.pot || catName(a).localeCompare(catName(b))).map(c => (
              <button key={c.id} className={c.archived ? 'off' : ''} aria-pressed={edit?.id === c.id} title={k === 'expense' ? potName(c.pot) : undefined} onClick={() => setEdit(c)}>
                {k === 'expense' && <i className={`dot p${c.pot}`} />}{catName(c)}{c.archived && ` (${t.archived})`}
              </button>
            ))}
            <button className="new" onClick={() => setEdit(blank(k))}>+ {t.newCategory}</button>
          </div>
          {edit?.kind === k && <CategoryForm key={edit.id} c={edit} close={() => setEdit(null)} />}
        </div>
      ))}
    </section>
  )
}

function CategoryForm({ c, close }: { c: Category; close: () => void }) {
  const { data, t, run, potName, catName } = useApp()
  const exists = data.categories.some(x => x.id === c.id)
  const used = data.txs.some(x => x.categoryId === c.id) || data.rules.some(x => x.categoryId === c.id)
  const [name, setName] = useState(exists ? catName(c) : '')
  const [pot, setPot] = useState(c.pot)
  const [saving, setSaving] = useState(c.saving)
  const [err, setErr] = useState('')
  const put = async (patch: Partial<Category>) => { if (await run(() => DB.putCategory({ ...c, ...patch }))) close() }
  function save() {
    const n = name.trim()
    if (!n) return setErr(t.needName)
    put({ name: n === t.cats[c.id] ? '' : n, pot, saving })
  }
  return (
    <div className="inset">
      <label className="field">{t.name}<input autoFocus maxLength={40} value={name} onChange={e => { setName(e.target.value); setErr('') }} /></label>
      {c.kind === 'expense' && <>
        <label className="field">{t.pot}<select value={pot} onChange={e => setPot(Number(e.target.value))}>{data.settings.pots.map((_, i) => <option key={i} value={i}>{potName(i)}</option>)}</select></label>
        <label className="check"><input type="checkbox" checked={saving} onChange={e => setSaving(e.target.checked)} />{t.countsSaving}</label>
      </>}
      <p className="err" role="alert">{err}</p>
      <div className="actions">
        {exists && (used
          ? <button onClick={() => put({ archived: !c.archived })}>{c.archived ? t.show : t.hide}</button>
          : <button className="danger" onClick={async () => { if (confirm(t.confirmDelete) && await run(() => DB.deleteCategory(c.id))) close() }}>{t.delete}</button>)}
        <button onClick={close}>{t.cancel}</button><button className="primary" onClick={save}>{t.save}</button>
      </div>
    </div>
  )
}

function DataCard() {
  const { data, t, f, now, run, toast, potName, catName } = useApp()
  const s = data.settings
  async function restore(file: File) {
    let d
    try { d = parseBackup(await file.text()) } catch { return toast(t.importBad) }
    if (!confirm(t.confirmImport.replace('{n}', String(d.txs.length)))) return
    if (await run(() => DB.replaceAll(d))) location.reload()
  }
  const csv = () => run(async () => {
    const rows = [...data.txs].sort((a, b) => a.date.localeCompare(b.date)).map(x => [
      x.date, x.kind === 'income' ? t.incomeOne : t.expenseOne, catName(data.categories.find(c => c.id === x.categoryId)),
      x.kind === 'expense' ? potName(x.pot!) : '', x.kind === 'income' ? x.amount : -x.amount, s.currency, x.note,
    ])
    await saveFile(`fuenf-toepfe-${now}.csv`, 'text/csv', toCsv([[t.date, t.csvType, t.category, t.pot, t.amount, t.currency, t.note.replace(/ \(.*/, '')], ...rows], s.lang))
  })
  return (
    <section className="card"><h2>{t.data}</h2><p className="hint">{t.dataHint}</p>
      <p>{s.lastBackup ? `${t.lastBackup}: ${f.date(s.lastBackup)}` : t.neverBackup}</p>
      <div className="actions start">
        <button className="primary" onClick={() => run(() => saveBackup(data, now))}>{t.exportJson}</button>
        <label className="btn">{t.importJson}<input type="file" accept=".json,application/json" onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (file) restore(file) }} /></label>
        <button onClick={csv}>{t.exportCsv}</button>
      </div>
    </section>
  )
}
