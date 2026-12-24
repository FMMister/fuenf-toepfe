// Reine Fachlogik ohne UI und Speicher. Betraege sind ganze Cent, Daten 'YYYY-MM-DD'.
export type Kind = 'income' | 'expense'
export type Freq = 'weekly' | 'monthly' | 'yearly'
export type Lang = 'de' | 'en' | 'es'

export interface Pot { name: string; pct: number; opening: number }
export interface Category {
  id: string; kind: Kind
  name: string        // leer = uebersetzter Standardname
  pot: number         // Index 0-4, nur fuer Ausgaben relevant
  saving: boolean     // z. B. Geldanlage: zaehlt in der Sparquote als gespart
  archived: boolean
}
export interface Tx {
  id: string; kind: Kind; amount: number; date: string; categoryId: string; note: string
  shares?: number[]   // Einnahme: Prozentsaetze zum Buchungszeitpunkt
  pot?: number        // Ausgabe: belasteter Topf
  ruleId?: string
}
export interface Rule {
  id: string; kind: Kind; amount: number; categoryId: string; note: string; pot?: number
  freq: Freq; start: string; bookedUntil: string | null; paused: boolean
}
export interface Settings {
  lang: Lang; currency: string; pots: Pot[]
  firstUse: string; lastBackup: string | null; snoozeUntil: string | null
}
export interface Data { settings: Settings; categories: Category[]; txs: Tx[]; rules: Rule[] }

export const POTS = 5
export const MAX_AMOUNT = 99_999_999_999
export const CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF', 'SEK', 'NOK', 'DKK', 'PLN', 'CZK', 'CAD', 'AUD', 'MXN', 'ARS', 'COP', 'PEN', 'BRL']
export const LANGS: Lang[] = ['de', 'en', 'es']

export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

/* ---------- Datum ---------- */
const pad = (n: number) => String(n).padStart(2, '0')
export const today = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const monthOf = (date: string) => date.slice(0, 7)
export const isDate = (s: unknown): s is string => {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s) || s < '1970-01-01') return false
  const d = new Date(s + 'T00:00:00Z')
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s
}
export const addDays = (date: string, n: number) => {
  const d = new Date(date + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000)
export const addMonths = (month: string, n: number) => {
  const i = Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1 + n
  return `${String(Math.floor(i / 12)).padStart(4, '0')}-${pad((i % 12) + 1)}`
}
/** n Monate nach dem Startdatum; der 31. wird auf den letzten Tag kuerzerer Monate gelegt. */
const stepMonths = (start: string, n: number) => {
  const m = addMonths(monthOf(start), n)
  const last = new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0)).getUTCDate()
  return `${m}-${pad(Math.min(Number(start.slice(8)), last))}`
}

/* ---------- Betraege ---------- */
/** Versteht 1234,56 / 1.234,56 / 1,234.56 / 12.5. Drei Ziffern nach dem Trenner sind Tausender. */
export function parseAmount(input: string): number | null {
  const s = input.replace(/[\s\u00a0\u202f'’]/g, '')
  const m = /^(\d+|\d{1,3}(?:\.\d{3})+|\d{1,3}(?:,\d{3})+)(?:([.,])(\d{1,2}))?$/.exec(s)
  if (!m) return null
  if (m[2] && m[1].includes(m[2])) return null
  const cents = Number(m[1].replace(/[.,]/g, '')) * 100 + Number((m[3] ?? '').padEnd(2, '0'))
  return cents <= MAX_AMOUNT ? cents : null
}

/** Verteilt centgenau (groesste Reste zuerst), die Summe ist immer exakt `amount`. */
export function split(amount: number, shares: number[]): number[] {
  const parts = shares.map(p => Math.floor((amount * p) / 100))
  const order = shares.map((p, i) => ({ i, rest: (amount * p) % 100 })).sort((a, b) => b.rest - a.rest || a.i - b.i)
  for (let left = amount - sum(parts), k = 0; left > 0; left--, k++) parts[order[k].i]++
  return parts
}

/* ---------- Auswertung ---------- */
export function summarize(txs: Tx[], categories: Category[], month: string) {
  const saving = new Set(categories.filter(c => c.saving).map(c => c.id))
  let income = 0, expense = 0, invested = 0
  for (const t of txs) {
    if (monthOf(t.date) !== month) continue
    if (t.kind === 'income') income += t.amount
    else {
      expense += t.amount
      if (saving.has(t.categoryId)) invested += t.amount
    }
  }
  return { income, expense, invested, net: income - expense, rate: income > 0 ? (income - expense + invested) / income : null }
}

export function potStats(pots: Pot[], txs: Tx[], month: string) {
  const stats = pots.map(p => ({ carry: p.opening, inflow: 0, spent: 0, balance: p.opening }))
  for (const t of txs) {
    const m = monthOf(t.date)
    if (m > month) continue
    if (t.kind === 'income') {
      split(t.amount, t.shares!).forEach((v, i) => {
        if (m === month) stats[i].inflow += v
        else stats[i].carry += v
      })
    } else if (m === month) stats[t.pot!].spent += t.amount
    else stats[t.pot!].carry -= t.amount
  }
  for (const s of stats) s.balance = s.carry + s.inflow - s.spent
  return stats
}

export function byCategory(txs: Tx[], kind: Kind, month: string) {
  const m = new Map<string, number>()
  for (const t of txs) if (t.kind === kind && monthOf(t.date) === month) m.set(t.categoryId, (m.get(t.categoryId) ?? 0) + t.amount)
  return [...m].map(([id, amount]) => ({ id, amount })).sort((a, b) => b.amount - a.amount)
}

/* ---------- Wiederkehrende Buchungen ---------- */
/** Alle Termine nach `bookedUntil` bis einschliesslich `until`. */
export function dueDates(rule: Rule, until: string): string[] {
  const out: string[] = []
  if (rule.paused) return out
  for (let n = 0; ; n++) {
    const d = rule.freq === 'weekly' ? addDays(rule.start, 7 * n) : stepMonths(rule.start, rule.freq === 'monthly' ? n : 12 * n)
    if (d > until) return out
    if (!rule.bookedUntil || d > rule.bookedUntil) out.push(d)
  }
}
/** Naechster Termin nach heute (fuer die Anzeige). */
export function nextDate(rule: Rule, now: string): string {
  for (let n = 0; ; n++) {
    const d = rule.freq === 'weekly' ? addDays(rule.start, 7 * n) : stepMonths(rule.start, rule.freq === 'monthly' ? n : 12 * n)
    if (d > now) return d
  }
}
export function book(rule: Rule, pots: Pot[], now: string): { txs: Tx[]; rule: Rule } {
  const txs = dueDates(rule, now).map((date): Tx => ({
    id: `${rule.id}:${date}`, kind: rule.kind, amount: rule.amount, date, categoryId: rule.categoryId, note: rule.note, ruleId: rule.id,
    ...(rule.kind === 'income' ? { shares: pots.map(p => p.pct) } : { pot: rule.pot }),
  }))
  const bookedUntil = !rule.paused && now >= rule.start && (!rule.bookedUntil || now > rule.bookedUntil) ? now : rule.bookedUntil
  return { txs, rule: bookedUntil === rule.bookedUntil ? rule : { ...rule, bookedUntil } }
}

/* ---------- Backup ---------- */
export const backupDue = (s: Settings, txCount: number, now: string) =>
  txCount > 0 && !(s.snoozeUntil && now < s.snoozeUntil) &&
  daysBetween(s.lastBackup ?? s.firstUse, now) >= (s.lastBackup ? 30 : 7)

export const toBackup = (d: Data) => JSON.stringify({ app: 'fuenf-toepfe', version: 1, ...d }, null, 2)

/** Prueft jedes Feld, damit eine kaputte Datei niemals bestehende Daten ersetzt. Wirft bei Fehlern. */
export function parseBackup(text: string): Data {
  const need = (ok: unknown): void => { if (!ok) throw new Error('invalid backup') }
  const raw = JSON.parse(text)
  need(raw && raw.app === 'fuenf-toepfe' && raw.version === 1)
  need(Array.isArray(raw.categories) && Array.isArray(raw.txs) && Array.isArray(raw.rules))
  const int = (v: unknown, min: number, max: number) => Number.isInteger(v) && (v as number) >= min && (v as number) <= max
  const text_ = (v: unknown) => typeof v === 'string' && v.length <= 1000
  const id = (v: unknown) => text_(v) && v !== ''
  const kind = (v: unknown) => v === 'income' || v === 'expense'
  const pcts = (v: unknown) => Array.isArray(v) && v.length === POTS && v.every(p => int(p, 0, 100)) && sum(v) === 100
  const unique = (xs: { id: string }[]) => new Set(xs.map(x => x.id)).size === xs.length

  const s = raw.settings
  need(s && LANGS.includes(s.lang) && CURRENCIES.includes(s.currency) && isDate(s.firstUse))
  need(s.lastBackup === null || isDate(s.lastBackup))
  need(Array.isArray(s.pots) && pcts(s.pots.map((p: Pot) => p?.pct)))
  const settings: Settings = {
    lang: s.lang, currency: s.currency, firstUse: s.firstUse, lastBackup: s.lastBackup, snoozeUntil: null,
    pots: s.pots.map((p: Pot) => { need(text_(p.name) && int(p.opening, 0, MAX_AMOUNT)); return { name: p.name, pct: p.pct, opening: p.opening } }),
  }
  const categories: Category[] = raw.categories.map((c: Category) => {
    need(c && id(c.id) && kind(c.kind) && text_(c.name) && int(c.pot, 0, POTS - 1) && typeof c.saving === 'boolean' && typeof c.archived === 'boolean')
    return { id: c.id, kind: c.kind, name: c.name, pot: c.pot, saving: c.saving, archived: c.archived }
  })
  const kinds = new Map(categories.map(c => [c.id, c.kind]))
  const common = (t: Tx | Rule) => need(t && id(t.id) && kind(t.kind) && int(t.amount, 1, MAX_AMOUNT) && text_(t.note) && kinds.get(t.categoryId) === t.kind)
  const txs: Tx[] = raw.txs.map((t: Tx) => {
    common(t)
    need(isDate(t.date) && (t.kind === 'income' ? pcts(t.shares) : int(t.pot, 0, POTS - 1)) && (t.ruleId === undefined || id(t.ruleId)))
    return {
      id: t.id, kind: t.kind, amount: t.amount, date: t.date, categoryId: t.categoryId, note: t.note,
      ...(t.kind === 'income' ? { shares: t.shares } : { pot: t.pot }), ...(t.ruleId ? { ruleId: t.ruleId } : {}),
    }
  })
  const rules: Rule[] = raw.rules.map((r: Rule) => {
    common(r)
    need(['weekly', 'monthly', 'yearly'].includes(r.freq) && isDate(r.start) && (r.bookedUntil === null || isDate(r.bookedUntil)) && typeof r.paused === 'boolean')
    need(r.kind === 'income' || int(r.pot, 0, POTS - 1))
    return {
      id: r.id, kind: r.kind, amount: r.amount, categoryId: r.categoryId, note: r.note, freq: r.freq, start: r.start,
      bookedUntil: r.bookedUntil, paused: r.paused, ...(r.kind === 'expense' ? { pot: r.pot } : {}),
    }
  })
  need(unique(categories) && unique(txs) && unique(rules))
  return { settings, categories, txs, rules }
}

/** Trenner und Dezimalzeichen passend zur Sprache, damit Excel/Sheets die Datei direkt lesen. */
export function toCsv(rows: (string | number)[][], lang: Lang): string {
  const sep = lang === 'en' ? ',' : ';'
  const cell = (v: string | number) => {
    if (typeof v === 'number') return lang === 'en' ? (v / 100).toFixed(2) : (v / 100).toFixed(2).replace('.', ',')
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v // verhindert, dass Notizen als Formel ausgefuehrt werden
    return /["\n\r;,]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
  }
  return '\ufeff' + rows.map(r => r.map(cell).join(sep)).join('\r\n') + '\r\n'
}

/* ---------- Startwerte ---------- */
const cat = (id: string, kind: Kind, pot = 0, saving = false): Category => ({ id, kind, name: '', pot, saving, archived: false })
export const defaultCategories = (): Category[] => [
  cat('salary', 'income'), cat('freelance', 'income'), cat('capital', 'income'), cat('giftin', 'income'), cat('otherin', 'income'),
  cat('housing', 'expense', 0), cat('groceries', 'expense', 0), cat('transport', 'expense', 0), cat('insurance', 'expense', 0),
  cat('health', 'expense', 0), cat('phone', 'expense', 0), cat('clothing', 'expense', 0), cat('other', 'expense', 0),
  cat('tech', 'expense', 1), cat('travel', 'expense', 1), cat('invest', 'expense', 2, true),
  cat('education', 'expense', 3), cat('dining', 'expense', 3), cat('leisure', 'expense', 3), cat('subs', 'expense', 3),
  cat('donation', 'expense', 4),
]
export const defaultSettings = (lang: Lang, now: string): Settings => ({
  lang, currency: 'EUR', firstUse: now, lastBackup: null, snoozeUntil: null,
  pots: [55, 10, 20, 10, 5].map(pct => ({ name: '', pct, opening: 0 })),
})
