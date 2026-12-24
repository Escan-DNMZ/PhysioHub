# PhysioHub

Ein Lernspiel für die Physiotherapie-Ausbildung. Du arbeitest als Physio in einem Fitnessstudio, holst Leute in deinen Raum, befragst und testest sie, schaust per Zoom ins Gewebe und begleitest die Reha.

Stand: Studio und ein kompletter Fall (Knie nach Box Jump). Der Fall ist ein Entwurf und noch nicht fachlich geprüft. Lernspiel, ersetzt keine medizinische Beratung.

## Starten

```bash
npm install
npm run dev      # Spiel lokal öffnen
npm test         # Regeln, Falldaten, Spielstand, Wegfindung
npm run build && npm run e2e   # spielt das Spiel im Browser durch (braucht Playwright)
node scripts/single.mjs spiel.html   # alles in einer einzigen HTML-Datei
```

## Aufbau

- `src/cases/`: Fälle als reine Daten, geprüft durch `src/core/validate.ts`
- `src/core/`: Spielregeln, Punkte, Spielstand
- `src/gfx/`: alle Zeichnungen, Pixel für Pixel im Code
- `src/core/review.ts`: findet die Fehler eines Durchlaufs und die passende Prüfungsfrage
- `src/scenes/`: Studio, Fall, Tests
- `src/ui/glossary.ts`: Fachwörter mit türkischer Erklärung
- `docs/superpowers/`: Design und Plan

Ist ein Fall fachlich geprüft, in der Falldatei `reviewed: true` setzen. Dann verschwindet der Hinweis „Entwurf“.
