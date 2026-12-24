import { createContext, useContext } from 'react'
import type { Category, Data, Kind, Rule, Tx } from './logic'
import type { Dict, Fmt } from './i18n'

export interface FormInit { tx?: Tx; rule?: Rule; kind?: Kind }
export interface Ctx {
  data: Data; t: Dict; f: Fmt; now: string
  /** Fuehrt einen Schreibvorgang aus und laedt neu; meldet Fehler und liefert dann false. */
  run: (fn: () => Promise<void>, done?: string) => Promise<boolean>
  toast: (msg: string) => void
  open: (init: FormInit) => void
  potName: (i: number) => string
  catName: (c: Category | undefined) => string
}
export const AppCtx = createContext<Ctx>(null!)
export const useApp = () => useContext(AppCtx)
