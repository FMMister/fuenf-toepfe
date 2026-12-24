import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import * as L from './logic'
import * as DB from './db'
import { dicts, formatters } from './i18n'

const shares = [55, 10, 20, 10, 5]
const inc = (amount: number, date: string, o: Partial<L.Tx> = {}): L.Tx => ({ id: `i${amount}${date}`, kind: 'income', amount, date, categoryId: 'salary', note: '', shares, ...o })
const exp = (amount: number, date: string, o: Partial<L.Tx> = {}): L.Tx => ({ id: `e${amount}${date}`, kind: 'expense', amount, date, categoryId: 'groceries', note: '', pot: 0, ...o })
const rule = (o: Partial<L.Rule> = {}): L.Rule => ({ id: 'r', kind: 'expense', amount: 90000, categoryId: 'housing', note: '', pot: 0, freq: 'monthly', start: '2026-01-31', bookedUntil: null, paused: false, ...o })

describe('Betraege', () => {
  it.each([['1234,56', 123456], ['1.234,56', 123456], ['1,234.56', 123456], ['12,5', 1250], ['12.5', 1250], ['1.234', 123400], ['1,234', 123400], ['0,07', 7], ["1'234.50", 123450], ['1 234,5', 123450], ['1.234.567,89', 123456789]])('%s', (s, c) => expect(L.parseAmount(s)).toBe(c))
  it.each(['', 'abc', '-5', '1,2,3', '1.23.45', '12,345,6', '1.234.56', '9999999999999', ','])('lehnt %s ab', s => expect(L.parseAmount(s)).toBeNull())
  it('liest das eigene Eingabeformat in allen Sprachen zurueck', () => {
    for (const l of L.LANGS) for (const c of [1, 100, 123456, 99999999]) expect(L.parseAmount(formatters(l, 'EUR').input(c))).toBe(c)
  })
  it('verteilt centgenau', () => {
    expect(L.split(300000, shares)).toEqual([165000, 30000, 60000, 30000, 15000])
    for (let a = 1; a < 3000; a++) for (const s of [shares, [20, 20, 20, 20, 20], [33, 33, 33, 1, 0], [100, 0, 0, 0, 0]]) {
      const p = L.split(a, s)
      if (L.sum(p) !== a || p.some((v, i) => v < 0 || (s[i] === 0 && v !== 0))) throw new Error(`${a} ${s} ${p}`)
    }
  })
})

describe('Auswertung', () => {
  const pots = L.defaultSettings('de', '2026-01-01').pots
  it('uebertraegt Restbetraege und zeigt Ueberziehung', () => {
    const txs = [inc(100000, '2026-01-01'), exp(20000, '2026-01-10'), inc(100000, '2026-02-01'), exp(100000, '2026-02-10'), exp(5, '2026-03-01')]
    expect(L.potStats(pots, txs, '2026-02')[0]).toEqual({ carry: 35000, inflow: 55000, spent: 100000, balance: -10000 })
    expect(L.potStats(pots, txs, '2026-03')[0].carry).toBe(-10000)
  })
  it('Topfsumme entspricht Startguthaben + Einnahmen - Ausgaben', () => {
    const p = pots.map(x => ({ ...x, opening: 500 }))
    expect(L.sum(L.potStats(p, [inc(333, '2026-01-01'), exp(100, '2026-01-02')], '2026-01').map(s => s.balance))).toBe(2500 + 233)
  })
  it('zaehlt Geldanlage als gespart', () => {
    const s = L.summarize([inc(100000, '2026-01-01'), exp(50000, '2026-01-02'), exp(20000, '2026-01-03', { categoryId: 'invest', pot: 2 })], L.defaultCategories(), '2026-01')
    expect(s).toEqual({ income: 100000, expense: 70000, invested: 20000, net: 30000, rate: 0.5 })
    expect(L.summarize([], [], '2026-01').rate).toBeNull()
  })
})

describe('Wiederkehrend', () => {
  it('legt den 31. auf das Monatsende, ohne zu driften', () =>
    expect(L.dueDates(rule(), '2026-05-31')).toEqual(['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30', '2026-05-31']))
  it('woechentlich, jaehrlich mit Schalttag', () => {
    expect(L.dueDates(rule({ freq: 'weekly', start: '2026-03-25' }), '2026-04-10')).toEqual(['2026-03-25', '2026-04-01', '2026-04-08'])
    expect(L.dueDates(rule({ freq: 'yearly', start: '2024-02-29' }), '2028-12-31')).toEqual(['2024-02-29', '2025-02-28', '2026-02-28', '2027-02-28', '2028-02-29'])
  })
  it('bucht nur neue Termine; Pause und Zukunft buchen nichts', () => {
    const a = L.book(rule(), [], '2026-02-28')
    expect(a.txs).toHaveLength(2)
    expect(L.book(a.rule, [], '2026-02-28').txs).toHaveLength(0)
    expect(L.book(a.rule, [], '2026-03-31').txs.map(t => t.date)).toEqual(['2026-03-31'])
    expect(L.book(rule({ paused: true }), [], '2026-12-31').txs).toHaveLength(0)
    expect(L.book(rule({ start: '2027-01-01' }), [], '2026-12-31').rule.bookedUntil).toBeNull()
  })
  it('Monatsrechnung ueber Jahresgrenzen', () => {
    expect(L.addMonths('2026-12', 1)).toBe('2027-01')
    expect(L.addMonths('2026-01', -1)).toBe('2025-12')
  })
})

describe('Backup und CSV', () => {
  const data = (): L.Data => ({ settings: L.defaultSettings('es', '2026-01-01'), categories: L.defaultCategories(), txs: [inc(100, '2026-01-01'), exp(5, '2026-01-02', { note: 'ä"\n' })], rules: [rule()] })
  it('Roundtrip', () => expect(L.parseBackup(L.toBackup(data()))).toEqual(data()))
  it.each<[string, (d: any) => void]>([
    ['Betrag als Text', d => { d.txs[0].amount = '1' }], ['Datum', d => { d.txs[0].date = '2026-02-30' }], ['Kategorie fehlt', d => { d.txs[0].categoryId = 'x' }],
    ['Prozentsumme', d => { d.settings.pots[0].pct = 50 }], ['Topf', d => { d.txs[1].pot = 7 }], ['doppelte ID', d => { d.txs.push(d.txs[0]) }], ['Intervall', d => { d.rules[0].freq = 'daily' }],
  ])('lehnt ab: %s', (_, f) => { const d = data(); f(d); expect(() => L.parseBackup(L.toBackup(d))).toThrow() })
  it('lehnt fremde Dateien ab', () => { for (const s of ['', '{}', 'null', '[]']) expect(() => L.parseBackup(s)).toThrow() })
  it('CSV: Format und Formelschutz', () => {
    expect(L.toCsv([['a;b', '=1+1', -1234]], 'de')).toBe('\ufeff"a;b";\'=1+1;-12,34\r\n')
    expect(L.toCsv([['x', 1234]], 'en')).toBe('\ufeffx,12.34\r\n')
  })
  it('erinnert nach 7 bzw. 30 Tagen', () => {
    const s = L.defaultSettings('de', '2026-01-01')
    expect([L.backupDue(s, 1, '2026-01-07'), L.backupDue(s, 1, '2026-01-08'), L.backupDue(s, 0, '2026-03-01')]).toEqual([false, true, false])
    expect(L.backupDue({ ...s, lastBackup: '2026-01-08' }, 1, '2026-02-06')).toBe(false)
    expect(L.backupDue({ ...s, snoozeUntil: '2026-01-11' }, 1, '2026-01-10')).toBe(false)
  })
})

describe('Speicher', () => {
  it('bucht idempotent, geloeschte Buchungen kommen nicht zurueck, Import ersetzt alles', async () => {
    expect((await DB.load('de', '2026-01-01')).categories).toHaveLength(21)
    await DB.putRule(rule())
    expect((await DB.load('de', '2026-03-01')).txs).toHaveLength(2)
    await DB.deleteTx('r:2026-01-31')
    await Promise.all([DB.load('de', '2026-03-31'), DB.load('de', '2026-03-31')])
    const d = await DB.load('de', '2026-03-31')
    expect(d.txs.map(t => t.date)).toEqual(['2026-02-28', '2026-03-31'])
    await DB.replaceAll({ ...d, txs: [], rules: [] })
    expect((await DB.load('de', '2026-12-31')).txs).toHaveLength(0)
  })
})

it('alle Standardkategorien sind in allen Sprachen benannt', () => {
  for (const l of L.LANGS) {
    for (const c of L.defaultCategories()) expect(dicts[l].cats[c.id]).toBeTruthy()
    expect(dicts[l].potNames).toHaveLength(L.POTS)
  }
})
