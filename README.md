# Fünf Töpfe

PWA für Einnahmen, Ausgaben und das Fünf-Töpfe-System (Deutsch, Englisch, Spanisch).
Alle Daten liegen lokal im Browser (IndexedDB), es gibt keinen Server.

```bash
npm install
npm run dev      # Entwicklung
npm test         # Tests
npm run build    # statische Dateien in dist/
```

`dist/` läuft auf jedem statischen Hosting, auch in einem Unterordner. Für Installation und
Offline-Betrieb ist HTTPS nötig. Die Adresse später nicht wechseln: Browser speichern Daten pro
Domain, ein Umzug geht nur über Backup und Wiederherstellung.

- `src/logic.ts`: Fachlogik (Cent-genaue Aufteilung, Auswertung, Wiederholungen, Backup)
- `src/db.ts`: Speicherung
- `src/i18n.ts`: Texte und Formate

Sparquote = (Einnahmen − Ausgaben + Geldanlage) / Einnahmen.
Einnahmen merken sich ihre Prozentsätze; geänderte Anteile wirken nur auf künftige Buchungen.

## Veröffentlichung

Jeder Push auf `main` testet, baut und veröffentlicht die App über GitHub Pages.
Einmalig nötig: Settings → Pages → Source: „GitHub Actions“.
