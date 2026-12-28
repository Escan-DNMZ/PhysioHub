import type { CaseDef } from '../core/types';

export const knieVkb: CaseDef = {
  id: 'knie-vkb',
  title: 'Knie nach dem Box Jump',
  reviewed: false,
  patient: { name: 'Jonas Keller', age: 27, job: 'Elektriker' },
  part: ['Das Knie', 'dem Knie'],
  opening:
    'Gestern beim Box Jump bin ich blöd gelandet. Seitdem ist mein rechtes Knie dick. Ich wollte eigentlich nur kurz fragen, ob ich heute Oberkörper machen kann.',
  maxQuestions: 7,
  questions: [
    {
      id: 'mechanismus', kind: 'key', mood: 'denkt',
      label: 'Wie genau bist du gelandet?',
      answer: 'Auf einem Bein, fast gestreckt. Das Knie ist nach innen weggeknickt, der Fuß ist stehen geblieben.',
      why: 'Landung mit wenig Beugung und Knie nach innen, ohne Gegnerkontakt, ist ein typischer Unfallmechanismus für das vordere Kreuzband.',
    },
    {
      id: 'geraeusch', kind: 'key', mood: 'sorge',
      label: 'Hast du dabei etwas gehört oder gespürt?',
      answer: 'Ja, so ein Knall. Der Typ am Rack hat sich umgedreht. Ich dachte erst, die Box ist gebrochen.',
      why: 'Ein hör- oder spürbarer Knall spricht für eine Bandruptur.',
    },
    {
      id: 'schwellung', kind: 'key', mood: 'neutral',
      label: 'Wann ist das Knie dick geworden?',
      answer: 'Richtig schnell. Nach einer Stunde ging die Jeans kaum noch drüber.',
      why: 'Schwillt ein Knie innerhalb weniger Stunden an, ist das verdächtig auf Blut im Gelenk (Hämarthros). Ein Reizerguss kommt meist langsamer.',
    },
    {
      id: 'giving', kind: 'key', mood: 'sorge',
      label: 'Fühlt sich das Knie stabil an?',
      answer: 'Geradeaus geht. Aber beim Umdrehen in der Küche ist es mir einfach weggesackt.',
      why: 'Wegsacken bei Drehbewegungen (Giving-way) weist auf eine Instabilität hin.',
    },
    {
      id: 'belastung', kind: 'redflag', mood: 'neutral',
      label: 'Konntest du nach dem Unfall vier Schritte gehen? Und heute?',
      answer: 'Ja, gehumpelt, aber gegangen. Heute auch, bin ja zu Fuß hier.',
      why: 'Kann jemand keine vier Schritte gehen, ist das ein Kriterium der Ottawa Knee Rules: Röntgen, um eine Fraktur auszuschließen.',
    },
    {
      id: 'gefuehl', kind: 'redflag', mood: 'neutral',
      label: 'Ist der Fuß taub, kalt oder blass?',
      answer: 'Nein, alles normal. Zehen spüre ich, warm ist er auch.',
      why: 'Taubheit, Kälte oder Blässe können auf eine Nerven- oder Gefäßverletzung hinweisen, zum Beispiel nach einer Knieluxation. Das wäre ein Notfall.',
    },
    { id: 'schmerzort', kind: 'neutral', mood: 'schmerz', label: 'Wo genau tut es weh?', answer: 'Irgendwie tief drin. Mit einem Finger kann ich gar nicht draufzeigen.' },
    { id: 'blockade', kind: 'neutral', mood: 'denkt', label: 'Bleibt das Knie manchmal stecken?', answer: 'Nein, stecken bleibt nichts. Ganz beugen geht nur wegen der Schwellung nicht.' },
    { id: 'vorher', kind: 'neutral', mood: 'neutral', label: 'Hattest du mit dem Knie schon mal Probleme?', answer: 'Nie. Mit dem Rücken mal, aber am Knie noch nie.' },
    { id: 'medis', kind: 'neutral', mood: 'neutral', label: 'Nimmst du Medikamente?', answer: 'Gestern eine Ibu. Sonst nur Kreatin, falls das zählt.' },
    { id: 'beruf', kind: 'neutral', mood: 'denkt', label: 'Was machst du im Job?', answer: 'Elektriker. Viel auf den Knien, viel Leiter. Montag müsste ich wieder hoch.' },
    { id: 'ziel', kind: 'neutral', mood: 'froh', label: 'Was möchtest du wieder können?', answer: 'Im Herbst ist unser Teamwettkampf. Box Jumps inklusive, leider.' },
  ],
  hypotheses: [
    { id: 'vkb', label: 'Ruptur des vorderen Kreuzbands', why: 'Für das vordere Kreuzband sprechen der Knick nach innen, der Knall, die schnelle Schwellung und das Wegsacken. Der weiche Anschlag im Lachman-Test stützt das.' },
    { id: 'meniskus', label: 'Isolierte Innenmeniskusläsion', why: 'Gegen eine isolierte Meniskusläsion spricht: Das Knie blockiert nicht, es ist sehr schnell dick geworden und es sackt beim Drehen weg.' },
    { id: 'patella', label: 'Patellaluxation', why: 'Eine Patellaluxation macht ein Knie auch schnell dick. Jonas berichtet aber nicht, dass die Kniescheibe herausgesprungen ist, und der Lachman-Test wäre damit nicht erklärt.' },
    { id: 'fraktur', label: 'Tibiakopffraktur', why: 'Gegen eine Tibiakopffraktur spricht: Jonas kann vier Schritte gehen und kein Ottawa-Kriterium ist erfüllt. Damit ist sie wenig wahrscheinlich.' },
    { id: 'innenband', label: 'Isolierte Innenbandverletzung', why: 'Der Knick nach innen belastet auch das Innenband. Allein erklärt es den prallen Erguss und den weichen Lachman-Anschlag aber nicht, und der Valgusstress ist unauffällig.' },
  ],
  correctHypothesis: 'vkb',
  maxTests: 4,
  tests: [
    {
      id: 'lachman', name: 'Lachman-Test', value: 'required',
      game: { type: 'hold', pose: 'flex20', grips: ['femur', 'patella', 'tibia', 'fuss'], correct: ['femur', 'tibia'], direction: 'up', give: 13, hint: 'Knie 20 bis 30 Grad gebeugt. Eine Hand hält, die andere zieht den Unterschenkel nach ventral.' },
      finding: 'Der Unterschenkel gleitet deutlich weiter nach vorn als links. Der Anschlag ist weich.',
      meaning: 'Vermehrte Translation ohne festen Anschlag spricht für eine VKB-Ruptur. Bei einem frischen Unfall ist der Lachman-Test aussagekräftiger als die vordere Schublade.',
    },
    {
      id: 'ottawa', name: 'Abtasten nach Ottawa Knee Rules', value: 'required',
      game: { type: 'hold', pose: 'flex20', grips: ['femur', 'patella', 'fibula', 'wade'], correct: ['patella', 'fibula'], direction: null, give: 0, hint: 'Zwei Knochenpunkte gehören zu den Ottawa Knee Rules. Welche?' },
      finding: 'Kein Druckschmerz an Patella und Fibulaköpfchen. Beugung über 90 Grad möglich.',
      meaning: 'Jonas ist unter 55 und kann vier Schritte gehen. Damit ist kein Ottawa-Kriterium erfüllt und eine Fraktur wenig wahrscheinlich.',
    },
    {
      id: 'schublade-v', name: 'Vordere Schublade', value: 'useful',
      game: { type: 'hold', pose: 'flex90', grips: ['femur', 'patella', 'tibia', 'fuss'], correct: ['tibia', 'fuss'], direction: 'right', give: 6, hint: 'Knie 90 Grad. Fuß fixieren, Tibiakopf nach ventral ziehen.' },
      finding: 'Etwas mehr Schub als links, aber Jonas spannt mit den Hamstrings dagegen.',
      meaning: 'Bei einem frischen, geschwollenen Knie wird die vordere Schublade leicht falsch negativ. Ein unklares Ergebnis schließt die Ruptur nicht aus.',
    },
    {
      id: 'schublade-h', name: 'Hintere Schublade', value: 'useful',
      game: { type: 'hold', pose: 'flex90', grips: ['femur', 'patella', 'tibia', 'fuss'], correct: ['tibia', 'fuss'], direction: 'left', give: 2, hint: 'Knie 90 Grad. Fuß fixieren, Tibiakopf nach dorsal drücken.' },
      finding: 'Seitengleich, fester Anschlag. Die Tibia hängt nicht nach hinten durch.',
      meaning: 'Das hintere Kreuzband wirkt intakt. Das ist wichtig: Ist es gerissen, startet die Tibia weiter hinten und der Lachman-Test wirkt fälschlich positiv.',
    },
    {
      id: 'valgus', name: 'Valgusstress in 30 Grad', value: 'useful',
      game: { type: 'hold', pose: 'frontal', grips: ['aussen', 'innen', 'patella', 'fuss'], correct: ['aussen', 'fuss'], direction: 'right', give: 2, hint: 'Rechtes Bein von vorn, Knie leicht gebeugt. Von lateral gegen das Knie drücken, Unterschenkel halten.' },
      finding: 'Kein vermehrtes Aufklappen, kein Schmerz am Innenband.',
      meaning: 'Kein Hinweis auf eine Begleitverletzung des Innenbands.',
    },
    {
      id: 'erguss', name: 'Tanzende Patella', value: 'useful',
      game: { type: 'hold', pose: 'gestreckt', grips: ['femur', 'patella', 'tibia', 'wade'], correct: ['femur', 'patella'], direction: 'down', give: 6, hint: 'Recessus oberhalb der Patella ausstreichen und halten, dann die Patella nach dorsal tippen.' },
      finding: 'Die Patella federt und schlägt auf. Deutlicher Erguss.',
      meaning: 'Zusammen mit der schnellen Schwellung passt das zu einem Hämarthros.',
    },
    {
      id: 'mcmurray', name: 'McMurray-Test', value: 'useful',
      game: { type: 'watch', motion: 'beugen', range: 130, reactsAt: 95, hint: 'Der Test beginnt in maximaler Beugung. Führe das Knie langsam dorthin und lass los, sobald Jonas reagiert.' },
      finding: 'Ab etwa 95 Grad stoppt der Schmerz. Die volle Beugung, mit der der Test anfängt, erreicht Jonas nicht.',
      meaning: 'Eigentlich führst du das Knie aus voller Beugung mit Innen- oder Außenrotation des Unterschenkels in die Streckung und tastest dabei den Gelenkspalt. Schnappen oder Schmerz dort spricht für den Meniskus. Hier ist der Test nicht beurteilbar, das klärt das MRT.',
    },
    {
      id: 'zohlen', name: 'Zohlen-Zeichen', value: 'irrelevant',
      game: { type: 'hold', pose: 'gestreckt', grips: ['femur', 'patella', 'tibia', 'fuss'], correct: ['patella'], direction: 'down', give: 2, hint: 'Patella von oben fixieren, Quadrizeps anspannen lassen.' },
      finding: 'Schmerzhaft. Bei einem so dicken Knie tut das allerdings fast jedem weh.',
      meaning: 'Der Test zielt auf das Femoropatellargelenk, ist unspezifisch und hilft bei diesem Unfall nicht weiter.',
    },
    {
      id: 'lasegue', name: 'Lasègue-Test', value: 'irrelevant',
      game: { type: 'watch', motion: 'slr', range: 80, reactsAt: null, hint: 'Hebe das gestreckte Bein an. Reagiert Jonas, lass los.' },
      finding: 'Bis 80 Grad frei, nur Dehnung hinten am Oberschenkel.',
      meaning: 'Unauffällig. Der Test prüft die Nervenwurzeln L5 und S1. Dafür gab es in der Anamnese keinen Hinweis.',
    },
  ],
  decision: 'abklaeren',
  decisionFeedback: {
    abklaeren: 'Sehe ich auch so. Verdacht auf eine Bandruptur gehört zeitnah zur Orthopädie, am besten mit MRT. Bis dahin: entlasten, Stützen, keine Drehbewegungen.',
    behandeln: 'Moment, nicht direkt losbehandeln. Das Knie ist instabil und geschwollen. Bei Verdacht auf Bandruptur schicken wir ihn erst zur Orthopädie.',
    notfall: 'Der Rettungsdienst ist hier nicht nötig. Frag bei jedem frisch verletzten Knie nach Belastbarkeit, Gefühl und Durchblutung, dann kannst du das sicher einschätzen.',
  },
  plea: 'Und? Kann ich jetzt trainieren?',
  correction: 'Zur Orthopädie schicken',
  report: {
    button: 'Bericht der Orthopädie lesen',
    title: 'Post aus der Orthopädie',
    text: 'MRT: Vorderes Kreuzband komplett gerissen, Menisken und Seitenbänder intakt. Jonas will wieder springen und hat sich mit der Orthopädin für eine VKB-Plastik mit Semitendinosussehne entschieden. Er kommt mit Verordnung zu dir zurück.',
  },
  phases: [
    {
      title: 'Erste Woche nach der OP',
      skip: 'WOCHEN',
      situation: 'Das Knie ist geschwollen, der Quadrizeps springt kaum an und zur vollen Streckung fehlen 8 Grad.',
      options: [
        { id: 'a', correct: false, label: 'Beinstrecker mit Zusatzgewicht, damit der Quadrizeps schnell zurückkommt', feedback: 'Offene Kette mit Zusatzgewicht ist jetzt zu früh. Nach einer Hamstringplastik wird in den ersten 12 Wochen davon abgeraten, weil das Transplantat sich dehnen kann.' },
        { id: 'b', correct: true, label: 'Volle Streckung üben, Quadrizeps isometrisch anspannen, sauberes Gehen mit Stützen', feedback: 'Genau. Ein Streckdefizit bleibt sonst gern bestehen, und isometrisches Anspannen ist ab der ersten Woche sicher, solange es nicht schmerzt.' },
        { id: 'c', correct: false, label: 'Zwei Wochen ruhigstellen, damit alles in Ruhe verheilt', feedback: 'Ruhigstellen fördert Streckdefizit und Muskelabbau. Frühe Bewegung und angepasste Belastung sind hier besser.' },
      ],
      load: [14, 40], loadLabel: 'Belastung im Stand',
      low: 'Zu wenig. Ohne Reiz bleibt der Quadrizeps abgeschaltet und das Gangbild schlecht.',
      ok: 'Passt. Das Gangbild ist sauber, kein Schmerz, der Erguss wird nicht mehr.',
      high: 'Zu viel. Das Knie wird warm und dicker. Geh mit der Belastung runter.',
      outcome: 'Die volle Streckung ist da und der Erguss geht zurück. Im Transplantat sprossen Gefäße ein.',
      tissue: 'gefaesse',
    },
    {
      title: 'Achte Woche',
      skip: 'MONATE',
      situation: 'Jonas fühlt sich super und will springen. Das Transplantat wird aber gerade umgebaut und ist vermutlich so schwach wie nie.',
      options: [
        { id: 'a', correct: true, label: 'Beinpresse und Kniebeugen steigern, dazu Gleichgewicht und Beinachse trainieren', feedback: 'Richtig. Kraft in der geschlossenen Kette plus neuromuskuläres Training. Die Bewegungsqualität zählt mit.' },
        { id: 'b', correct: false, label: 'Mit Box Jumps anfangen, er fühlt sich ja gut', feedback: 'Das Gefühl täuscht. Um die sechste bis achte Woche ist das Transplantat vermutlich am schwächsten.' },
        { id: 'c', correct: false, label: 'Nur Massage und Kälte, bis alles schmerzfrei ist', feedback: 'Passive Maßnahmen bauen weder Kraft noch Kontrolle auf. Beides braucht er, um das neue Band zu schützen.' },
      ],
      load: [40, 64], loadLabel: 'Trainingslast',
      low: 'Zu wenig. Muskeln und Transplantat passen sich nur an, wenn sie einen Reiz bekommen.',
      ok: 'Passt. Das Knie bleibt am nächsten Tag ruhig, kein neuer Erguss.',
      high: 'Zu viel. Am nächsten Tag ist das Knie dick und schmerzt. Last reduzieren.',
      outcome: 'Der Quadrizeps wird kräftiger. Die Kollagenfasern im Transplantat richten sich nach und nach aus.',
      tissue: 'umbau',
    },
    {
      title: 'Neunter Monat',
      skip: 'MONATE',
      situation: 'Der Teamwettkampf steht an. Jonas fragt: "Darf ich wieder?"',
      options: [
        { id: 'a', correct: false, label: 'Ja, neun Monate sind um', feedback: 'Zeit allein reicht nicht. Neun Monate sind eher die Untergrenze, dazu müssen Kraft und Kontrolle stimmen.' },
        { id: 'b', correct: false, label: 'Ja, er hat keine Schmerzen mehr', feedback: 'Schmerzfreiheit sagt nichts über Kraft und Landekontrolle. Genau die schützen vor einer neuen Ruptur.' },
        { id: 'c', correct: true, label: 'Erst testen: Kraft und Sprünge im Seitenvergleich, Landequalität, Vertrauen ins Knie', feedback: 'So geht es. Der Seitenvergleich (LSI) sollte über 90 Prozent liegen, bei Sportarten mit Drehbewegungen und Kontakt besser bei 100. Erst dann Schritt für Schritt zurück.' },
      ],
      load: [68, 90], loadLabel: 'Sprungbelastung im Training',
      low: 'Zu wenig. Wer im Training nie springt, ist im Wettkampf nicht vorbereitet.',
      ok: 'Passt. Landungen leise, Knie über dem Fuß, am nächsten Tag keine Reaktion.',
      high: 'Zu viel auf einmal. Die Landungen werden unsauber und das Knie reagiert.',
      outcome: 'Kraft und Sprungtests liegen über 90 Prozent, die Landung ist sauber. Jonas steigt schrittweise wieder ein.',
      tissue: 'reif',
    },
  ],
  takeaway: {
    title: 'Vier Zeichen, ein Kreuzband',
    text: 'Knieknick nach innen, Knall, schnelle Schwellung und Giving-way zusammen: Denk an das vordere Kreuzband, prüfe es mit dem Lachman-Test und schick zur Abklärung.',
  },
  testAdvice: 'Vier Tests waren möglich. Nutze sie für Begleitverletzungen: Der Erguss, das hintere Kreuzband und das Innenband gehören bei diesem Unfall dazu.',
  checks: {
    'q:belastung': {
      question: 'Nach einem Sturz aufs Knie kann eine Patientin (34) weder direkt danach noch jetzt vier Schritte gehen. Was folgt daraus?',
      options: [
        { correct: false, label: 'Erst die Kreuzbandtests, dann entscheiden', feedback: 'Zuerst muss eine Fraktur ausgeschlossen werden. Provokationstests an einem möglichen Bruch lässt du sein.' },
        { correct: true, label: 'Röntgen veranlassen lassen', feedback: 'Genau. Schon ein einziges Kriterium der Ottawa Knee Rules reicht dafür.' },
        { correct: false, label: 'Zwei Tage kühlen und dann neu schauen', feedback: 'Damit würdest du eine mögliche Fraktur zwei Tage lang übersehen.' },
      ],
    },
    'q:gefuehl': {
      question: 'Nach einem schweren Knietrauma ist der Fuß blass und kalt, der Fußpuls kaum zu tasten. Was machst du?',
      options: [
        { correct: true, label: 'Rettungsdienst rufen', feedback: 'Richtig. Verdacht auf eine Gefäßverletzung, zum Beispiel nach einer Knieluxation. Hier zählt jede Minute.' },
        { correct: false, label: 'Lachman-Test, um das Band zu prüfen', feedback: 'Das Band kann warten, die Durchblutung nicht.' },
        { correct: false, label: 'Zeitnah einen MRT-Termin organisieren', feedback: 'Zu langsam. Ein Bein ohne ausreichende Durchblutung ist ein Notfall.' },
      ],
    },
    'hyp': {
      question: 'Nach einer Drehung in der Hocke ist ein Knie über Nacht leicht angeschwollen. Der mediale Gelenkspalt ist druckschmerzhaft und das Knie blockiert. Was passt am besten?',
      options: [
        { correct: false, label: 'Ruptur des vorderen Kreuzbands', feedback: 'Dafür fehlen Knall, schnelle Schwellung und Wegsacken.' },
        { correct: false, label: 'Patellaluxation', feedback: 'Dabei springt die Kniescheibe heraus, meist nach außen. Druckschmerz am Gelenkspalt und Blockade passen besser zum Meniskus.' },
        { correct: true, label: 'Innenmeniskusläsion', feedback: 'Ja. Verdrehen in Beugung, langsame Schwellung, Schmerz am Gelenkspalt und Blockade passen zusammen.' },
      ],
    },
    'q:mechanismus': {
      question: 'Welcher Unfallhergang passt am besten zu einer Ruptur des vorderen Kreuzbands?',
      options: [
        { correct: false, label: 'Sturz auf das gebeugte Knie, Stoß von vorn gegen das Schienbein', feedback: 'Das drückt die Tibia nach hinten und gefährdet eher das hintere Kreuzband.' },
        { correct: true, label: 'Landung ohne Gegnerkontakt, das Knie knickt nach innen', feedback: 'Genau. Wenig Beugung, Knie nach innen, Fuß bleibt stehen.' },
        { correct: false, label: 'Schmerz, der über Wochen beim Joggen zunimmt', feedback: 'Das klingt nach Überlastung. Eine Ruptur hat fast immer einen klaren Moment.' },
      ],
    },
    'q:geraeusch': {
      question: 'Jemand berichtet von einem Knall im Knie bei der Landung. Was machst du mit der Information?',
      options: [
        { correct: false, label: 'Damit steht die Ruptur fest', feedback: 'Der Knall ist ein Hinweis, kein Beweis. Erst mit den anderen Befunden wird ein Bild daraus.' },
        { correct: false, label: 'Ignorieren, Gelenke knacken eben', feedback: 'Knacken im Alltag ohne Beschwerden ist meist harmlos. Ein Knall im Moment des Unfalls ist etwas anderes.' },
        { correct: true, label: 'An eine Bandruptur denken und nach Schwellung und Stabilität fragen', feedback: 'So wird aus einem Hinweis eine Hypothese.' },
      ],
    },
    'q:schwellung': {
      question: 'Knie A ist eine Stunde nach dem Unfall prall. Knie B ist am nächsten Morgen leicht dick. Wo denkst du zuerst an Blut im Gelenk?',
      options: [
        { correct: true, label: 'Knie A', feedback: 'Ja. Schnelle, pralle Schwellung ist bis zum Beweis des Gegenteils verdächtig auf einen Hämarthros.' },
        { correct: false, label: 'Knie B', feedback: 'Langsame Schwellung spricht eher für einen Reizerguss.' },
        { correct: false, label: 'Bei beiden gleich', feedback: 'Die Zeit bis zur Schwellung ist gerade der Unterschied, nach dem du fragst.' },
      ],
    },
    'q:giving': {
      question: 'Welche Schilderung beschreibt ein Giving-way?',
      options: [
        { correct: false, label: 'Das Knie klemmt und lässt sich nicht mehr strecken', feedback: 'Das ist eine Blockade. Denk an den Meniskus oder einen freien Gelenkkörper.' },
        { correct: true, label: 'Das Knie sackt beim Umdrehen plötzlich weg', feedback: 'Genau, ein Zeichen für Instabilität.' },
        { correct: false, label: 'Beim Treppensteigen zieht es vorn am Knie', feedback: 'Das spricht eher für Beschwerden im Femoropatellargelenk.' },
      ],
    },
    't:lachman': {
      question: 'In welcher Ausgangsstellung machst du den Lachman-Test?',
      options: [
        { correct: false, label: 'Knie 90 Grad gebeugt, Fuß aufgestellt', feedback: 'Das ist die Stellung der vorderen Schublade.' },
        { correct: false, label: 'Knie voll gestreckt', feedback: 'In voller Streckung ist das Knie verriegelt, die Translation lässt sich so nicht gut beurteilen.' },
        { correct: true, label: 'Knie 20 bis 30 Grad gebeugt', feedback: 'Richtig. Eine Hand hält den Oberschenkel, die andere zieht den Tibiakopf nach ventral.' },
      ],
    },
    't:ottawa': {
      question: 'Welcher Befund ist ein Kriterium der Ottawa Knee Rules?',
      options: [
        { correct: false, label: 'Druckschmerz am medialen Gelenkspalt', feedback: 'Der lässt eher an den Meniskus denken.' },
        { correct: true, label: 'Druckschmerz am Fibulaköpfchen', feedback: 'Ja. Dazu kommen: 55 Jahre oder älter, isolierter Druckschmerz an der Patella, keine 90 Grad Beugung, keine vier Schritte.' },
        { correct: false, label: 'Sichtbarer Erguss', feedback: 'Ein Erguss gehört nicht zu den fünf Ottawa-Kriterien.' },
      ],
    },
    't:lasegue': {
      question: 'Bei wem hilft dir der Lasègue-Test weiter?',
      options: [
        { correct: true, label: 'Bei Rückenschmerzen, die bis unter das Knie ausstrahlen', feedback: 'Genau. Der Test reizt die Nervenwurzeln L5 und S1.' },
        { correct: false, label: 'Bei einem dicken Knie nach einem Sprung', feedback: 'Da fehlt jeder Hinweis auf eine Nervenwurzel.' },
        { correct: false, label: 'Bei Schmerzen hinter der Kniescheibe', feedback: 'Dafür ist er nicht gemacht. Er prüft Nervenwurzeln, nicht das Knie.' },
      ],
    },
    't:zohlen': {
      question: 'Das Zohlen-Zeichen ist bei einem frisch verletzten, dicken Knie schmerzhaft. Was sagt dir das?',
      options: [
        { correct: false, label: 'Das Kreuzband ist gerissen', feedback: 'Über die Kreuzbänder sagt der Test nichts aus.' },
        { correct: false, label: 'Die Patella war luxiert', feedback: 'Das lässt sich daraus nicht ableiten.' },
        { correct: true, label: 'Kaum etwas, der Test ist unspezifisch', feedback: 'Richtig. Er ist auch bei vielen gesunden Knien unangenehm.' },
      ],
    },
    'auswahl': {
      question: 'Einem gereizten Knie kannst du nur wenige Tests zumuten. Wonach wählst du aus?',
      options: [
        { correct: true, label: 'Danach, was meine Hypothese stützen oder widerlegen kann', feedback: 'Genau. Jeder Test braucht eine Frage, die er beantwortet.' },
        { correct: false, label: 'Ich mache alle, die ich kenne', feedback: 'Das reizt das Knie und liefert Befunde, die du nicht einordnen kannst.' },
        { correct: false, label: 'Ich nehme die, die am wenigsten wehtun', feedback: 'Schonend ist gut, aber der Test muss dir auch etwas sagen.' },
      ],
    },
    'dec': {
      question: 'Eine Handballerin kommt mit instabilem Knie und großem Erguss. Sie kann gehen, der Fuß ist warm, das Gefühl ist normal. Welcher Weg passt?',
      options: [
        { correct: false, label: 'Rettungsdienst rufen', feedback: 'Durchblutung und Gefühl sind in Ordnung. Akut bedroht ist nichts.' },
        { correct: false, label: 'Mit Kräftigung beginnen und abwarten', feedback: 'Erst muss klar sein, was verletzt ist. Sonst belastest du ein instabiles Knie.' },
        { correct: true, label: 'Zeitnah ärztlich abklären lassen', feedback: 'Ja. Dringend, aber kein Notfall. Bis dahin entlasten und Drehbewegungen meiden.' },
      ],
    },
    'p:0': {
      question: 'Was hat in den ersten Wochen nach einer VKB-Plastik Vorrang?',
      options: [
        { correct: false, label: 'Sprungkraft erhalten', feedback: 'Springen kommt erst viele Monate später.' },
        { correct: true, label: 'Volle Streckung und ein Quadrizeps, der wieder anspringt', feedback: 'Genau. Beides entscheidet mit darüber, wie gut das Gehen wieder klappt.' },
        { correct: false, label: 'Das Knie ruhigstellen', feedback: 'Ruhigstellen fördert Streckdefizit und Muskelabbau.' },
      ],
    },
    'p:1': {
      question: 'Warum ist die Zeit um die achte Woche heikel, obwohl sich das Knie gut anfühlt?',
      options: [
        { correct: true, label: 'Das Transplantat wird umgebaut und ist vermutlich besonders schwach', feedback: 'Richtig. Gefühl und Belastbarkeit passen in dieser Zeit nicht zusammen.' },
        { correct: false, label: 'Der Quadrizeps ist dann zu stark für das Band', feedback: 'Der Quadrizeps ist in dieser Phase meist noch deutlich schwächer als auf der anderen Seite.' },
        { correct: false, label: 'Sie ist nicht heikel, wer keine Schmerzen hat, darf springen', feedback: 'Schmerzfreiheit sagt nichts über die Festigkeit des Transplantats.' },
      ],
    },
    'p:2': {
      question: 'Zehn Monate nach der OP: keine Schmerzen, aber die Kraft liegt im Seitenvergleich bei 78 Prozent (LSI). Darf die Fußballerin in den Wettkampf?',
      options: [
        { correct: false, label: 'Ja, zehn Monate sind genug', feedback: 'Zeit allein reicht nicht.' },
        { correct: false, label: 'Ja, sie hat keine Schmerzen', feedback: 'Schmerzfreiheit ersetzt weder Kraft noch Kontrolle.' },
        { correct: true, label: 'Noch nicht, weiter aufbauen und neu testen', feedback: 'Genau. Ziel sind über 90 Prozent, bei Sport mit Drehungen und Kontakt besser 100, dazu saubere Landungen.' },
      ],
    },
    'bonus': {
      question: 'Beim Skifahren verdreht sich jemand das Knie: Knall, nach einer Stunde dick, beim Umdrehen sackt es weg. Red Flags sind geklärt. Welcher Test hilft jetzt am meisten?',
      options: [
        { correct: false, label: 'Zohlen-Zeichen', feedback: 'Der Test zielt auf das Femoropatellargelenk und ist unspezifisch.' },
        { correct: true, label: 'Lachman-Test', feedback: 'Ja. Gleiche Puzzleteile, anderer Sport, gleiche Hypothese.' },
        { correct: false, label: 'Lasègue-Test', feedback: 'Der prüft Nervenwurzeln. Dafür gibt es hier keinen Hinweis.' },
      ],
    },
  },
  lessons: [
    'Ein komplett gerissenes Kreuzband darfst du dir nicht wie eine Hautwunde vorstellen, die einfach zuwächst. Bei Jonas ersetzt eine Sehne das Band und wird über viele Monate umgebaut.',
    'Nicht jede VKB-Ruptur wird operiert. Auch ein konservativer Weg mit gezieltem Training ist möglich, je nach Stabilität, Begleitverletzungen und Zielen.',
    'Normalerweise behandelst du auf ärztliche Verordnung. Im Spiel hast du eine sektorale Heilpraktikererlaubnis (Physiotherapie) und darfst Leute aus dem Studio direkt ansehen.',
  ],
  sources: [
    { text: 'van Melick et al. 2016: Leitlinie zur Rehabilitation nach VKB-Plastik, Br J Sports Med', url: 'https://bjsm.bmj.com/content/50/24/1506' },
    { text: 'Grindem et al. 2016: Rückkehr zum Sport und erneute Verletzung, Br J Sports Med', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4912389/' },
    { text: 'Systematische Übersicht 2022: Genauigkeit klinischer Tests bei VKB-Ruptur', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9464183/' },
    { text: 'Ottawa Knee Rules, RACGP 2012', url: 'https://www.racgp.org.au/afp/2012/april/the-ottawa-knee-rules' },
    { text: 'Umbau von Hamstring-Transplantaten nach VKB-Plastik, KSSTA 2014', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4142140/' },
  ],
};
