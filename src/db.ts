import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { book, defaultCategories, defaultSettings, type Category, type Data, type Lang, type Rule, type Settings, type Tx } from './logic'

interface Schema extends DBSchema {
  txs: { key: string; value: Tx }
  categories: { key: string; value: Category }
  rules: { key: string; value: Rule }
  kv: { key: string; value: Settings }
}
const STORES = ['txs', 'categories', 'rules', 'kv'] as const
let conn: Promise<IDBPDatabase<Schema>> | undefined
const db = () => (conn ??= openDB<Schema>('fuenf-toepfe', 1, {
  upgrade(d) {
    d.createObjectStore('txs', { keyPath: 'id' })
    d.createObjectStore('categories', { keyPath: 'id' })
    d.createObjectStore('rules', { keyPath: 'id' })
    d.createObjectStore('kv')
  },
}))

/** Legt beim ersten Start die Vorgaben an, bucht faellige Daueraufträge und liest alles. Eine Transaktion, also tab-sicher. */
export async function load(lang: Lang, now: string): Promise<Data> {
  const t = (await db()).transaction(STORES, 'readwrite')
  let settings = await t.objectStore('kv').get('settings')
  if (!settings) {
    settings = defaultSettings(lang, now)
    await t.objectStore('kv').put(settings, 'settings')
    for (const c of defaultCategories()) await t.objectStore('categories').put(c)
  }
  for (const r of await t.objectStore('rules').getAll()) {
    const res = book(r, settings.pots, now)
    for (const x of res.txs) await t.objectStore('txs').put(x)
    if (res.rule !== r) await t.objectStore('rules').put(res.rule)
  }
  const data: Data = {
    settings,
    categories: await t.objectStore('categories').getAll(),
    txs: await t.objectStore('txs').getAll(),
    rules: await t.objectStore('rules').getAll(),
  }
  await t.done
  return data
}

export const putTx = async (x: Tx) => { await (await db()).put('txs', x) }
export const deleteTx = async (id: string) => { await (await db()).delete('txs', id) }
export const putRule = async (x: Rule) => { await (await db()).put('rules', x) }
export const deleteRule = async (id: string) => { await (await db()).delete('rules', id) }
export const putCategory = async (x: Category) => { await (await db()).put('categories', x) }
export const deleteCategory = async (id: string) => { await (await db()).delete('categories', id) }
/** Liest den aktuellen Stand und aendert nur die uebergebenen Felder. */
export async function patchSettings(patch: Partial<Settings>) {
  const t = (await db()).transaction('kv', 'readwrite')
  await t.store.put({ ...(await t.store.get('settings'))!, ...patch }, 'settings')
  await t.done
}
/** Ersetzt alles oder nichts. */
export async function replaceAll(d: Data) {
  const t = (await db()).transaction(STORES, 'readwrite')
  for (const s of STORES) await t.objectStore(s).clear()
  await t.objectStore('kv').put(d.settings, 'settings')
  for (const x of d.categories) await t.objectStore('categories').put(x)
  for (const x of d.txs) await t.objectStore('txs').put(x)
  for (const x of d.rules) await t.objectStore('rules').put(x)
  await t.done
}
