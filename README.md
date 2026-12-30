# PhysioHub

Ein Lernspiel für die Physiotherapie-Ausbildung. Du arbeitest als Physio in einem Fitnessstudio, holst Leute in deinen Raum, befragst und testest sie, schaust per Zoom ins Gewebe und begleitest die Reha.

Stand: Studio und zwei komplette Fälle (Knie nach Box Jump, Schulter beim Bankdrücken). Beide sind Entwürfe und noch nicht fachlich geprüft. Lernspiel, ersetzt keine medizinische Beratung.

Spielen: https://escan-dnmz.github.io/PhysioHub/

## Starten

```bash
npm install
npm run dev      # Spiel lokal öffnen
npm test         # Regeln, Falldaten, Spielstand, Wegfindung
npm run build && npm run e2e   # spielt das Spiel im Browser durch (braucht Playwright)
node scripts/e2e.mjs shoulder    # nur Läufe mit diesem Wort im Namen
node scripts/single.mjs spiel.html   # alles in einer einzigen HTML-Datei
```

## Aufbau

- `src/cases/`: Fälle als reine Daten, geprüft durch `src/core/validate.ts`. `index.ts` verbindet jeden Fall mit Platz im Studio, Körperbild und Zoomszene
- `src/core/`: Spielregeln, Punkte, Spielstand
- `src/gfx/`: alle Zeichnungen, Pixel für Pixel im Code
- `src/core/review.ts`: findet die Fehler eines Durchlaufs und die passende Prüfungsfrage
- `src/scenes/`: Studio, Fall, Tests
- `src/core/save.ts`: Spielstand im Browser, auch angefangene Fälle; `src/ui/spielstand.ts` zeigt ihn und gibt ihn als Code für andere Geräte aus
- `src/audio.ts`, `src/sounds/`: Geräusche, alle CC0 (`docs/klaenge.md`)
- `src/ui/glossary.ts`: Fachwörter mit türkischer Erklärung
- `docs/superpowers/`: Design und Plan

Ist ein Fall fachlich geprüft, in der Falldatei `reviewed: true` setzen. Dann verschwindet der Hinweis „Entwurf“.

Jede Änderung auf `main` wird nach bestandenen Tests automatisch veröffentlicht (`.github/workflows/pages.yml`).
