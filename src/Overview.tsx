import { useEffect, useRef, useState } from 'react'
import { useApp } from './ctx'
import { addMonths, backupDue, byCategory, potStats, summarize, type Kind } from './logic'
import * as DB from './db'
import { addDays } from './logic'
import { InstallCard } from './InstallCard'
import { saveBackup } from './files'

export function Overview({ month }: { month: string }) {
  const { data, t, f, now, run, open, potName } = useApp()
  const cur = summarize(data.txs, data.categories, month)
  const prev = summarize(data.txs, data.categories, addMonths(month, -1))
  const hasPrev = prev.income + prev.expense > 0
  const pots = potStats(data.settings.pots, data.txs, month)
  const months = Array.from({ length: 6 }, (_, i) => addMonths(month, i - 5)).map(m => ({ m, ...summarize(data.txs, data.categories, m) }))

  return <>
    {!data.txs.length && (
      <section className="card">
        <h2>{t.welcome}</h2><p>{t.welcomeText}</p>
        <button className="primary" onClick={() => open({ kind: 'income' })}>{t.incomeOne} +</button>
      </section>
    )}
    <InstallCard />
    {backupDue(data.settings, data.txs.length, now) && (
      <section className="card notice">
        <div><b>{t.backupDue}</b><p>{t.backupDueText}</p></div>
        <div className="actions">
          <button onClick={() => run(() => DB.patchSettings({ snoozeUntil: addDays(now, 3) }))}>{t.later}</button>
          <button className="primary" onClick={() => run(() => saveBackup(data, now))}>{t.exportJson}</button>
        </div>
      </section>
    )}
    <section className="card">
      <div className="hero"><span>{t.cashflow}</span><strong>{f.signed(cur.net)}</strong></div>
      <div className="tiles">
        <Tile label={t.income} value={f.money(cur.income)} delta={hasPrev ? cur.income - prev.income : null} />
        <Tile label={t.expense} value={f.money(cur.expense)} delta={hasPrev ? cur.expense - prev.expense : null} />
        <div><span>{t.savingsRate}</span><b>{cur.rate === null ? '–' : f.pct(cur.rate)}</b></div>
      </div>
      <p className="hint">{t.savingsRate}: {t.savingsHint}</p>
    </section>

    <section className="card">
      <h2>{t.potsTitle}</h2><p className="hint">{t.potsHint}</p>
      {pots.map((p, i) => {
        const avail = p.carry + p.inflow
        const used = avail > 0 ? Math.min(1, p.spent / avail) : p.spent > 0 ? 1 : 0
        return (
          <div className="pot" key={i}>
            <div className="row"><span><i className={`dot p${i}`} />{potName(i)}</span><b className="num">{f.money(p.balance)}</b></div>
            <div className={p.balance < 0 ? 'meter over' : 'meter'}><i style={{ width: `${used * 100}%` }} /></div>
            <small>
              {p.balance < 0 && <b className="bad">▲ {t.overdrawn} · </b>}
              {p.carry !== 0 && `${t.carry} ${f.money(p.carry)} · `}{t.inflow} {f.money(p.inflow)} · {t.spent} {f.money(p.spent)}
            </small>
          </div>
        )
      })}
    </section>
    <Bars kind="expense" title={t.expenseBy} month={month} />
    <Bars kind="income" title={t.incomeBy} month={month} />
    <Compare months={months} />
  </>
}

function Tile({ label, value, delta }: { label: string; value: string; delta: number | null }) {
  const { t, f } = useApp()
  return <div><span>{label}</span><b>{value}</b>{delta !== null && <small>{f.signed(delta)} {t.vsPrev}</small>}</div>
}

function Bars({ kind, title, month }: { kind: Kind; title: string; month: string }) {
  const { data, t, f, catName } = useApp()
  const rows = byCategory(data.txs, kind, month)
  const total = rows.reduce((a, r) => a + r.amount, 0)
  return (
    <section className="card">
      <h2>{title}</h2>
      {!rows.length && <p className="hint">{t.none}</p>}
      <ul className="bars">{rows.map(r => (
        <li key={r.id} title={f.pct(r.amount / total)}>
          <div className="row"><span>{catName(data.categories.find(c => c.id === r.id))}</span><span className="num">{f.money(r.amount)}</span></div>
          <div className="hbar"><i className={kind} style={{ width: `${(r.amount / rows[0].amount) * 100}%` }} /></div>
        </li>
      ))}</ul>
    </section>
  )
}

/** Runde Achsenschritte: 1, 2 oder 5 mal Zehnerpotenz, hoechstens vier Linien. */
function step(max: number) {
  const raw = Math.max(max, 100) / 4, p = 10 ** Math.floor(Math.log10(raw))
  return [1, 2, 5, 10].map(k => k * p).find(s => s >= raw)!
}

function Compare({ months }: { months: { m: string; income: number; expense: number }[] }) {
  const { t, f } = useApp()
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(0)
  const [on, setOn] = useState<number | null>(null)
  useEffect(() => {
    const ro = new ResizeObserver(e => setW(e[0].contentRect.width))
    ro.observe(box.current!)
    return () => ro.disconnect()
  }, [])
  const max = Math.max(...months.flatMap(x => [x.income, x.expense]))
  const s = step(max), top = s * Math.max(1, Math.ceil(max / s))
  const H = 170, L = 52, T = 10, band = Math.max(0, (w - L) / months.length), bw = Math.min(24, Math.max(4, band / 2 - 8))
  const y = (v: number) => T + (H - T) * (1 - v / top)
  const bar = (x: number, v: number) => {
    const h = H - y(v), r = Math.min(4, h)
    return `M${x} ${H}V${H - h + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${H}Z`
  }
  return (
    <section className="card">
      <h2>{t.compare}</h2>
      <div className="legend"><span><i className="dot income" />{t.income}</span><span><i className="dot expense" />{t.expense}</span></div>
      <div className="chart" ref={box} onPointerLeave={() => setOn(null)}>
        {w > 0 && (
          <svg width={w} height={H + 24} role="group" aria-label={t.compare}>
            {Array.from({ length: Math.round(top / s) + 1 }, (_, i) => i * s).map(v => (
              <g key={v}><line className={v ? 'grid' : 'base'} x1={L} x2={w} y1={y(v)} y2={y(v)} /><text x={L - 8} y={y(v) + 4} textAnchor="end">{f.axis(v, top)}</text></g>
            ))}
            {months.map((x, i) => {
              const cx = L + band * (i + 0.5)
              return (
                <g key={x.m} className={on !== null && on !== i ? 'dim' : ''} tabIndex={0} role="img"
                  aria-label={`${f.month(x.m)}: ${t.income} ${f.money(x.income)}, ${t.expense} ${f.money(x.expense)}`}
                  onPointerEnter={() => setOn(i)} onPointerDown={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(null)}>
                  <rect x={L + band * i} y={0} width={band} height={H + 24} fill="transparent" />
                  {x.income > 0 && <path className="income" d={bar(cx - bw - 1, x.income)} />}
                  {x.expense > 0 && <path className="expense" d={bar(cx + 1, x.expense)} />}
                  <text x={cx} y={H + 18} textAnchor="middle">{f.monthShort(x.m)}</text>
                </g>
              )
            })}
          </svg>
        )}
        {on !== null && (
          <div className="tip" style={{ left: Math.max(0, Math.min(w - 190, L + band * (on + 0.5) - 95)) }}>
            <b>{f.month(months[on].m)}</b>
            <div className="row"><span><i className="dot income" />{t.income}</span><span className="num">{f.money(months[on].income)}</span></div>
            <div className="row"><span><i className="dot expense" />{t.expense}</span><span className="num">{f.money(months[on].expense)}</span></div>
          </div>
        )}
      </div>
      <details><summary>{t.asTable}</summary>
        <table><thead><tr><th>{t.month}</th><th>{t.income}</th><th>{t.expense}</th></tr></thead>
          <tbody>{months.map(x => <tr key={x.m}><td>{f.month(x.m)}</td><td>{f.money(x.income)}</td><td>{f.money(x.expense)}</td></tr>)}</tbody></table>
      </details>
    </section>
  )
}
