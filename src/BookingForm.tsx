import { useEffect, useRef, useState } from 'react'
import { useApp, type FormInit } from './ctx'
import * as DB from './db'
import { isDate, parseAmount, split, type Freq, type Kind, type Rule, type Tx } from './logic'

export function BookingForm({ init, close }: { init: FormInit; close: () => void }) {
  const { data, t, f, now, run, potName, catName } = useApp()
  const old = init.tx ?? init.rule
  const [kind, setKind] = useState<Kind>(old?.kind ?? init.kind ?? (data.txs.length ? 'expense' : 'income'))
  const [amount, setAmount] = useState(old ? f.input(old.amount) : '')
  const [categoryId, setCategory] = useState(old?.categoryId ?? '')
  const [pot, setPot] = useState(old?.pot ?? 0)
  const [date, setDate] = useState(init.tx?.date ?? init.rule?.start ?? now)
  const [note, setNote] = useState(old?.note ?? '')
  const [freq, setFreq] = useState<Freq | ''>(init.rule?.freq ?? '')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const dlg = useRef<HTMLDialogElement>(null)
  useEffect(() => { dlg.current?.showModal() }, [])

  const cents = parseAmount(amount)
  const shares = init.tx?.shares ?? data.settings.pots.map(p => p.pct)
  const cats = data.categories.filter(c => c.kind === kind && (!c.archived || c.id === categoryId))
    .sort((a, b) => a.pot - b.pot || catName(a).localeCompare(catName(b)))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    if (!cents) return setErr(t.badAmount)
    if (!categoryId) return setErr(t.pickCategory)
    if (!isDate(date)) return setErr(t.badDate)
    setBusy(true)
    const base = { kind, amount: cents, categoryId, note: note.trim() }
    const ok = await run(async () => {
      if (freq) {
        const r: Rule = {
          bookedUntil: null, paused: false, ...init.rule, ...base,
          id: init.rule?.id ?? crypto.randomUUID(), freq, start: date, ...(kind === 'expense' ? { pot } : {}),
        }
        await DB.putRule(r) // run() laedt danach neu und bucht dabei faellige Termine
      } else {
        const x: Tx = {
          ...base, id: init.tx?.id ?? crypto.randomUUID(), date, ...(kind === 'income' ? { shares } : { pot }),
          ...(init.tx?.ruleId ? { ruleId: init.tx.ruleId } : {}),
        }
        await DB.putTx(x)
      }
    })
    if (ok) close()
    else setBusy(false)
  }
  async function remove() {
    if (!confirm(init.rule ? t.confirmRule : t.confirmDelete)) return
    if (await run(() => (init.rule ? DB.deleteRule(init.rule.id) : DB.deleteTx(init.tx!.id)))) close()
  }

  return (
    <dialog ref={dlg} onClose={close} aria-label={init.rule ? t.editRule : old ? t.editBooking : t.add}>
      <form onSubmit={submit} noValidate>
        <div className="dlghead">
          <h2>{init.rule ? t.editRule : old ? t.editBooking : t.add}</h2>
          <button type="button" className="icon" aria-label={t.close} onClick={close}>×</button>
        </div>
        {!old && (
          <div className="seg" role="group">
            {(['expense', 'income'] as Kind[]).map(k => (
              <button type="button" key={k} aria-pressed={kind === k} onClick={() => { setKind(k); setCategory(''); setErr('') }}>{k === 'income' ? t.incomeOne : t.expenseOne}</button>
            ))}
          </div>
        )}
        <label className="field">{t.amount}
          <input className="amount" autoFocus={!old} inputMode="decimal" autoComplete="off" placeholder={f.input(0)} value={amount}
            onChange={e => { setAmount(e.target.value); setErr('') }} aria-describedby="amt" />
          <small id="amt">{cents ? f.money(cents) : '\u00a0'}</small>
        </label>
        <fieldset>
          <legend>{kind === 'income' ? t.source : t.category}</legend>
          <div className="chips">
            {cats.map(c => (
              <button type="button" key={c.id} aria-pressed={categoryId === c.id} onClick={() => { setCategory(c.id); setPot(c.pot); setErr('') }}>
                {kind === 'expense' && <i className={`dot p${c.pot}`} />}{catName(c)}
              </button>
            ))}
          </div>
        </fieldset>
        {kind === 'expense' && categoryId && (
          <label className="field">{t.pot}
            <select value={pot} onChange={e => setPot(Number(e.target.value))}>{data.settings.pots.map((_, i) => <option key={i} value={i}>{potName(i)}</option>)}</select>
          </label>
        )}
        {kind === 'income' && !!cents && (
          <div className="splitbox">
            <b>{t.distribution}</b>
            {split(cents, shares).map((v, i) => <div className="row" key={i}><span><i className={`dot p${i}`} />{potName(i)}</span><span className="num">{f.money(v)}</span></div>)}
          </div>
        )}
        <div className="two">
          <label className="field">{freq ? t.start : t.date}<input type="date" min="1970-01-01" value={date} onChange={e => { setDate(e.target.value); setErr('') }} /></label>
          {!init.tx && (
            <label className="field">{t.repeat}
              <select value={freq} onChange={e => setFreq(e.target.value as Freq | '')}>
                {!init.rule && <option value="">{t.never}</option>}
                <option value="weekly">{t.weekly}</option><option value="monthly">{t.monthly}</option><option value="yearly">{t.yearly}</option>
              </select>
            </label>
          )}
        </div>
        {freq && <p className="hint">{init.rule ? t.ruleEditHint : t.repeatHint}</p>}
        <label className="field">{t.note}<input value={note} maxLength={200} onChange={e => setNote(e.target.value)} /></label>
        <p className="err" role="alert">{err}</p>
        <div className="actions">
          {old && <button type="button" className="danger" onClick={remove}>{t.delete}</button>}
          <button className="primary" disabled={busy}>{t.save}</button>
        </div>
      </form>
    </dialog>
  )
}
