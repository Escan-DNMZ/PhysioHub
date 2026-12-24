# Dikey Dilim (Salon + VKB) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A playable German browser game slice: walk through a pixel gym, take one patient to your room, and solve the VKB case end to end including zoom and rehab.

**Architecture:** Pure rule modules (`src/core`) with no DOM, case content as validated data (`src/cases`), and a rendering layer (`src/gfx`, `src/scenes`) that draws every pixel into a low-resolution buffer. Readable text is HTML above or beside the canvas.

**Tech Stack:** TypeScript, Vite, Vitest, Canvas 2D, Playwright (preinstalled) for browser checks, self-hosted fonts via @fontsource.

**Spec:** `docs/superpowers/specs/2026-12-24-physio-game-design.md`. This plan covers §9 step 1 only. Repetition, Prüfungsmodus, room items, other cases and publishing are later plans.

## Global Constraints

- UI and case text in German; Turkish only in the glossary popovers.
- Anamnese: 12 cards, 7 may be asked. Tests: 8 offered, 4 may be done, one retry on "unklar".
- Score: Anamnese 25, Red Flags 20, Testauswahl 20, Hypothese 20, Behandlung/Entscheidung 15. Grades 0–59, 60–79, 80–91, 92–100. Missed red flag caps at 79. Motor skill never changes the score.
- A ruptured ACL is never shown healing by itself. Return to sport is criteria-based, not time alone.
- Case shows "Entwurf" while `reviewed: false`, and lists at least 2 sources. Main screen: "Lernspiel, ersetzt keine medizinische Beratung."
- No server, tracking, paid assets, or content copied from the reels or school scripts.
- Works at 360 px width; touch and keyboard; "Bewegung reduzieren" setting.
- Never three text screens in a row.

## Review Focus

- Corrupt, foreign or older `localStorage` content, or storage blocked: game starts, never crashes (Task 2).
- Double tap on a card or button: one question or test is consumed, not two (Task 1).
- Tapping a blocked or unreachable tile: player walks to the nearest reachable tile, never hangs (Task 3).
- Leaving a case midway and re-entering: clean restart, no Taler awarded (Task 5).
- Pointer leaves the stage or is cancelled during a drag test: the test ends or resets, never sticks (Task 5).

---

### Task 1: Case rules and VKB content

**Files:** Create `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/core/types.ts`, `src/core/session.ts`, `src/core/validate.ts`, `src/cases/knie-vkb.ts`; Test `tests/session.test.ts`, `tests/cases.test.ts`

**Interfaces — Produces:**
- `types.ts`: `CaseDef`, `Question {id,label,answer,kind:'key'|'redflag'|'neutral',mood}`, `TestDef {id,name,value:'required'|'useful'|'irrelevant',game,finding,meaning}`, `Phase`, `Decision = 'behandeln'|'abklaeren'|'notfall'`
- `session.ts`: `createSession(c: CaseDef): Session`; methods `ask(id): boolean`, `setHypothesis(id): void`, `completeTest(id, clean: boolean): 'klar'|'unklar'|'blocked'`, `decide(d): boolean` (true if correct), `treat(phase: number, option: string, load: number): {optionOk, load:'low'|'ok'|'high'}`, `score(): Score {anamnese,redflags,tests,hypothese,behandlung,total,grade,missedRedflags}`
- `validateCase(c: unknown): string[]` (empty = valid)

- [ ] Write failing tests: 8th question refused; asking the same card twice consumes one; 5th test refused; unclean test gives `unklar` once and then `klar`; perfect run = 100 "sehr gut"; perfect run minus one red flag = 79 or less; changing a wrong hypothesis later costs nothing; wrong decision loses 6; each phase is worth 3 (2 option + 1 load) on first attempt only; irrelevant tests subtract 4, never below 0; every case validates; missing sources or wrong card counts are reported.
- [ ] Run `npx vitest run`; expect FAIL.
- [ ] Implement. Anamnese = 25 × key asked / key total. Red flags 10 each. Tests: required 8 each, useful 4 each, capped at 20.
- [ ] Run `npx vitest run`; expect PASS. Commit.

### Task 2: Save data

**Files:** Create `src/core/save.ts`; Test `tests/save.test.ts`

**Interfaces — Produces:** `loadSave(storage?): {save: Save, damaged: boolean}`, `writeSave(save, storage?): boolean`, `recordResult(save, caseId, total): Save`; `Save {version:1, taler, results: Record<string,{best,last,attempts}>, settings:{reducedMotion,sound}}`

- [ ] Failing tests: round trip; invalid JSON, wrong types and unknown version give defaults with `damaged: true`; throwing storage gives defaults and `writeSave` returns false; `recordResult` adds Taler (20 passed, 5 otherwise) and keeps the best.
- [ ] Implement, run, commit.

### Task 3: Gym world logic

**Files:** Create `src/world/map.ts`, `src/world/path.ts`; Test `tests/path.test.ts`

**Interfaces — Produces:** `MAP {w,h,solid(x,y),objects,athletes,spawn,patient,liege}`; `findPath(solid,w,h,from,to): Point[]`, falling back to the nearest reachable tile.

- [ ] Failing tests: route around a wall; no corner cutting; solid or enclosed target gives the nearest reachable tile; out-of-range target does not throw; on the real map the patient and the Liege are reachable from spawn, and from each other.
- [ ] Implement breadth-first search, run, commit.

### Task 4: Pixel renderer, gym scene

**Files:** Create `src/gfx/pix.ts`, `src/gfx/palette.ts`, `src/gfx/people.ts`, `src/gfx/gym.ts`, `src/scenes/gym.ts`, `src/main.ts`, `src/style.css`, `src/ui/dom.ts`, `src/audio.ts`

**Interfaces — Produces:** `Pix` buffer with `set, rect, line, capsule, ellipse, poly, blit, present(ctx)`; shaded shapes take a `Ramp` (dark→light colours) and use ordered dithering. `runGym(host, save, onCase): {stop()}`.

- [ ] Build the gym: Rack, Bench, Kreuzheben, Cardio, Theke, Physio-Raum; animated athletes; patient limps with "!"; keyboard, tap and E; dialogue; patient follows to the Liege; then `onCase`.
- [ ] Take screenshots at 1280×800 and 390×844; look at them; correct what looks wrong. Commit.

### Task 5: Case scene, test mini-games

**Files:** Create `src/scenes/case.ts`, `src/gfx/patient.ts`, `src/gfx/leg.ts`, `src/minigames/drag.ts`, `src/ui/glossary.ts`; Test `tests/drag.test.ts`

**Interfaces — Produces:** `runCase(host, caseDef, save, onDone): {stop()}`; `gradeHold(game, grips, dx, dy): boolean`, `gradeWatch(game, stoppedAt): boolean`.

- [ ] Failing tests for `gradeHold` (right grips and direction pass; wrong direction, wrong grip and tiny movement fail) and `gradeWatch` (within 10° of the reaction passes; no-reaction tests need the full range).
- [ ] Implement both mechanics, patient moods, "Einfach ausführen", pointer cancel, leave button with confirmation. Run, commit.

### Task 6: Zoom, rehab and result

**Files:** Create `src/gfx/knee.ts`, `src/scenes/zoom.ts`; Modify `src/scenes/case.ts`

**Interfaces — Produces:** `drawKnee(pix, {state:'ruptur'|'op'|'gefaesse'|'umbau'|'reif', load, irritation, t})`; `hitStructure(x,y): StructureId | null`.

- [ ] Lock-on bracket, zoom transition, sagittal knee section; player taps the injured structure; wrong taps name the structure.
- [ ] Referral returns the patient after `VKB-Plastik`; three phases with choice, load control that visibly strains the graft, and time skip; correction allowed.
- [ ] Auswertung with score, missed items, sources, glossary, "Entwurf"; healed patient trains in the gym afterwards.
- [ ] Screenshot every state in both sizes and correct. Commit.

### Task 7: End-to-end check

**Files:** Create `scripts/e2e.mjs`, `.github/workflows/check.yml`; Modify `README.md`

- [ ] `node scripts/e2e.mjs`: plays a correct run (100, 20 Taler) at desktop and phone size, a run with wrong decision and missed red flag (≤79), leaving midway, and corrupt storage. Fails on any console error or horizontal overflow.
- [ ] `npx tsc --noEmit && npx vitest run && npm run build && node scripts/e2e.mjs` all pass. Commit and push.
