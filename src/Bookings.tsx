import { useApp } from './ctx'
import { monthOf, type Tx } from './logic'

export function Bookings({ month }: { month: string }) {
  const { data, t, f, open, potName, catName } = useApp()
  const cats = new Map(data.categories.map(c => [c.id, c]))
  const days = new Map<string, Tx[]>()
  for (const x of data.txs.filter(x => monthOf(x.date) === month).sort((a, b) => b.date.localeCompare(a.date)))
    days.set(x.date, [...(days.get(x.date) ?? []), x])
  if (!days.size) return <section className="card"><p className="hint">{t.none}</p></section>
  return <>{[...days].map(([day, txs]) => (
    <section key={day}>
      <h2 className="day">{f.day(day)}</h2>
      <div className="card list">
        {txs.map(x => (
          <button key={x.id} className="row tx" onClick={() => open({ tx: x })}>
            <span className="grow">
              <span>{catName(cats.get(x.categoryId))}{x.ruleId && <span aria-label={t.repeat} title={t.repeat}> ↻</span>}</span>
              <small>{x.kind === 'expense' ? <><i className={`dot p${x.pot}`} />{potName(x.pot!)}</> : t.incomeOne}{x.note && ` · ${x.note}`}</small>
            </span>
            <span className={x.kind === 'income' ? 'num good' : 'num'}>{f.signed(x.kind === 'income' ? x.amount : -x.amount)}</span>
          </button>
        ))}
      </div>
    </section>
  ))}</>
}
