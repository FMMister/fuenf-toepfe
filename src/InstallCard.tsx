import { useEffect, useState } from 'react'
import { useApp } from './ctx'
import { isIos } from './files'

interface InstallEvent extends Event { prompt: () => Promise<unknown> }
// Das Ereignis kann vor dem ersten Rendern eintreffen, deshalb auf Modulebene abfangen.
let pending: InstallEvent | null = null
let notify = () => {}
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pending = e as InstallEvent; notify() })
window.addEventListener('appinstalled', () => { pending = null; notify() })

export function InstallCard() {
  const { t } = useApp()
  const [, tick] = useState(0)
  useEffect(() => { notify = () => tick(n => n + 1); return () => { notify = () => {} } }, [])
  const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
  if (standalone || (!pending && !isIos())) return null
  return (
    <section className="card">
      <h2>{t.install}</h2><p>{pending ? t.installText : t.installIos}</p>
      {pending && <button className="primary" onClick={() => { const p = pending; pending = null; tick(n => n + 1); p?.prompt() }}>{t.install}</button>}
    </section>
  )
}
