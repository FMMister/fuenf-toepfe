import type { Lang } from './logic'

const de = {
  app: 'Fünf Töpfe', overview: 'Übersicht', bookings: 'Buchungen', settings: 'Einstellungen', add: 'Neue Buchung',
  prevMonth: 'Voriger Monat', nextMonth: 'Nächster Monat',
  income: 'Einnahmen', expense: 'Ausgaben', incomeOne: 'Einnahme', expenseOne: 'Ausgabe',
  cashflow: 'Cashflow', savingsRate: 'Sparquote', savingsHint: 'Anteil der Einnahmen, der nicht verbraucht wurde. Geldanlage zählt als gespart.',
  vsPrev: 'ggü. Vormonat', potsTitle: 'Deine Töpfe', potsHint: 'Stand am Monatsende, inklusive Übertrag',
  carry: 'Übertrag', inflow: 'Zufluss', spent: 'Ausgegeben', overdrawn: 'Überzogen',
  expenseBy: 'Ausgaben nach Kategorie', incomeBy: 'Einnahmen nach Quelle', compare: 'Einnahmen und Ausgaben, letzte 6 Monate',
  asTable: 'Als Tabelle anzeigen', month: 'Monat', none: 'Keine Buchungen in diesem Monat.',
  welcome: 'Willkommen', welcomeText: 'Buche zuerst eine Einnahme. Sie wird automatisch auf deine fünf Töpfe verteilt.',
  amount: 'Betrag', category: 'Kategorie', source: 'Quelle', date: 'Datum', note: 'Notiz (optional)', pot: 'Topf',
  repeat: 'Wiederholen', never: 'Nie', weekly: 'Wöchentlich', monthly: 'Monatlich', yearly: 'Jährlich', start: 'Erster Termin',
  repeatHint: 'Fällige Termine werden beim Öffnen der App gebucht, auch rückwirkend ab dem ersten Termin.',
  ruleEditHint: 'Änderungen gelten für künftige Buchungen.',
  save: 'Speichern', cancel: 'Abbrechen', delete: 'Löschen', edit: 'Bearbeiten', close: 'Schließen',
  editBooking: 'Buchung bearbeiten', editRule: 'Wiederkehrende Buchung', badAmount: 'Bitte einen gültigen Betrag größer 0 eingeben.', badDate: 'Bitte ein gültiges Datum eingeben.', pickCategory: 'Bitte eine Kategorie wählen.',
  distribution: 'Verteilung auf die Töpfe', confirmDelete: 'Diesen Eintrag löschen?', confirmRule: 'Wiederholung löschen? Bereits gebuchte Einträge bleiben erhalten.',
  recurring: 'Wiederkehrende Buchungen', recurringNone: 'Noch keine. Wähle beim Buchen „Wiederholen“.', next: 'Nächste', paused: 'Pausiert', pause: 'Pausieren', resume: 'Fortsetzen',
  potSettings: 'Töpfe', name: 'Name', share: 'Anteil %', badOpening: 'Bitte ein gültiges Startguthaben eingeben (0 oder mehr).', opening: 'Startguthaben', total: 'Summe', mustBe100: 'Die Anteile müssen zusammen 100 % ergeben.', potNote: 'Neue Anteile gelten nur für künftige Einnahmen.', saved: 'Gespeichert',
  categories: 'Kategorien', newCategory: 'Neue Kategorie', countsSaving: 'Zählt als gespart (z. B. Geldanlage)', archived: 'Ausgeblendet', hide: 'Ausblenden', show: 'Einblenden', needName: 'Bitte einen Namen eingeben.',
  general: 'Allgemein', language: 'Sprache', currency: 'Währung', currencyHint: 'Ändert nur die Anzeige, Beträge werden nicht umgerechnet.',
  data: 'Daten und Backup', dataHint: 'Alle Daten liegen nur auf diesem Gerät. Ohne Backup sind sie bei Verlust des Geräts oder beim Löschen der Browserdaten weg.',
  exportJson: 'Backup speichern', importJson: 'Backup einspielen', exportCsv: 'CSV exportieren', lastBackup: 'Letztes Backup', neverBackup: 'Noch kein Backup',
  confirmImport: 'Das Backup ersetzt alle aktuellen Daten. Buchungen im Backup: {n}. Fortfahren?', importOk: 'Backup eingespielt', importBad: 'Diese Datei ist kein gültiges Backup. Deine Daten sind unverändert.',
  backupDue: 'Zeit für ein Backup', backupDueText: 'Deine Daten liegen nur auf diesem Gerät.', later: 'Später',
  install: 'App installieren', installIos: 'Tippe in Safari auf „Teilen“ und dann auf „Zum Home-Bildschirm“. Installiere die App, bevor du Daten eingibst: Safari und die installierte App speichern getrennt.',
  installText: 'Lege die App auf deinen Startbildschirm. Sie funktioniert dann auch offline.',
  error: 'Das hat nicht geklappt. Bitte versuche es erneut.', loadError: 'Die Daten konnten nicht geladen werden. Im privaten Modus ist der Speicher eventuell gesperrt.', retry: 'Erneut versuchen',
  csvType: 'Art',
  potNames: ['Lebenshaltung', 'Große Anschaffungen', 'Sparen', 'Bildung und Spaß', 'Spenden'],
  cats: {
    salary: 'Gehalt', freelance: 'Selbstständigkeit', capital: 'Zinsen und Dividenden', giftin: 'Geschenke', otherin: 'Sonstige Einnahmen',
    housing: 'Wohnen', groceries: 'Lebensmittel', transport: 'Mobilität', insurance: 'Versicherungen', health: 'Gesundheit', phone: 'Internet und Telefon', clothing: 'Kleidung', other: 'Sonstiges',
    tech: 'Möbel und Technik', travel: 'Reisen', invest: 'Geldanlage', education: 'Bildung', dining: 'Essen gehen', leisure: 'Freizeit', subs: 'Abos', donation: 'Spenden',
  } as Record<string, string>,
}
export type Dict = typeof de

const en: Dict = {
  app: 'Five Pots', overview: 'Overview', bookings: 'Transactions', settings: 'Settings', add: 'New transaction',
  prevMonth: 'Previous month', nextMonth: 'Next month',
  income: 'Income', expense: 'Expenses', incomeOne: 'Income', expenseOne: 'Expense',
  cashflow: 'Cash flow', savingsRate: 'Savings rate', savingsHint: 'Share of income you did not consume. Investments count as saved.',
  vsPrev: 'vs. previous month', potsTitle: 'Your pots', potsHint: 'Balance at month end, including carry-over',
  carry: 'Carry-over', inflow: 'Added', spent: 'Spent', overdrawn: 'Overdrawn',
  expenseBy: 'Expenses by category', incomeBy: 'Income by source', compare: 'Income and expenses, last 6 months',
  asTable: 'Show as table', month: 'Month', none: 'No transactions this month.',
  welcome: 'Welcome', welcomeText: 'Start by adding an income. It is split across your five pots automatically.',
  amount: 'Amount', category: 'Category', source: 'Source', date: 'Date', note: 'Note (optional)', pot: 'Pot',
  repeat: 'Repeat', never: 'Never', weekly: 'Weekly', monthly: 'Monthly', yearly: 'Yearly', start: 'First date',
  repeatHint: 'Due dates are booked when you open the app, including past dates from the first date on.',
  ruleEditHint: 'Changes apply to future transactions.',
  save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', close: 'Close',
  editBooking: 'Edit transaction', editRule: 'Recurring transaction', badAmount: 'Enter a valid amount greater than 0.', badDate: 'Enter a valid date.', pickCategory: 'Choose a category.',
  distribution: 'Split across pots', confirmDelete: 'Delete this entry?', confirmRule: 'Delete this recurring transaction? Entries already booked are kept.',
  recurring: 'Recurring transactions', recurringNone: 'None yet. Choose “Repeat” when adding a transaction.', next: 'Next', paused: 'Paused', pause: 'Pause', resume: 'Resume',
  potSettings: 'Pots', name: 'Name', share: 'Share %', badOpening: 'Enter a valid opening balance (0 or more).', opening: 'Opening balance', total: 'Total', mustBe100: 'The shares must add up to 100%.', potNote: 'New shares only apply to future income.', saved: 'Saved',
  categories: 'Categories', newCategory: 'New category', countsSaving: 'Counts as saved (e.g. investments)', archived: 'Hidden', hide: 'Hide', show: 'Unhide', needName: 'Enter a name.',
  general: 'General', language: 'Language', currency: 'Currency', currencyHint: 'Changes the display only, amounts are not converted.',
  data: 'Data and backup', dataHint: 'All data is stored on this device only. Without a backup it is gone if you lose the device or clear your browser data.',
  exportJson: 'Save backup', importJson: 'Restore backup', exportCsv: 'Export CSV', lastBackup: 'Last backup', neverBackup: 'No backup yet',
  confirmImport: 'The backup replaces all current data. Transactions in backup: {n}. Continue?', importOk: 'Backup restored', importBad: 'This file is not a valid backup. Your data is unchanged.',
  backupDue: 'Time for a backup', backupDueText: 'Your data is stored on this device only.', later: 'Later',
  install: 'Install app', installIos: 'In Safari, tap “Share”, then “Add to Home Screen”. Install the app before you enter data: Safari and the installed app store data separately.',
  installText: 'Add the app to your home screen. It then works offline too.',
  error: 'That did not work. Please try again.', loadError: 'Your data could not be loaded. Storage may be blocked in private mode.', retry: 'Try again',
  csvType: 'Type',
  potNames: ['Living costs', 'Big purchases', 'Savings', 'Education and fun', 'Donations'],
  cats: {
    salary: 'Salary', freelance: 'Self-employment', capital: 'Interest and dividends', giftin: 'Gifts', otherin: 'Other income',
    housing: 'Housing', groceries: 'Groceries', transport: 'Transport', insurance: 'Insurance', health: 'Health', phone: 'Internet and phone', clothing: 'Clothing', other: 'Other',
    tech: 'Furniture and tech', travel: 'Travel', invest: 'Investments', education: 'Education', dining: 'Eating out', leisure: 'Leisure', subs: 'Subscriptions', donation: 'Donations',
  },
}

const es: Dict = {
  app: 'Cinco Botes', overview: 'Resumen', bookings: 'Movimientos', settings: 'Ajustes', add: 'Nuevo movimiento',
  prevMonth: 'Mes anterior', nextMonth: 'Mes siguiente',
  income: 'Ingresos', expense: 'Gastos', incomeOne: 'Ingreso', expenseOne: 'Gasto',
  cashflow: 'Flujo de caja', savingsRate: 'Tasa de ahorro', savingsHint: 'Parte de los ingresos que no has consumido. Las inversiones cuentan como ahorro.',
  vsPrev: 'frente al mes anterior', potsTitle: 'Tus botes', potsHint: 'Saldo a fin de mes, con el saldo anterior incluido',
  carry: 'Saldo anterior', inflow: 'Entradas', spent: 'Gastado', overdrawn: 'En negativo',
  expenseBy: 'Gastos por categoría', incomeBy: 'Ingresos por fuente', compare: 'Ingresos y gastos, últimos 6 meses',
  asTable: 'Mostrar como tabla', month: 'Mes', none: 'No hay movimientos este mes.',
  welcome: 'Te damos la bienvenida', welcomeText: 'Empieza por añadir un ingreso. Se reparte automáticamente entre tus cinco botes.',
  amount: 'Importe', category: 'Categoría', source: 'Fuente', date: 'Fecha', note: 'Nota (opcional)', pot: 'Bote',
  repeat: 'Repetir', never: 'Nunca', weekly: 'Cada semana', monthly: 'Cada mes', yearly: 'Cada año', start: 'Primera fecha',
  repeatHint: 'Los movimientos pendientes se registran al abrir la app, también los pasados desde la primera fecha.',
  ruleEditHint: 'Los cambios se aplican a los movimientos futuros.',
  save: 'Guardar', cancel: 'Cancelar', delete: 'Eliminar', edit: 'Editar', close: 'Cerrar',
  editBooking: 'Editar movimiento', editRule: 'Movimiento recurrente', badAmount: 'Introduce un importe válido mayor que 0.', badDate: 'Introduce una fecha válida.', pickCategory: 'Elige una categoría.',
  distribution: 'Reparto entre los botes', confirmDelete: '¿Eliminar este movimiento?', confirmRule: '¿Eliminar la repetición? Los movimientos ya registrados se conservan.',
  recurring: 'Movimientos recurrentes', recurringNone: 'Todavía no hay ninguno. Elige «Repetir» al añadir un movimiento.', next: 'Próximo', paused: 'En pausa', pause: 'Pausar', resume: 'Reanudar',
  potSettings: 'Botes', name: 'Nombre', share: 'Parte %', badOpening: 'Introduce un saldo inicial válido (0 o más).', opening: 'Saldo inicial', total: 'Total', mustBe100: 'Las partes deben sumar 100 %.', potNote: 'El nuevo reparto solo se aplica a ingresos futuros.', saved: 'Guardado',
  categories: 'Categorías', newCategory: 'Nueva categoría', countsSaving: 'Cuenta como ahorro (p. ej., inversiones)', archived: 'Oculta', hide: 'Ocultar', show: 'Mostrar', needName: 'Introduce un nombre.',
  general: 'General', language: 'Idioma', currency: 'Moneda', currencyHint: 'Solo cambia la visualización, los importes no se convierten.',
  data: 'Datos y copia de seguridad', dataHint: 'Todos los datos están solo en este dispositivo. Sin una copia se pierden si pierdes el dispositivo o borras los datos del navegador.',
  exportJson: 'Guardar copia', importJson: 'Restaurar copia', exportCsv: 'Exportar CSV', lastBackup: 'Última copia', neverBackup: 'Todavía no hay copia',
  confirmImport: 'La copia sustituye todos los datos actuales. Movimientos en la copia: {n}. ¿Continuar?', importOk: 'Copia restaurada', importBad: 'Este archivo no es una copia válida. Tus datos no han cambiado.',
  backupDue: 'Es hora de hacer una copia', backupDueText: 'Tus datos están solo en este dispositivo.', later: 'Más tarde',
  install: 'Instalar la app', installIos: 'En Safari, toca «Compartir» y luego «Añadir a pantalla de inicio». Instala la app antes de introducir datos: Safari y la app instalada los guardan por separado.',
  installText: 'Añade la app a tu pantalla de inicio. Así también funciona sin conexión.',
  error: 'No ha funcionado. Inténtalo de nuevo.', loadError: 'No se han podido cargar los datos. Puede que el almacenamiento esté bloqueado en modo privado.', retry: 'Reintentar',
  csvType: 'Tipo',
  potNames: ['Gastos básicos', 'Grandes compras', 'Ahorro', 'Educación y ocio', 'Donaciones'],
  cats: {
    salary: 'Sueldo', freelance: 'Trabajo autónomo', capital: 'Intereses y dividendos', giftin: 'Regalos', otherin: 'Otros ingresos',
    housing: 'Vivienda', groceries: 'Supermercado', transport: 'Transporte', insurance: 'Seguros', health: 'Salud', phone: 'Internet y teléfono', clothing: 'Ropa', other: 'Otros',
    tech: 'Muebles y tecnología', travel: 'Viajes', invest: 'Inversiones', education: 'Educación', dining: 'Restaurantes', leisure: 'Ocio', subs: 'Suscripciones', donation: 'Donaciones',
  },
}

export const dicts: Record<Lang, Dict> = { de, en, es }

export function detectLang(prefs: readonly string[] = navigator.languages): Lang {
  for (const p of prefs) {
    const l = p.slice(0, 2).toLowerCase()
    if (l === 'de' || l === 'en' || l === 'es') return l
  }
  return 'en'
}

export function formatters(lang: Lang, currency: string) {
  // Regionale Variante des Geraets nutzen (z. B. de-CH, es-MX), falls sie zur gewaehlten Sprache passt.
  const prefs = typeof navigator === 'undefined' ? [] : navigator.languages
  const loc = prefs.find(p => p.toLowerCase().startsWith(lang + '-')) ?? { de: 'de-DE', en: 'en-GB', es: 'es-ES' }[lang]
  const money = new Intl.NumberFormat(loc, { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const signed = new Intl.NumberFormat(loc, { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'exceptZero' })
  const axis = new Intl.NumberFormat(loc, { maximumFractionDigits: 1 })
  const axisBig = new Intl.NumberFormat(loc, { notation: 'compact', maximumFractionDigits: 1 })
  const pct = new Intl.NumberFormat(loc, { style: 'percent', maximumFractionDigits: 0 })
  const plain = new Intl.NumberFormat(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false })
  const utc = (o: Intl.DateTimeFormatOptions) => {
    const f = new Intl.DateTimeFormat(loc, { ...o, timeZone: 'UTC' })
    return (s: string) => f.format(new Date((s.length === 7 ? s + '-01' : s) + 'T00:00:00Z'))
  }
  return {
    money: (c: number) => money.format(c / 100), signed: (c: number) => signed.format(c / 100),
    axis: (c: number, max: number) => (max >= 1_000_000 ? axisBig : axis).format(c / 100),
    pct: (r: number) => pct.format(r), input: (c: number) => plain.format(c / 100),
    month: utc({ month: 'long', year: 'numeric' }), monthShort: utc({ month: 'short' }),
    day: utc({ weekday: 'short', day: 'numeric', month: 'long' }), date: utc({ day: '2-digit', month: '2-digit', year: 'numeric' }),
  }
}
export type Fmt = ReturnType<typeof formatters>
