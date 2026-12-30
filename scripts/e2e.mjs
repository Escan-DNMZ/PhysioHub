// Spielt das gebaute Spiel im Browser durch. Aufruf: npm run build && npm run e2e
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { preview } from 'vite';

const load = () => {
  try {
    return createRequire(import.meta.url)('playwright');
  } catch {
    return createRequire('/')('playwright');
  }
};
const { chromium } = load();
// Optional: nur Läufe, deren Name das Wort enthält, etwa "npm run e2e -- shoulder".
const only = process.argv[2] ?? '';
const PORT = 5197 + ([...only].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 900, 0));
const server = await preview({ preview: { port: PORT, strictPort: true }, logLevel: 'error' });
const url = `http://localhost:${PORT}/`;
const browser = await chromium.launch();
mkdirSync('shots', { recursive: true });

const SIZES = {
  land: { viewport: { width: 740, height: 360 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  small: { viewport: { width: 768, height: 600 } },
  desk: { viewport: { width: 1280, height: 800 } },
  phone: { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};

async function start(size, init) {
  const ctx = await browser.newContext(SIZES[size]);
  if (init) await ctx.addInitScript(init);
  const p = await ctx.newPage();
  p.setDefaultTimeout(5000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.goto(url);
  if (!init) await p.getByRole('button', { name: 'Los geht es' }).click();
  const shot = async (name) => {
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${size}/${name}: horizontal overflow`);
    await p.screenshot({ path: `shots/${size}-${name}.png` });
  };
  const btn = (name, exact = true) => p.getByRole('button', { name, exact });
  let prev = { x: -99, y: -99, at: 0 };
  const click = async (name, exact) => {
    const b = btn(name, exact).first();
    await b.scrollIntoViewIfNeeded();
    const q = await b.boundingBox();
    // Gleiche Stelle kurz hintereinander gilt im Spiel als Doppeltipp.
    if (q && Math.hypot(q.x + q.width / 2 - prev.x, q.y + q.height / 2 - prev.y) < 60) await p.waitForTimeout(Math.max(0, 420 - (Date.now() - prev.at)));
    await b.click();
    prev = q ? { x: q.x + q.width / 2, y: q.y + q.height / 2, at: Date.now() } : prev;
  };
  return { ctx, p, errors, shot, btn, click };
}
const state = async (p) => {
  const [x, y, patient, cx, cy, scale] = (await p.locator('canvas.world[data-state]').getAttribute('data-state')).split(',');
  return { x: +x, y: +y, patient, cx: +cx, cy: +cy, scale: +scale };
};
/** Wartet, bis das nächste Bild den Zustand zeigt. */
const patients = (p, want) => p.locator(`canvas.world[data-state*=",${want},"]`).waitFor();
/** Tippt auf eine Stelle der Welt, notfalls in Etappen, wenn sie nicht im Bild ist. */
async function tapWorld(p, wx, wy) {
  const s = await state(p);
  const dpr = await p.evaluate(() => devicePixelRatio);
  const v = p.viewportSize();
  const k = s.scale / dpr;
  const x = Math.max(12, Math.min(v.width - 12, (wx - s.cx) * k));
  const y = Math.max(v.height < 500 ? 60 : 170, Math.min(v.height - 90, (wy - s.cy) * k));
  await p.mouse.click(x, y);
}
async function walkTo(p, wx, wy, promptText) {
  for (let i = 0; i < 40; i++) {
    const b = p.getByRole('button', { name: promptText, exact: true });
    if (await b.isVisible()) return;
    if ((await p.locator('.talk').isVisible()) || (await p.locator('.case').isVisible())) return;
    await tapWorld(p, wx, wy);
    await p.waitForTimeout(350);
  }
  throw new Error(`never reached "${promptText}" ${JSON.stringify(await state(p))}`);
}
const SPOT = { Jonas: [15, 11], Kerem: [10, 6], Miriam: [17, 5], Ulla: [20, 11] };
async function meet(t, name) {
  const { p, btn, click } = t;
  const [x, y] = SPOT[name];
  await walkTo(p, x * 16 + 8, y * 16 + 8, `Mit ${name} reden`);
  if (await btn(`Mit ${name} reden`).isVisible()) await click(`Mit ${name} reden`);
  await p.locator('.talk strong', { hasText: name }).waitFor();
}
async function enter(t, again = false, name = 'Jonas') {
  const { p, btn, click, shot } = t;
  await meet(t, name);
  await shot(`02-gespraech-${name}`);
  await click(again ? 'Fall wiederholen' : 'Komm mit in meinen Raum');
  // Vor die Liege laufen und den Knopf benutzen; ein Tipp auf die Liege startet den Fall sofort.
  await walkTo(p, 25 * 16 + 8, 7 * 16 + 8, 'Fall starten');
  await shot('03-raum');
  if (await btn('Fall starten').isVisible()) await click('Fall starten');
  await p.locator('.case').waitFor();
}
async function drag(p, dx, dy) {
  const b = await p.locator('.stage canvas').boundingBox();
  const [x, y] = [b.x + b.width / 2, b.y + b.height * 0.6];
  await p.mouse.move(x, y);
  await p.mouse.down();
  await p.mouse.move(x + dx * 0.5, y + dy * 0.5, { steps: 4 });
  await p.mouse.move(x + dx, y + dy, { steps: 4 });
}
const KNEE = { right: [/Volle Streckung/, /Beinpresse/, /Erst testen/], loads: [28, 52, 80], wrong: /Box Jumps anfangen/ };
const SHOULDER = { right: [/^Erklären, Bankdrücken/, /^Übungen steigern/, /^Belastbarkeit testen/], loads: [26, 50, 75], wrong: /Kortisonspritze/ };
const BACK = { right: [/^Erklären, aktiv/, /^Rumpf und Beine/, /^Kreuzheben Schritt/], loads: [28, 52, 76], wrong: /^Ab jetzt nur noch/ };
const setLoad = (p, v) => p.locator('#load').evaluate((n, x) => { n.value = x; n.dispatchEvent(new Event('input')); }, v);

async function rehab(t, wrongFirst, plan = KNEE) {
  const { p, click, shot } = t;
  for (let i = 0; i < 3; i++) {
    await p.locator('#load').waitFor();
    if (wrongFirst && i === 1) {
      await click(plan.wrong);
      await setLoad(p, 95);
      await click('So behandeln');
      await p.waitForTimeout(150);
      await shot('12-zu-viel');
      await click('Plan anpassen');
    }
    await click(plan.right[i]);
    await setLoad(p, plan.loads[i]);
    if (i === 1) await shot('11-therapie');
    await click('So behandeln');
    await click('Zeit vorspulen');
    await p.waitForTimeout(1300);
    await shot(`13-zeit-${i}`);
    await click(i === 2 ? 'Zur Auswertung' : 'Nächster Termin');
  }
  await p.waitForTimeout(200);
  await shot('14-auswertung');
  return Number(await p.locator('.total').textContent());
}

async function perfect(size) {
  const t = await start(size);
  const { p, click, shot, btn } = t;
  await p.waitForTimeout(400);
  await shot('01-studio');
  await enter(t);
  await shot('04-anamnese');
  for (const q of [/Wie genau/, /gehört oder/, /dick geworden/, /stabil an/, /vier Schritte/, /taub, kalt/]) await click(q);
  await shot('05-antwort');
  await click('Hypothese aufstellen');
  await click('Ruptur des vorderen Kreuzbands');
  await shot('06-hypothese');
  await click('Untersuchen');
  // Lachman von Hand
  await click('Lachman-Test');
  await shot('07-griffe');
  await p.locator('.grips').getByRole('button', { name: 'Distaler Oberschenkel' }).click();
  await p.locator('.mark[aria-label="Tibiakopf"]').click();
  await click('Griff sitzt');
  await drag(p, 0, -90);
  await shot('08-lachman');
  await p.mouse.up();
  assert.match(await p.locator('.finding').textContent(), /gleitet deutlich/);
  await click('Weiter');
  // Abtasten: erst falsch, dann richtig
  await click('Abtasten nach Ottawa Knee Rules');
  await p.locator('.grips').getByRole('button', { name: 'Wade' }).click();
  await p.locator('.grips').getByRole('button', { name: 'Patella' }).click();
  await click('Abtasten');
  await p.getByRole('heading', { name: 'Unklar' }).waitFor();
  await click('Noch einmal versuchen');
  await click('Einfach ausführen');
  await click('Weiter');
  // McMurray: loslassen, wenn Jonas reagiert
  await click('McMurray-Test');
  const h = (await p.locator('.stage canvas').boundingBox()).height;
  await drag(p, 0, (-96 / 130) * 105 * (h / 200));
  await shot('09-mcmurray');
  await p.mouse.up();
  assert.match(await p.locator('.finding').textContent(), /95 Grad/);
  await click('Weiter');
  await click('Tanzende Patella');
  await click('Einfach ausführen');
  await click('Weiter');
  assert.ok(await btn('Lasègue-Test').isDisabled(), '5th test must be blocked');
  await click('Zur Entscheidung');
  await shot('10a-entscheidung');
  assert.equal(await btn('Ruptur des vorderen Kreuzbands').getAttribute('aria-pressed'), 'true');
  await click('Ärztlich abklären lassen');
  await p.waitForTimeout(200);
  await shot('10b-lena');
  await click('Was steckt dahinter?');
  await p.waitForTimeout(500);
  await shot('10c-zoom');
  await p.getByRole('heading', { name: 'Finde die Verletzung' }).waitFor();
  const b = await p.locator('.stage canvas').boundingBox();
  const tap = (x, y) => p.mouse.click(b.x + (x / 320) * b.width, b.y + (y / 200) * b.height);
  await tap(84, 82);
  assert.match(await p.locator('.status').textContent(), /Patella: unverletzt/);
  await tap(206, 131);
  assert.match(await p.locator('.status').textContent(), /Hinterhorn: unverletzt/);
  await shot('10e-etikett');
  for (const r of await p.locator('.tag').all()) {
    const q = await r.boundingBox();
    assert.ok(q.x + q.width <= b.x + b.width + 1 && q.x >= b.x - 1, 'label is cut off');
  }
  await tap(162, 108);
  await p.getByRole('heading', { name: 'Deine Hypothese stimmt' }).waitFor();
  await shot('10d-gefunden');
  await click('Bericht der Orthopädie lesen');
  await click('Rehabilitation starten');
  assert.equal(await rehab(t, false), 100);
  // Auch ohne Fehler gibt es einen Merksatz und eine Frage.
  await click('Was du von Jonas lernst');
  await p.locator('.panel .term').first().click();
  await shot('15-glossar');
  await click('Verstanden');
  await click('Lachman-Test');
  await shot('15b-merksatz');
  await click('Zurück ins Studio');
  assert.match(await p.locator('.taler').textContent(), /^20 Taler/);
  assert.equal(await btn(/^Merkheft/).textContent(), 'Merkheft');
  await p.waitForTimeout(300);
  await shot('16-danach');
  await patients(p, 'trainiert/wartet/wartet/wartet');
  await p.reload();
  await p.getByText('1 von 4 Patienten geschafft, 20 Taler.').waitFor();
  await click('Ins Studio');
  assert.match(await p.locator('.taler').textContent(), /^20 Taler/);
  assert.deepEqual(t.errors, []);
  await t.ctx.close();
}

const ANSWERS = [/^Rettungsdienst rufen/, /^Innenmeniskusläsion/, /^Knie 20 bis 30/, /^Druckschmerz am Fibula/, /^Bei Rückenschmerzen/, /^Zeitnah ärztlich/, /^Das Transplantat wird/];
/** Geht jede Besprechung durch; die erste Frage wird zuerst falsch beantwortet. */
async function fehler(t) {
  const { p, click, shot } = t;
  await click('Fehler besprechen');
  for (let i = 0; i < ANSWERS.length; i++) {
    await p.getByText(`Fehler ${i + 1} von ${ANSWERS.length}`).waitFor();
    await p.waitForTimeout(200);
    await shot(`18-fehler-${i}`);
    await click('Weiß ich jetzt, prüf mich');
    if (i === 0) await click(/^Lachman-Test, um/);
    await click(ANSWERS[i]);
    if (i === 0) await shot('18-frage');
    await click(i === ANSWERS.length - 1 ? 'Was du von Jonas lernst' : 'Nächster Fehler');
  }
  await p.getByText('6 von 7 Prüfungsfragen saßen sofort').waitFor();
}

async function sloppy(size) {
  const t = await start(size);
  const { p, click, btn } = t;
  await enter(t);
  // Von vorn: nichts wird gutgeschrieben, danach beginnt der Fall neu.
  await click(/Wie genau/);
  await click('Raum verlassen');
  await meet(t, 'Jonas');
  await click('Von vorn anfangen');
  assert.match(await p.locator('.taler').textContent(), /^0 Taler/);
  await walkTo(p, 25 * 16 + 8, 7 * 16 + 8, 'Fall starten');
  if (await btn('Fall starten').isVisible()) await click('Fall starten');
  await p.locator('.case').waitFor();
  assert.equal(await p.locator('.pips .on').count(), 7);
  for (const q of [/Wie genau/, /gehört oder/, /dick geworden/, /stabil an/, /vier Schritte/]) await click(q);
  // Falscher Notfall
  await click('Notfall');
  await click('Ja, Notfall');
  await p.locator('.bubble', { hasText: 'Rettungsdienst ist hier nicht nötig' }).waitFor();
  await click('Weiter');
  await click('Hypothese aufstellen');
  await click('Isolierte Innenmeniskusläsion');
  await click('Untersuchen');
  // Abgebrochener Zeiger darf den Test nicht hängen lassen
  await click('Lasègue-Test');
  await drag(p, 0, -60);
  await p.locator('.stage canvas').dispatchEvent('pointercancel');
  await p.mouse.up();
  await p.waitForTimeout(100);
  assert.match(await p.locator('.status').textContent(), /^0 Grad/);
  await click('Einfach ausführen');
  await click('Weiter');
  await click('Zur Entscheidung');
  await click('Selbst behandeln');
  await click('Zur Orthopädie schicken');
  await p.getByRole('heading', { name: 'Finde die Verletzung' }).waitFor();
  await click('Zeig es mir');
  await p.getByRole('heading', { name: 'Es war etwas anderes' }).waitFor();
  await click('Bericht der Orthopädie lesen');
  await click('Rehabilitation starten');
  const total = await rehab(t, true);
  assert.equal(total, 25 + 10 + 0 + 0 + 6);
  const review = await p.locator('.panel').textContent();
  for (const r of [/höchstens 79/, /taub, kalt/, /Die Hypothese/, /Lachman/, /Lasègue/, /Die Entscheidung/, /Achte Woche/, /Das lief gut/]) assert.match(review, r);
  await fehler(t);
  await click('Zurück ins Studio');
  assert.match(await p.locator('.taler').textContent(), /^5 Taler/);
  await patients(p, 'wartet/wartet/wartet/wartet');
  // Was nicht beim ersten Mal saß, bleibt offen, auch nach dem Neuladen, bis es sitzt.
  await p.reload();
  await p.getByText('1 Thema im Merkheft offen').waitFor();
  await click('Ins Studio');
  assert.equal(await btn(/^Merkheft/).textContent(), 'Merkheft (1 offen)');
  await click(/^Merkheft/);
  await t.shot('17-merkheft');
  await click('Ist der Fuß taub, kalt oder blass?');
  await click('Rettungsdienst rufen');
  await click('Zurück zum Heft');
  await p.getByText('Nichts mehr offen').waitFor();
  await click('Zuklappen');
  assert.equal(await btn(/^Merkheft/).textContent(), 'Merkheft');
  assert.deepEqual(t.errors, []);
  await t.ctx.close();
}

/** Zweiter Patient: anderer Körper, andere Entscheidung, zuerst jemand anderes mitgenommen. */
async function shoulder(size, clean) {
  const t = await start(size);
  const { p, click, btn } = t;
  const shot = (n) => t.shot(`s-${n}`);
  await meet(t, 'Jonas');
  await click('Komm mit in meinen Raum');
  await patients(p, 'folgt/wartet/wartet/wartet');
  await meet(t, 'Kerem');
  await shot('01-wechsel');
  await click('Komm mit in meinen Raum');
  await patients(p, 'wartet/folgt/wartet/wartet');
  await walkTo(p, 25 * 16 + 8, 7 * 16 + 8, 'Fall starten');
  if (await btn('Fall starten').isVisible()) await click('Fall starten');
  await p.locator('.bubble strong', { hasText: 'Kerem Demir' }).waitFor();
  for (const q of [/etwas verändert/, /Bei welcher Bewegung/, /Schulter steif/, /Kribbeln/, /Sturz oder Ruck/, /Krebserkrankung/]) await click(q);
  await shot('02-antwort');
  await click('Hypothese aufstellen');
  await click(clean ? /^Rotatorenmanschetten/ : 'Frozen Shoulder');
  await click('Untersuchen');
  await shot('03-tests');
  const h = (await p.locator('.stage canvas').boundingBox()).height / 200;
  await click('Painful Arc');
  await drag(p, 0, (-78 / 180) * 105 * h);
  await shot('04-arc');
  await p.mouse.up();
  assert.match(await p.locator('.finding').textContent(), /75 Grad/);
  await click('Weiter');
  await click('Passive Außenrotation');
  await drag(p, -110 * h, 0);
  await shot('05-ar');
  await p.mouse.up();
  assert.match(await p.locator('.finding').textContent(), /Passiv frei/);
  await click('Weiter');
  if (clean) {
    await click('Außenrotation gegen Widerstand');
    const grips = p.locator('.grips');
    await grips.getByRole('button', { name: 'Ellenbogen' }).click();
    await grips.getByRole('button', { name: 'Handgelenk' }).click();
    await click('Griff sitzt');
    await drag(p, 70, 0);
    await shot('06-widerstand');
    await p.mouse.up();
    assert.match(await p.locator('.finding').textContent(), /hält gut dagegen/);
    await click('Weiter');
    await click('Halswirbelsäule prüfen');
    await shot('07-griffe');
    await click('Einfach ausführen');
    await click('Weiter');
  }
  await click('Zur Entscheidung');
  await click(clean ? 'Selbst behandeln' : 'Ärztlich abklären lassen');
  await click(clean ? 'Was steckt dahinter?' : 'Selbst behandeln');
  await p.getByRole('heading', { name: 'Finde die gereizte Sehne' }).waitFor();
  const b = await p.locator('.stage canvas').boundingBox();
  const tap = (x, y) => p.mouse.click(b.x + (x / 320) * b.width, b.y + (y / 200) * b.height);
  await tap(116, 45);
  assert.match(await p.locator('.status').textContent(), /Akromion: unauffällig/);
  await tap(260, 72);
  assert.match(await p.locator('.status').textContent(), /Folge ihm/);
  await tap(116, 73);
  await p.getByRole('heading', { name: clean ? 'Deine Hypothese stimmt' : 'Es war etwas anderes' }).waitFor();
  await shot('08-gefunden');
  for (const r of await p.locator('.tag').all()) {
    const q = await r.boundingBox();
    assert.ok(q.x + q.width <= b.x + b.width + 1 && q.x >= b.x - 1, 'label is cut off');
  }
  await click('Lena nach dem MRT fragen');
  await p.getByRole('heading', { name: 'Braucht Kerem ein MRT?' }).waitFor();
  await click('Rehabilitation starten');
  assert.equal(await rehab(t, !clean, SHOULDER), clean ? 100 : 25 + 20 + 16 + 0 + 6);
  if (!clean) {
    await click('Fehler besprechen');
    for (const [i, a] of [/^Frozen Shoulder/, /^Weil kein einzelner/, /^Aktives Übungsprogramm/, /^Sie kann das Training/].entries()) {
      await p.getByText(`Fehler ${i + 1} von 4`).waitFor();
      await p.waitForTimeout(200);
      await shot(`09-fehler-${i}`);
      await click('Weiß ich jetzt, prüf mich');
      await click(a);
      await click(i === 3 ? 'Was du von Kerem lernst' : 'Nächster Fehler');
    }
  } else await click('Was du von Kerem lernst');
  await click(/^Belastung anpassen und/);
  await shot('10-merksatz');
  await click('Zurück ins Studio');
  assert.match(await p.locator('.taler').textContent(), /^20 Taler/);
  await patients(p, 'wartet/trainiert/wartet/wartet');
  await meet(t, 'Kerem');
  await shot('11-danach');
  await click('Später');
  await click(/^Merkheft/);
  await p.getByRole('heading', { name: 'Aktiv schmerzhaft, passiv frei' }).waitFor();
  await click('Zuklappen');
  assert.deepEqual(t.errors, []);
  await t.ctx.close();
}

/** Dritter Patient: liegender Körper, Reflex ohne Zug, Blick in die Bandscheibe. */
async function back(size, clean) {
  const t = await start(size);
  const { p, click, btn } = t;
  const shot = (n) => t.shot(`b-${n}`);
  await meet(t, 'Miriam');
  await shot('01-treffen');
  await click('Komm mit in meinen Raum');
  await patients(p, 'wartet/wartet/folgt/wartet');
  await walkTo(p, 25 * 16 + 8, 7 * 16 + 8, 'Fall starten');
  if (await btn('Fall starten').isVisible()) await click('Fall starten');
  await p.locator('.bubble strong', { hasText: 'Miriam' }).waitFor();
  const ask = [/genau passiert/, /Bein hinunter/, /Kribbeln/, /Husten/, /Blase und Darm/, /schwächer/, /Fieber/];
  for (const q of clean ? ask : ask.filter((x) => !/Blase/.test(x.source))) await click(q);
  await shot('02-antwort');
  await click('Hypothese aufstellen');
  await click(clean ? /^Bandscheibenvorfall/ : /^Nicht-spezifischer/);
  await click('Untersuchen');
  const h = (await p.locator('.stage canvas').boundingBox()).height / 200;
  await click('Lasègue-Test rechts');
  await drag(p, 0, (-43 / 90) * 105 * h);
  await shot('03-lasegue');
  await p.mouse.up();
  assert.match(await p.locator('.finding').textContent(), /40 Grad/);
  await click('Weiter');
  if (clean) {
    await click('Kraft der Plantarflexion');
    const grips = p.locator('.grips');
    await grips.getByRole('button', { name: 'Distale Tibia' }).click();
    await grips.getByRole('button', { name: 'Fuß und Sprunggelenk' }).click();
    await click('Griff sitzt');
    await drag(p, -70, 0);
    await shot('04-kraft');
    await p.mouse.up();
    await p.locator('.finding').waitFor();
    await click('Weiter');
    await click('Achillessehnenreflex');
    await p.locator('.grips').getByRole('button', { name: 'Achillessehne' }).click();
    await shot('05-reflex');
    await click('Reflex auslösen');
    assert.match(await p.locator('.finding').textContent(), /schwächer/);
    await click('Weiter');
  } else {
    await click('Schubladentest am Sprunggelenk');
    await shot('05-schublade');
    await click('Einfach ausführen');
    await click('Weiter');
  }
  await click('Zur Entscheidung');
  await click('Selbst behandeln');
  await click('Was steckt dahinter?');
  await p.getByRole('heading', { name: 'Finde die Ursache für den Beinschmerz' }).waitFor();
  const b = await p.locator('.stage canvas').boundingBox();
  const tap = (x, y) => p.mouse.click(b.x + (x / 320) * b.width, b.y + (y / 200) * b.height);
  await tap(199, 112);
  assert.match(await p.locator('.status').textContent(), /links: unauffällig/);
  await tap(118, 119);
  assert.match(await p.locator('.status').textContent(), /Was drückt/);
  await tap(138, 108);
  await p.getByRole('heading', { name: clean ? 'Deine Hypothese stimmt' : 'Es war etwas anderes' }).waitFor();
  await shot('06-gefunden');
  const seen = [];
  for (const r of await p.locator('.tag').all()) {
    const q = await r.boundingBox();
    assert.ok(seen.every((o) => q.x >= o.x + o.width || o.x >= q.x + q.width || q.y >= o.y + o.height || o.y >= q.y + q.height), 'labels overlap');
    seen.push(q);
    assert.ok(q.x + q.width <= b.x + b.width + 1 && q.x >= b.x - 1, 'label is cut off');
  }
  await click('Lena nach dem MRT fragen');
  await click('Rehabilitation starten');
  const total = await rehab(t, !clean, BACK);
  if (clean) {
    assert.equal(total, 100);
    await click('Was du von Miriam lernst');
  } else {
    assert.ok(total <= 79, `missed red flag caps the score: ${total}`);
    assert.match(await p.locator('.panel').textContent(), /höchstens 79/);
    await click('Fehler besprechen');
    await p.getByText('Blase und Darm').first().waitFor();
    await shot('07-fehler');
    assert.deepEqual(t.errors, []);
    return t.ctx.close();
  }
  await shot('08-merksatz');
  await click('Zurück ins Studio');
  await patients(p, 'wartet/wartet/trainiert/wartet');
  await meet(t, 'Miriam');
  await shot('09-danach');
  assert.deepEqual(t.errors, []);
  await t.ctx.close();
}

/** Geräusche: Schritte beim Laufen, Tür beim Reingehen, Stille bei "Ton aus". */
async function sound() {
  const t = await start('desk', () => {
    window.heard = [];
    const go = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function () {
      window.heard.push({ len: this.buffer.duration, loop: this.loop });
      return go.call(this);
    };
  });
  const { p, click } = t;
  const heard = () => p.evaluate(() => window.heard);
  assert.deepEqual(await heard(), [], 'no sound before the first touch');
  await click('Los geht es');
  await p.waitForFunction(() => window.heard.some((h) => h.loop && h.len > 8));
  // Laufen: Schritte sind die kürzesten Geräusche.
  const steps = async () => (await heard()).filter((h) => !h.loop && h.len < 0.24).length;
  const before = await steps();
  await p.keyboard.down('KeyA');
  await p.waitForTimeout(1300);
  await p.keyboard.up('KeyA');
  assert.ok((await steps()) - before >= 3, `steps while walking: ${(await steps()) - before}`);
  await click('Ton an');
  const quiet = (await heard()).length;
  await p.keyboard.down('KeyD');
  await p.waitForTimeout(1300);
  await p.keyboard.up('KeyD');
  assert.equal((await heard()).length, quiet, 'silent when switched off');
  await click('Ton aus');
  await meet(t, 'Kerem');
  await click('Komm mit in meinen Raum');
  await walkTo(p, 25 * 16 + 8, 7 * 16 + 8, 'Fall starten');
  if (await t.btn('Fall starten').isVisible()) await click('Fall starten');
  await p.waitForFunction(() => window.heard.some((h) => !h.loop && h.len > 0.95 && h.len < 1.08));
  assert.deepEqual(t.errors, []);
  await t.ctx.close();
}

/** Doppeltipps, Querformat und Ziehen während der Vorführung. */
async function clumsy(size) {
  const t = await start(size);
  const { p, click, btn, shot } = t;
  await enter(t);
  const twice = async (name, gap) => {
    const q = await btn(name).first().boundingBox();
    const at = [q.x + q.width / 2, q.y + q.height / 2];
    await p.mouse.click(...at);
    await p.waitForTimeout(gap);
    await p.mouse.click(...at);
  };
  await btn(/Wie genau/).scrollIntoViewIfNeeded();
  await twice(/Wie genau/, 120);
  assert.equal(await p.locator('.pips .on').count(), 6, 'double tap used two questions');
  await p.waitForTimeout(420);
  await click('Hypothese aufstellen');
  await shot('20-hypothese');
  await click('Patellaluxation');
  await btn('Untersuchen').scrollIntoViewIfNeeded();
  await p.waitForTimeout(420);
  await twice('Untersuchen', 100);
  await p.getByRole('heading', { name: 'Welche Tests' }).waitFor({ timeout: 1500 });
  // Test öffnen und ohne Verlust wieder verlassen
  await click('McMurray-Test');
  await shot('21-test');
  const [head, top] = [await p.getByRole('heading', { name: 'McMurray-Test' }).boundingBox(), await p.locator('.case-top').boundingBox()];
  assert.ok(head.y >= top.y + top.height - 1, 'new step does not start at the top');
  await click('Anderer Test');
  assert.match(await p.locator('.panel').textContent(), /noch 4 von 4 Tests/);
  await click('McMurray-Test');
  await click('Einfach ausführen');
  await drag(p, 0, -30);
  await p.mouse.up();
  await p.locator('.finding').waitFor();
  assert.deepEqual(t.errors, []);
  await t.ctx.close();
}

async function storage() {
  const a = await start('desk', () => localStorage.setItem('physiohub', '{"version":1,"taler":"x"'));
  await a.p.getByRole('heading', { name: 'Spielstand zurückgesetzt' }).waitFor();
  await a.click('Verstanden');
  await a.click('Los geht es');
  assert.match(await a.p.locator('.taler').textContent(), /^0 Taler/);
  assert.deepEqual(a.errors, []);
  await a.ctx.close();
  const b = await start('desk', () => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
  assert.match(await b.p.locator('.taler').textContent(), /^0 Taler/);
  await b.p.getByRole('heading', { name: 'Hier wird nichts gespeichert' }).waitFor();
  await b.click('Verstanden');
  await b.click('Los geht es');
  await b.click(/^Animation/);
  assert.match(await b.btn(/^Animation/).textContent(), /aus$/);
  assert.deepEqual(b.errors, []);
  await b.ctx.close();
}

async function toUlla(t) {
  const { p, click, btn } = t;
  await meet(t, 'Ulla');
  await t.shot('c-01-treffen');
  await click('Komm mit in meinen Raum');
  await patients(p, 'wartet/wartet/wartet/folgt');
  await walkTo(p, 25 * 16 + 8, 7 * 16 + 8, 'Fall starten');
  if (await btn('Fall starten').isVisible()) await click('Fall starten');
  await p.locator('.bubble strong', { hasText: 'Ulla' }).waitFor();
}
async function findMass(t, hypo) {
  const { p } = t;
  await p.getByRole('heading', { name: 'Finde, was auf die Nerven drückt' }).waitFor();
  await t.shot('c-07-zoom');
  const b = await p.locator('.stage canvas').boundingBox();
  const tap = (x, y) => p.mouse.click(b.x + (x / 320) * b.width, b.y + (y / 200) * b.height);
  await tap(208, 112);
  assert.match(await p.locator('.status').textContent(), /auf beiden Seiten/);
  await tap(150, 138);
  assert.match(await p.locator('.status').textContent(), /Hier sitzt der Schaden/);
  await tap(160, 112);
  await p.getByRole('heading', { name: hypo }).waitFor();
  await t.shot('c-08-gefunden');
  const seen = [];
  for (const r of await p.locator('.tag').all()) {
    const q = await r.boundingBox();
    assert.ok(seen.every((o) => q.x >= o.x + o.width || o.x >= q.x + q.width || q.y >= o.y + o.height || o.y >= q.y + q.height), 'labels overlap');
    seen.push(q);
    assert.ok(q.x + q.width <= b.x + b.width + 1 && q.x >= b.x - 1, 'label is cut off');
  }
  await t.click('Den Anruf aus der Klinik annehmen');
  await t.shot('c-09-bericht');
  await t.click('Die Operation ansehen');
  await p.waitForTimeout(1300);
  await t.shot('c-10-op');
  await t.click('Zur Auswertung');
}
/** Vierter Patient: Notfall. clean = früh gerufen, mit Neuladen mitten im Einsatz. */
async function cauda(size, clean) {
  const t = await start(size);
  const { p, click } = t;
  const shot = (n) => t.shot(`c-${n}`);
  await toUlla(t);
  await click(/Wasserlassen wie immer/);
  await shot('02-antwort');
  if (clean) {
    await click('Notfall');
    await click('Ja, Notfall');
    await shot('03-lena');
    await click('Weiter');
    await p.getByRole('heading', { name: 'Die Leitstelle fragt' }).waitFor();
    await shot('04-leitstelle');
    await click('Cauda-equina-Syndrom');
    await click('Weiter');
    await shot('05-anruf');
    await click(/^Adresse nennen/);
    await shot('05-gut');
    await click('Weiter');
    // Neu laden mitten im Einsatz
    await p.reload();
    await click('Weiter mit Ulla');
    await p.getByRole('heading', { name: 'Bis der Rettungswagen da ist' }).waitFor();
    await shot('06-warten');
    await click(/^Bei ihr bleiben/);
    await click('Weiter');
    await shot('06-uebergabe');
    await click(/^Geordnet/);
    await click('Was steckt dahinter?');
    await findMass(t, 'Deine Hypothese stimmt');
  } else {
    await click('Hypothese aufstellen');
    await click(/^Bandscheibenvorfall/);
    await click('Untersuchen');
    await click('Kraft der Plantarflexion');
    await shot('03-kraft');
    await click('Einfach ausführen');
    await click('Weiter');
    await click('Zur Entscheidung');
    await click('Selbst behandeln');
    await shot('04-stopp');
    await click('Lena ruft die 112');
    await findMass(t, 'Es war etwas anderes');
  }
  await p.waitForTimeout(200);
  await shot('11-auswertung');
  const total = Number(await p.locator('.total').textContent());
  if (clean) {
    assert.equal(total, 100);
    await click('Was du von Ulla lernst');
    await shot('12-merksatz');
    await click('Zurück ins Studio');
    await patients(p, 'wartet/wartet/wartet/trainiert');
    await meet(t, 'Ulla');
    await shot('13-danach');
  } else {
    assert.ok(total <= 40, `missed emergency: ${total}`);
    assert.match(await p.locator('.panel').textContent(), /höchstens 40/);
    await click('Fehler besprechen');
    await shot('12-fehler');
  }
  assert.deepEqual(t.errors, []);
  await t.ctx.close();
}

/** Speichern: neu laden an jeder Stelle, weitermachen über das Studio, Code auf ein anderes Gerät. */
async function resume(size) {
  const t = await start(size);
  const { p, click, shot, btn } = t;
  const again = async () => {
    await p.reload();
    await p.getByText('Bei Jonas warst du mitten im Fall.').waitFor();
    await click('Weiter mit Jonas');
  };
  await enter(t);
  await click(/Wie genau/);
  await click(/gehört oder/);
  await again();
  assert.equal(await p.locator('.pips .on').count(), 5, 'questions stay used');
  await click('Hypothese aufstellen');
  await click('Ruptur des vorderen Kreuzbands');
  await again();
  await p.getByRole('heading', { name: 'Was vermutest du?' }).waitFor();
  await click('Untersuchen');
  await click('Lachman-Test');
  await click('Einfach ausführen');
  await p.locator('.finding').waitFor();
  await again();
  assert.match(await p.locator('.panel').textContent(), /noch 3 von 4 Tests/);
  await click('Raum verlassen');
  assert.match(await p.locator('.task').textContent(), /mitten im Fall von Jonas/);
  await shot('r-01-studio');
  await meet(t, 'Jonas');
  await shot('r-02-weiter');
  await click('Weitermachen');
  assert.match(await p.locator('.panel').textContent(), /noch 3 von 4 Tests/);
  await click('Zur Entscheidung');
  await click('Ärztlich abklären lassen');
  await click('Was steckt dahinter?');
  await click('Zeig es mir');
  await click('Bericht der Orthopädie lesen');
  await click('Rehabilitation starten');
  await click(KNEE.right[0]);
  await setLoad(p, KNEE.loads[0]);
  await click('So behandeln');
  await click('Zeit vorspulen');
  await btn('Nächster Termin').waitFor();
  await again();
  await p.waitForTimeout(200);
  await shot('r-03-termin2');
  await click(KNEE.right[1]);
  await setLoad(p, KNEE.loads[1]);
  await click('So behandeln');
  await click('Zeit vorspulen');
  await p.waitForTimeout(1300);
  await click('Nächster Termin');
  await click(KNEE.right[2]);
  await setLoad(p, KNEE.loads[2]);
  await click('So behandeln');
  await click('Zeit vorspulen');
  await p.waitForTimeout(1300);
  await click('Zur Auswertung');
  const total = await p.locator('.total').textContent();
  await again();
  assert.equal(await p.locator('.total').textContent(), total, 'same result after reload');
  await click('Zurück ins Studio');
  const taler = await p.locator('.taler').textContent();
  assert.match(taler, /^(5|20) Taler/, 'counted once');
  // Code mitnehmen
  await click('Spielstand');
  await shot('r-04-spielstand');
  const code = await p.locator('#code').inputValue();
  await click('Schließen');
  const u = await start(size);
  await u.click('Spielstand');
  await u.p.getByText('Einen Code laden').click();
  await u.p.locator('#other').fill('Quatsch');
  await u.click('Laden');
  await u.p.getByText('kann ich nicht lesen').waitFor();
  await u.p.locator('#other').fill(code);
  await u.shot('r-05-laden');
  await u.p.waitForTimeout(420);
  await u.click('Laden');
  assert.equal(await u.p.locator('.taler').textContent(), taler);
  await u.p.reload();
  await u.p.getByRole('heading', { name: 'Willkommen zurück' }).waitFor();
  await u.shot('r-06-zurueck');
  assert.deepEqual([...t.errors, ...u.errors], []);
  await t.ctx.close();
  await u.ctx.close();
}

const runs = { 'perfect desk': () => perfect('desk'), 'perfect phone': () => perfect('phone'), 'sloppy desk': () => sloppy('desk'), 'sloppy phone': () => sloppy('phone'), storage, sound, 'cauda desk': () => cauda('desk', true), 'cauda phone': () => cauda('phone', true), 'cauda sloppy': () => cauda('phone', false), 'resume desk': () => resume('desk'), 'resume phone': () => resume('phone'), 'shoulder desk': () => shoulder('desk', true), 'shoulder phone': () => shoulder('phone', true), 'back desk': () => back('desk', true), 'back phone': () => back('phone', true), 'back sloppy': () => back('phone', false), 'shoulder sloppy': () => shoulder('phone', false), ...Object.fromEntries(['land', 'small', 'phone', 'desk'].map((s) => [`clumsy ${s}`, () => clumsy(s)])) };
for (const name of Object.keys(runs)) if (!name.includes(only)) delete runs[name];
if (!Object.keys(runs).length) throw new Error(`no run matches "${only}"`);
const results = await Promise.allSettled(Object.values(runs).map((f) => f()));
let bad = 0;
results.forEach((r, i) => {
  const name = Object.keys(runs)[i];
  if (r.status === 'fulfilled') console.log(`ok   ${name}`);
  else {
    bad++;
    console.log(`FAIL ${name}\n${r.reason.stack ?? r.reason}`);
  }
});
await browser.close();
await server.close();
process.exit(bad ? 1 : 0);
