import * as DB from './db'
import { toBackup, type Data } from './logic'

export const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

/** Liefert false, wenn die Person das Teilen-Menue abbricht. */
export async function saveFile(name: string, type: string, content: string): Promise<boolean> {
  const file = new File([content], name, { type })
  // In der installierten iOS-App sind Downloads unzuverlaessig, dort fuehrt das Teilen-Menue zu "In Dateien sichern".
  if (isIos() && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }) } catch (e) {
      if ((e as Error).name === 'AbortError') return false
      throw e
    }
    return true
  }
  const url = URL.createObjectURL(file)
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
  return true
}
export async function saveBackup(data: Data, now: string) {
  if (await saveFile(`fuenf-toepfe-backup-${now}.json`, 'application/json', toBackup(data))) await DB.patchSettings({ lastBackup: now, snoozeUntil: null })
}
