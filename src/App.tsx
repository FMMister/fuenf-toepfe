import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AppCtx, type Ctx, type FormInit } from './ctx'
import * as DB from './db'
import { detectLang, dicts, formatters } from './i18n'
import { addMonths, monthOf, today, type Data } from './logic'
import { Overview } from './Overview'
import { Bookings } from './Bookings'
import { SettingsView } from './SettingsView'
import { BookingForm } from './BookingForm'

type Tab = 'overview' | 'bookings' | 'settings'
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('fuenf-toepfe') : null
const ICONS: Record<Tab, string> = {
  overview: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  bookings: 'M4 6h16M4 12h16M4 18h10',
  settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
}

export function App() {
  const [data, setData] = useState<Data | null>(null)
  const [failed, setFailed] = useState(false)
  const [now, setNow] = useState(today())
  const [month, setMonth] = useState(monthOf(today()))
  const [tab, setTab] = useState<Tab>('overview')
  const [form, setForm] = useState<FormInit | null>(null)
  const [msg, setMsg] = useState('')
  const timer = useRef(0)
  const lang = data?.settings.lang ?? detectLang()
  const t = dicts[lang]
  const currency = data?.settings.currency ?? 'EUR'
  const f = useMemo(() => formatters(lang, currency), [lang, currency])

  const reload = useCallback(async () => {
    const d = today()
    setData(await DB.load(detectLang(), d))
    setNow(d)
    setFailed(false)
  }, [])
  const toast = useCallback((m: string) => {
    setMsg(m)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMsg(''), 3500)
  }, [])

  useEffect(() => {
    const go = () => { reload().catch(() => setFailed(true)) }
    const visible = () => { if (document.visibilityState === 'visible') go() }
    go()
    navigator.storage?.persist?.().catch(() => {})
    document.addEventListener('visibilitychange', visible)
    channel?.addEventListener('message', go)
    return () => { document.removeEventListener('visibilitychange', visible); channel?.removeEventListener('message', go) }
  }, [reload])
  useEffect(() => { document.documentElement.lang = lang; document.title = t.app }, [lang, t])
  useEffect(() => { window.scrollTo(0, 0) }, [tab])

  if (failed) return <main className="center"><p>{t.loadError}</p><button className="primary" onClick={() => reload().catch(() => setFailed(true))}>{t.retry}</button></main>
  if (!data) return null

  const ctx: Ctx = {
    data, t, f, now, toast,
    open: setForm,
    run: async (fn, done) => {
      try {
        await fn()
        await reload()
        channel?.postMessage(1)
        if (done) toast(done)
        return true
      } catch (e) {
        console.error(e)
        toast(t.error)
        return false
      }
    },
    potName: i => data.settings.pots[i].name || t.potNames[i],
    catName: c => (c ? c.name || t.cats[c.id] || c.id : '?'),
  }
  return (
    <AppCtx.Provider value={ctx}>
      <header>
        <div className="wrap bar">
          <h1>{tab === 'settings' ? t.settings : tab === 'bookings' ? t.bookings : t.app}</h1>
          {tab !== 'settings' && (
            <div className="months">
              <button className="icon" aria-label={t.prevMonth} onClick={() => setMonth(addMonths(month, -1))}>‹</button>
              <button className="monthname" aria-live="polite" onClick={() => setMonth(monthOf(now))}>{f.month(month)}</button>
              <button className="icon" aria-label={t.nextMonth} onClick={() => setMonth(addMonths(month, 1))}>›</button>
            </div>
          )}
        </div>
      </header>
      <main className="wrap">
        {tab === 'overview' && <Overview month={month} />}
        {tab === 'bookings' && <Bookings month={month} />}
        {tab === 'settings' && <SettingsView />}
      </main>
      {tab !== 'settings' && <button className="fab" onClick={() => setForm({})}><span aria-hidden="true">+</span> {t.add}</button>}
      <nav aria-label={t.app}>
        {(['overview', 'bookings', 'settings'] as Tab[]).map(x => (
          <button key={x} aria-current={tab === x ? 'page' : undefined} onClick={() => setTab(x)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[x]} /></svg>{t[x]}
          </button>
        ))}
      </nav>
      {form && <BookingForm init={form} close={() => setForm(null)} />}
      <div className={msg ? 'toast on' : 'toast'} role="status">{msg}</div>
    </AppCtx.Provider>
  )
}
