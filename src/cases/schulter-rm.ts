import type { CaseDef } from '../core/types';

export const schulterRm: CaseDef = {
  id: 'schulter-rm',
  title: 'Schulter beim Bankdrücken',
  reviewed: false,
  patient: { name: 'Kerem Demir', age: 42, job: 'Maler' },
  part: ['Die Schulter', 'der Schulter'],
  opening:
    'Seit sechs Wochen zickt meine rechte Schulter beim Bankdrücken. Ich hab schon extra mehr aufgewärmt. Also, einmal. Hast du kurz Zeit?',
  maxQuestions: 7,
  questions: [
    {
      id: 'last', kind: 'key', mood: 'denkt',
      label: 'Hast du vor sechs Wochen etwas verändert?',
      answer: 'Hm. Da hab ich mit dem neuen Plan angefangen, dreimal die Woche drücken statt einmal. Und auf der Baustelle waren nur Decken dran.',
      why: 'Mehr oder ungewohnte Belastung kurz vor dem Beginn ist typisch für Rotatorenmanschetten-Beschwerden. Hier liegt auch der Ansatz für die Therapie.',
    },
    {
      id: 'bewegung', kind: 'key', mood: 'schmerz',
      label: 'Bei welcher Bewegung tut es weh?',
      answer: 'Wenn ich den Arm seitlich hebe, so auf halber Höhe. Weiter oben geht es wieder. Und beim Drücken, wenn die Stange unten ist.',
      why: 'Schmerz beim aktiven Heben und unter Last passt zur Rotatorenmanschette. Ein schmerzhafter Bereich in der Mitte der Bewegung ist ein Hinweis auf einen Painful Arc.',
    },
    {
      id: 'steif', kind: 'key', mood: 'neutral',
      label: 'Ist die Schulter steif, auch wenn jemand anderes sie bewegt?',
      answer: 'Nein. Meine Frau hat mir den Arm neulich nach außen gedreht, ging locker. Nur selber heben ist blöd.',
      why: 'Mit dieser Frage trennst du aktive und passive Einschränkung. Ist auch die passive Bewegung eingeschränkt, vor allem die Außenrotation, denk an eine Frozen Shoulder.',
    },
    {
      id: 'nacken', kind: 'key', mood: 'neutral',
      label: 'Hast du Nackenschmerzen, Kribbeln oder Taubheit im Arm?',
      answer: 'Nein, nichts davon. Der Nacken ist gut, die Finger auch.',
      why: 'Schulterschmerz kann auch von der Halswirbelsäule kommen. Darum gehört sie bei jeder Schulter in die Befragung und in die Untersuchung.',
    },
    {
      id: 'unfall', kind: 'redflag', mood: 'neutral',
      label: 'Gab es einen Sturz oder Ruck, und war der Arm danach plötzlich schwach?',
      answer: 'Nein, kein Unfall. Das kam schleichend. Kraft hab ich, es tut nur weh.',
      why: 'Unfall, Schmerz und plötzliche Schwäche zusammen sprechen für eine akute Ruptur der Rotatorenmanschette. Das muss dringend orthopädisch abgeklärt werden.',
    },
    {
      id: 'allgemein', kind: 'redflag', mood: 'neutral',
      label: 'Hattest du Fieber, eine Krebserkrankung oder Druck auf der Brust?',
      answer: 'Nein, nichts davon. Ich fühl mich fit, bis auf die Schulter.',
      why: 'Fieber oder Schüttelfrost, eine Krebserkrankung und Zeichen von Herz oder inneren Organen sind Red Flags. Schulterschmerz kann auch von dort kommen.',
    },
    { id: 'ort', kind: 'neutral', mood: 'schmerz', label: 'Wo genau tut es weh?', answer: 'Hier außen, so am Oberarm runter. Nicht oben auf dem Knochen.' },
    { id: 'nacht', kind: 'neutral', mood: 'denkt', label: 'Wie schläfst du?', answer: 'Auf der rechten Seite nicht so gut. Wenn ich mich umdrehe, ist Ruhe.' },
    { id: 'vorher', kind: 'neutral', mood: 'neutral', label: 'Hattest du mit der Schulter schon mal Probleme?', answer: 'Nach langen Baustellen hat sie mal gezwickt. War nach ein paar Tagen immer weg.' },
    { id: 'medis', kind: 'neutral', mood: 'neutral', label: 'Nimmst du Medikamente?', answer: 'Zweimal eine Ibu. Hat ein bisschen geholfen, aber nicht lange.' },
    { id: 'beruf', kind: 'neutral', mood: 'denkt', label: 'Wie sieht dein Arbeitstag aus?', answer: 'Maler halt. Wenn Decken dran sind, bin ich acht Stunden über Kopf. Mein Nacken nennt mich Michelangelo.' },
    { id: 'ziel', kind: 'neutral', mood: 'froh', label: 'Was möchtest du wieder können?', answer: 'Hundert Kilo drücken. Und eine Decke streichen, ohne zu jammern. In der Reihenfolge.' },
  ],
  hypotheses: [
    { id: 'rm', label: 'Rotatorenmanschetten-assoziierter Schulterschmerz', why: 'Dafür sprechen der schleichende Beginn nach mehr Belastung, der Schmerz beim aktiven Heben und gegen Widerstand und die freie passive Beweglichkeit.' },
    { id: 'frozen', label: 'Frozen Shoulder', why: 'Bei einer Frozen Shoulder ist auch die passive Bewegung eingeschränkt, vor allem die Außenrotation. Bei Kerem ist sie frei.' },
    { id: 'ruptur', label: 'Akute traumatische Ruptur der Rotatorenmanschette', why: 'Dafür fehlen der Unfall und die plötzliche Schwäche. Kerem kann den Arm trotz Schmerz heben und gegen Widerstand halten.' },
    { id: 'hws', label: 'Ausstrahlender Schmerz aus der Halswirbelsäule', why: 'Dagegen spricht: Der Nacken ist beschwerdefrei, es gibt kein Kribbeln und keine Taubheit. Der Schmerz hängt an der Bewegung der Schulter.' },
    { id: 'acg', label: 'Beschwerden im Akromioklavikulargelenk', why: 'Dabei sitzt der Schmerz meist genau oben auf dem Gelenk, und der Arm quer vor dem Körper tut weh. Kerem zeigt außen auf den Oberarm.' },
  ],
  correctHypothesis: 'rm',
  maxTests: 4,
  tests: [
    {
      id: 'arc', name: 'Painful Arc', value: 'required',
      game: { type: 'watch', motion: 'abd', range: 180, reactsAt: 75, hint: 'Begleite den Arm langsam in die Abduktion. Lass los, sobald Kerem Schmerz zeigt.' },
      finding: 'Ab etwa 75 Grad Abduktion tut es weh, ab etwa 115 Grad lässt der Schmerz nach. Ganz oben ist der Arm frei.',
      meaning: 'Kerem hebt selbst, deine Hand begleitet nur. Ein schmerzhafter Bogen in der Mitte stützt die Hypothese Rotatorenmanschette. Beweisen kann sie kein einzelner Test, erst Anamnese und Befunde zusammen.',
    },
    {
      id: 'passiv-ar', name: 'Passive Außenrotation', value: 'required',
      game: { type: 'watch', motion: 'ar', pull: 'left', range: 60, reactsAt: null, hint: 'Ellenbogen am Körper, 90 Grad gebeugt. Führe den Unterarm langsam nach außen, bis zum Ende oder bis Kerem reagiert.' },
      finding: 'Passiv frei bis etwa 60 Grad, genau wie links. Das Ende ist elastisch und schmerzfrei.',
      meaning: 'Eine freie passive Außenrotation spricht gegen eine Frozen Shoulder. Dort ist gerade diese Bewegung deutlich eingeschränkt.',
    },
    {
      id: 'ar-wider', name: 'Außenrotation gegen Widerstand', value: 'useful',
      game: { type: 'hold', pose: 'seite', grips: ['schulter', 'ellenbogen', 'handgelenk', 'hand'], correct: ['ellenbogen', 'handgelenk'], direction: 'right', give: 4, hint: 'Ellenbogen am Körper führen. Drücke den Unterarm nach innen, Kerem hält nach außen dagegen.' },
      finding: 'Schmerzhaft außen an der Schulter, aber Kerem hält gut dagegen.',
      meaning: 'Schmerz gegen Widerstand bei erhaltener Kraft passt zu einer gereizten Rotatorenmanschette.',
    },
    {
      id: 'jobe', name: 'Jobe-Test (Empty Can)', value: 'useful',
      game: { type: 'hold', pose: 'jobe', grips: ['schulter', 'ellenbogen', 'handgelenk', 'hand'], correct: ['handgelenk'], direction: 'down', give: 6, hint: 'Arm auf 90 Grad in der Skapulaebene, Daumen nach unten. Drücke am Unterarm nach kaudal, Kerem hält dagegen.' },
      finding: 'Schmerzhaft. Kerem gibt etwas nach, kann den Arm aber halten.',
      meaning: 'Der Test belastet vor allem den Supraspinatus. Er stützt die Hypothese, trennt aber allein nicht sicher zwischen Reizung und Riss.',
    },
    {
      id: 'hawkins', name: 'Hawkins-Kennedy-Test', value: 'useful',
      game: { type: 'hold', pose: 'hawkins', grips: ['schulter', 'ellenbogen', 'handgelenk', 'kopf'], correct: ['ellenbogen', 'handgelenk'], direction: 'down', give: 20, hint: 'Schulter und Ellenbogen 90 Grad gebeugt. Ellenbogen stützen und den Unterarm nach unten in die Innenrotation führen.' },
      finding: 'Der bekannte Schmerz außen an der Schulter kommt wieder.',
      meaning: 'Der Test hilft vor allem beim Ausschließen: Ist er schmerzfrei, wird die Hypothese Rotatorenmanschette unwahrscheinlicher. Schmerzhaft ist er auch bei anderen Schulterproblemen.',
    },
    {
      id: 'lag', name: 'Außenrotations-Lag-Zeichen', value: 'useful',
      game: { type: 'hold', pose: 'seite', grips: ['schulter', 'ellenbogen', 'handgelenk', 'kopf'], correct: ['ellenbogen', 'handgelenk'], direction: 'left', give: 16, hint: 'Ellenbogen stützen und den Unterarm passiv fast ganz nach außen drehen. Dann das Handgelenk loslassen: Kann Kerem die Stellung halten?' },
      finding: 'Kerem hält die Stellung. Der Unterarm fällt nicht zurück.',
      meaning: 'Fällt der Unterarm zurück, ist ein kompletter Riss von Supra- oder Infraspinatus sehr verdächtig. Hält er, macht das einen großen Riss weniger wahrscheinlich, schließt ihn aber nicht sicher aus.',
    },
    {
      id: 'hws', name: 'Halswirbelsäule prüfen', value: 'useful',
      game: { type: 'hold', pose: 'haengt', grips: ['kopf', 'schulter', 'ellenbogen', 'hand'], correct: ['kopf', 'schulter'], direction: 'right', give: 12, hint: 'Rechte Schulter fixieren und den Kopf sanft zur linken Seite führen, im Bild nach rechts.' },
      finding: 'Beweglichkeit frei, nur etwas Dehnung am Nacken. Der Schulterschmerz kommt dabei nicht.',
      meaning: 'Kein Hinweis, dass der Schmerz von der Halswirbelsäule kommt. Ein kurzer Blick dorthin gehört bei Schulterschmerz dazu.',
    },
    {
      id: 'sulcus', name: 'Sulcus-Zeichen', value: 'irrelevant',
      game: { type: 'hold', pose: 'haengt', grips: ['kopf', 'schulter', 'ellenbogen', 'hand'], correct: ['ellenbogen'], direction: 'down', give: 3, hint: 'Arm hängt locker. Zieh ihn oberhalb vom Ellenbogen nach kaudal.' },
      finding: 'Unter dem Akromion entsteht keine Rinne. Unauffällig.',
      meaning: 'Das Zeichen prüft eine Instabilität nach unten. Kerem berichtet nicht, dass die Schulter herausspringt oder sich locker anfühlt. Der Test beantwortet hier keine Frage.',
    },
    {
      id: 'cozen', name: 'Cozen-Test', value: 'irrelevant',
      game: { type: 'hold', pose: 'seite', grips: ['schulter', 'ellenbogen', 'handgelenk', 'hand'], correct: ['ellenbogen', 'hand'], direction: 'down', give: 5, hint: 'Ellenbogen stützen. Kerem streckt das Handgelenk, du drückst die Hand nach unten.' },
      finding: 'Schmerzfrei und kräftig.',
      meaning: 'Der Test reizt die Strecker am äußeren Ellenbogen und ist für den Tennisellenbogen gedacht. Dort hat Kerem keine Beschwerden.',
    },
  ],
  decision: 'behandeln',
  decisionFeedback: {
    behandeln: 'Sehe ich auch so. Keine Red Flags, passiv frei, Kraft ist da. Ein aktives Übungsprogramm ist hier der erste Schritt. Wird es in höchstens zwölf Wochen nicht besser, schicken wir ihn weiter.',
    abklaeren: 'Da spricht im Moment nichts dafür. Kein Unfall, keine plötzliche Schwäche, keine anderen Red Flags. Fang mit der aktiven Therapie an und lass abklären, wenn es in höchstens zwölf Wochen nicht besser wird.',
    notfall: 'Der Rettungsdienst ist hier nicht nötig. Achte aber genau auf solche Zeichen: Druck auf der Brust, Atemnot oder kalter Schweiß bei Schulterschmerz wären etwas anderes.',
  },
  plea: 'Und? Muss ich jetzt in die Röhre?',
  correction: 'Selbst behandeln',
  report: {
    button: 'Lena nach dem MRT fragen',
    title: 'Braucht Kerem ein MRT?',
    text: 'Jetzt noch nicht. Am Anfang ist eine Bildgebung nicht empfohlen, wenn keine Red Flags da sind. Erst wenn es nach höchstens zwölf Wochen guter Therapie nicht besser wird, lohnt sich ein Bild, und dann zuerst der Ultraschall.',
  },
  phases: [
    {
      title: 'Erster Termin',
      skip: 'WOCHEN',
      situation: 'Kerem will wissen, was er jetzt tun soll. Morgen wäre wieder Brusttag.',
      options: [
        { id: 'a', correct: false, label: 'Zwei Wochen gar nichts mit dem Arm machen, danach weiter wie vorher', feedback: 'Komplette Pause macht die Schulter nicht belastbarer. Wer danach wieder mit voller Last einsteigt, steht schnell am selben Punkt.' },
        { id: 'b', correct: false, label: 'Therapeutischer Ultraschall und am Training nichts ändern', feedback: 'Therapeutischer Ultraschall wird bei diesen Beschwerden nicht empfohlen. Und die Belastung, die das Ganze ausgelöst hat, bleibt gleich.' },
        { id: 'c', correct: true, label: 'Erklären, Bankdrücken vorerst anpassen, leichte Kräftigung für die Schulter starten', feedback: 'Genau. Aufklären, Belastung anpassen und aktiv üben ist der erste Schritt. Beim Drücken helfen weniger Gewicht, ein engerer Griff und zurückgezogene Schulterblätter.' },
      ],
      load: [14, 38], loadLabel: 'Last bei der Außenrotation',
      low: 'Zu wenig. Ohne Reiz hat die Sehne keinen Grund, belastbarer zu werden.',
      ok: 'Passt. Es zieht leicht, und am nächsten Tag ist alles wie vorher.',
      high: 'Zu viel. Die Schulter ist am nächsten Tag deutlich gereizter. Geh mit der Last runter.',
      outcome: 'Kerem weiß, was los ist, und trainiert angepasst weiter. Die Schulter beruhigt sich.',
      tissue: 'ruhig',
    },
    {
      title: 'Fünfte Woche',
      skip: 'WOCHEN',
      situation: 'Der Alltag geht besser, eine ganze Decke streichen noch nicht. "Kannst du nicht einfach was einrenken?"',
      options: [
        { id: 'a', correct: false, label: 'Ab jetzt nur noch Manuelle Therapie, die nimmt den Schmerz', feedback: 'Manuelle Therapie kann kurzfristig den Schmerz senken. Als Ergänzung ist sie gut, allein macht sie die Schulter nicht belastbarer.' },
        { id: 'b', correct: true, label: 'Übungen steigern: Außenrotation, Rudern und Heben bis über Kopf', feedback: 'Richtig. Das aktive Programm bleibt der Kern, und es nähert sich jetzt dem, was Kerem auf der Baustelle braucht.' },
        { id: 'c', correct: false, label: 'Eine Kortisonspritze vorschlagen, damit es schneller geht', feedback: 'Eine Kortisonspritze ist nicht die erste Wahl. Kerem macht Fortschritte, also geht es aktiv weiter.' },
      ],
      load: [38, 62], loadLabel: 'Trainingslast',
      low: 'Zu wenig. Mit der Last aus Woche eins kommt er nicht bis zur Decke.',
      ok: 'Passt. Die letzten Wiederholungen sind anstrengend, am nächsten Tag ist die Schulter ruhig.',
      high: 'Zu viel auf einmal. Die Schulter meldet sich nachts wieder. Einen Schritt zurück.',
      outcome: 'Kerem hebt den Arm wieder ohne Pause bis nach oben. Muskel und Sehne vertragen mehr.',
      tissue: 'kraeftiger',
    },
    {
      title: 'Elfte Woche',
      skip: 'WOCHEN',
      situation: 'Im Alltag ist alles gut. Kerem schaut zur Bank: "Hundert Kilo, heute?"',
      options: [
        { id: 'a', correct: true, label: 'Belastbarkeit testen und das Drücken Schritt für Schritt steigern', feedback: 'So geht es. Entscheidend ist, wie viel Last Kerem verträgt: Kraft im Seitenvergleich, Reaktion am nächsten Tag und wie er selbst seine Schulter einschätzt.' },
        { id: 'b', correct: false, label: 'Ja, der Painful Arc ist weg', feedback: 'Ein schmerzfreier Test ohne Gewicht sagt nicht, dass die Schulter hundert Kilo verträgt.' },
        { id: 'c', correct: false, label: 'Nie wieder Bankdrücken, das ist Gift für die Schulter', feedback: 'Verbieten hilft nicht. Die Übung ist nicht das Problem, sondern zu viel Last in zu kurzer Zeit.' },
      ],
      load: [62, 87], loadLabel: 'Last beim Bankdrücken',
      low: 'Zu wenig. So bleibt der Sprung bis zu seinem Ziel zu groß.',
      ok: 'Passt. Sauberer Satz, Schulterblätter bleiben hinten, am nächsten Tag keine Reaktion.',
      high: 'Zu viel auf einmal. Das war der Fehler von vor drei Monaten. Steigere in kleinen Schritten.',
      outcome: 'Kerem drückt wieder schmerzfrei und steigert in kleinen Schritten. Auch die nächste Decke schafft er.',
      tissue: 'belastbar',
    },
  ],
  takeaway: {
    title: 'Aktiv schmerzhaft, passiv frei',
    text: 'Schmerz beim Heben und gegen Widerstand, aber freie passive Außenrotation und keine Red Flags: Denk an die Rotatorenmanschette und behandle aktiv, mit gut dosierter Belastung.',
  },
  testAdvice: 'Vier Tests waren möglich. An der Schulter zählt die Kombination: ein Test gegen Widerstand, einer für einen möglichen Riss und ein Blick auf die Halswirbelsäule ergänzen Painful Arc und passive Außenrotation gut.',
  checks: {
    'q:unfall': {
      question: 'Eine Handwerkerin (51) stürzt von der Leiter auf die Schulter. Seitdem kann sie den Arm kaum noch heben. Was machst du?',
      options: [
        { correct: true, label: 'Dringend orthopädisch abklären lassen', feedback: 'Genau. Unfall, Schmerz und plötzliche Schwäche: Verdacht auf eine akute Ruptur der Rotatorenmanschette, auch eine Fraktur muss ausgeschlossen werden.' },
        { correct: false, label: 'Zwölf Wochen Übungsprogramm, dann neu schauen', feedback: 'Das gilt für schleichende Beschwerden ohne Red Flags. Nach einem Unfall mit Schwäche verlierst du damit wichtige Zeit.' },
        { correct: false, label: 'Mit leichter Kräftigung anfangen', feedback: 'Erst muss klar sein, ob etwas gerissen oder gebrochen ist.' },
      ],
    },
    'q:allgemein': {
      question: 'Ein Mann (63) hat seit einer Stunde Schmerzen in der linken Schulter, dazu Druck auf der Brust und kalten Schweiß. Die Schulter lässt sich frei bewegen. Was jetzt?',
      options: [
        { correct: false, label: 'Painful Arc und Jobe-Test', feedback: 'Die Schulter ist hier nicht das Problem. Jeder Test kostet Zeit.' },
        { correct: false, label: 'Termin beim Hausarzt empfehlen', feedback: 'Zu langsam. Das kann ein Herzinfarkt sein.' },
        { correct: true, label: 'Rettungsdienst rufen', feedback: 'Richtig. Schulterschmerz kann vom Herzen kommen. Bei diesen Zeichen zählt jede Minute.' },
      ],
    },
    'hyp': {
      question: 'Eine Patientin (54) mit Diabetes hat seit Monaten Schulterschmerzen. Der Arm lässt sich auch passiv kaum nach außen drehen. Was passt am besten?',
      options: [
        { correct: false, label: 'Rotatorenmanschetten-assoziierter Schulterschmerz', feedback: 'Dabei ist die passive Beweglichkeit meist gut erhalten.' },
        { correct: true, label: 'Frozen Shoulder', feedback: 'Ja. Die eingeschränkte passive Außenrotation ist das Schlüsselzeichen, und Diabetes ist ein Risikofaktor.' },
        { correct: false, label: 'Beschwerden im Akromioklavikulargelenk', feedback: 'Dabei sitzt der Schmerz oben auf dem Gelenk. Die passive Außenrotation ist nicht das Hauptproblem.' },
      ],
    },
    'q:last': {
      question: 'Warum fragst du bei Schulterschmerz ohne Unfall nach Veränderungen im Training und im Job?',
      options: [
        { correct: false, label: 'Weil sich daraus der Riss ablesen lässt', feedback: 'Ob etwas gerissen ist, erkennst du daran nicht.' },
        { correct: true, label: 'Weil die Belastung oft kurz vorher gestiegen ist und du sie anpassen kannst', feedback: 'Genau. Die Antwort erklärt den Beginn und zeigt dir, wo die Therapie ansetzt.' },
        { correct: false, label: 'Nur um ins Gespräch zu kommen', feedback: 'Ein guter Einstieg ist es auch. Vor allem ist es aber ein wichtiger Befund.' },
      ],
    },
    'q:bewegung': {
      question: 'Jemand hebt den Arm seitlich: unten geht es, in der Mitte schmerzt es, oben ist wieder Ruhe. Wie nennst du das?',
      options: [
        { correct: true, label: 'Painful Arc', feedback: 'Ja, ein schmerzhafter Bogen in der Mitte der Abduktion.' },
        { correct: false, label: 'Kapselmuster', feedback: 'Beim Kapselmuster sind mehrere Bewegungen passiv eingeschränkt, an der Schulter vor allem die Außenrotation.' },
        { correct: false, label: 'Lag-Zeichen', feedback: 'Dabei prüfst du, ob eine passiv eingestellte Stellung gehalten werden kann.' },
      ],
    },
    'q:steif': {
      question: 'Aktiv kommt der Arm nur halb hoch, passiv lässt er sich ganz bewegen. Was sagt dir das?',
      options: [
        { correct: false, label: 'Das Gelenk ist steif', feedback: 'Dann ginge es auch passiv nicht weiter.' },
        { correct: false, label: 'Der Patient strengt sich nicht an', feedback: 'Schmerz oder ein Riss erklären den Unterschied. Unterstell niemandem, dass er nicht will.' },
        { correct: true, label: 'Eher Schmerz oder Schwäche als ein steifes Gelenk', feedback: 'Genau. Deshalb prüfst du immer aktiv und passiv.' },
      ],
    },
    'q:nacken': {
      question: 'Der Schulterschmerz zieht bis in den Daumen, dazu kribbelt es. Kopfdrehen löst es aus. Woran denkst du zuerst?',
      options: [
        { correct: true, label: 'An die Halswirbelsäule', feedback: 'Richtig. Kribbeln bis in die Hand und Auslösen über den Nacken passen zu einer gereizten Nervenwurzel.' },
        { correct: false, label: 'An die Supraspinatussehne', feedback: 'Die macht Schmerz außen am Oberarm, aber kein Kribbeln im Daumen.' },
        { correct: false, label: 'An eine Frozen Shoulder', feedback: 'Dafür wäre eine passive Einschränkung der Schulter typisch.' },
      ],
    },
    't:arc': {
      question: 'Der Painful Arc ist positiv. Welche Aussage stimmt?',
      options: [
        { correct: false, label: 'Damit ist ein Sehnenriss bewiesen', feedback: 'Der Test sagt nicht, ob etwas gerissen ist.' },
        { correct: true, label: 'Er stützt die Hypothese, reicht allein aber nicht', feedback: 'Genau. Kein einzelner Schultertest ist sicher genug, erst die Kombination mit der Anamnese zählt.' },
        { correct: false, label: 'Er zeigt, dass das Gelenk steif ist', feedback: 'Steifheit prüfst du passiv, vor allem mit der Außenrotation.' },
      ],
    },
    't:passiv-ar': {
      question: 'Welche passive Bewegung hilft dir am meisten, eine Frozen Shoulder zu erkennen?',
      options: [
        { correct: false, label: 'Extension', feedback: 'Sie ist nicht das Schlüsselzeichen.' },
        { correct: false, label: 'Adduktion vor dem Körper', feedback: 'Damit reizt du eher das Akromioklavikulargelenk.' },
        { correct: true, label: 'Außenrotation mit dem Ellenbogen am Körper', feedback: 'Ja. Sie ist bei der Frozen Shoulder besonders stark eingeschränkt.' },
      ],
    },
    't:sulcus': {
      question: 'Bei wem hilft dir das Sulcus-Zeichen weiter?',
      options: [
        { correct: false, label: 'Bei Schmerz über Kopf nach viel Arbeit', feedback: 'Da fehlt der Hinweis auf eine Instabilität.' },
        { correct: true, label: 'Bei einer Schwimmerin, deren Schulter sich locker anfühlt und herausrutscht', feedback: 'Genau. Das Zeichen prüft eine Instabilität nach unten.' },
        { correct: false, label: 'Bei einer steifen Schulter', feedback: 'Eine steife Schulter ist das Gegenteil von locker.' },
      ],
    },
    't:cozen': {
      question: 'Wofür ist der Cozen-Test gedacht?',
      options: [
        { correct: true, label: 'Für den Tennisellenbogen', feedback: 'Richtig. Er belastet die Strecker, die außen am Ellenbogen ansetzen.' },
        { correct: false, label: 'Für die Supraspinatussehne', feedback: 'Dafür passt eher der Jobe-Test.' },
        { correct: false, label: 'Für die Halswirbelsäule', feedback: 'Der Test reizt den äußeren Ellenbogen, nicht die Nervenwurzeln.' },
      ],
    },
    'auswahl': {
      question: 'Warum kombinierst du an der Schulter mehrere Tests?',
      options: [
        { correct: false, label: 'Weil viele Tests immer besser sind', feedback: 'Wahllos testen reizt nur die Schulter. Jeder Test braucht eine Frage.' },
        { correct: false, label: 'Weil der letzte Test entscheidet', feedback: 'Die Reihenfolge macht keinen Test genauer.' },
        { correct: true, label: 'Weil kein einzelner Test allein sicher genug ist', feedback: 'Genau. Mehrere passende Befunde und die Anamnese ergeben zusammen das Bild.' },
      ],
    },
    'dec': {
      question: 'Schulterschmerz seit vier Wochen, schleichend begonnen, keine Red Flags, passiv frei. Was ist der erste Schritt?',
      options: [
        { correct: true, label: 'Aktives Übungsprogramm und Belastung anpassen', feedback: 'Ja. Bildgebung und ärztliche Abklärung kommen dazu, wenn es in höchstens zwölf Wochen nicht besser wird.' },
        { correct: false, label: 'Sofort ein MRT', feedback: 'Am Anfang ist Bildgebung ohne Red Flags nicht empfohlen.' },
        { correct: false, label: 'Schonen, bis der Schmerz weg ist', feedback: 'Schonen allein macht die Schulter nicht belastbarer.' },
      ],
    },
    'p:0': {
      question: 'Kerem will weiter auf die Bank. Was entlastet die Schulter beim Drücken?',
      options: [
        { correct: false, label: 'Möglichst breit greifen', feedback: 'Ein breiter Griff erhöht die Kräfte an der Schulter eher.' },
        { correct: true, label: 'Engerer Griff und Schulterblätter nach hinten', feedback: 'Genau. In einer Modellstudie sanken damit die Aktivität der Rotatorenmanschette und die Scherkräfte.' },
        { correct: false, label: 'Schneller drücken, dann ist es eher vorbei', feedback: 'Schwung macht die Last schlechter dosierbar.' },
      ],
    },
    'p:1': {
      question: 'Welche Rolle hat Manuelle Therapie bei Beschwerden der Rotatorenmanschette?',
      options: [
        { correct: false, label: 'Sie ersetzt das Training', feedback: 'Belastbarer wird die Schulter durch Belastung.' },
        { correct: false, label: 'Sie ist verboten', feedback: 'Nein, sie kann kurzfristig den Schmerz lindern.' },
        { correct: true, label: 'Sie kann das Training kurzfristig ergänzen', feedback: 'Richtig. Der Kern bleibt das aktive Übungsprogramm.' },
      ],
    },
    'p:2': {
      question: 'Woran machst du fest, ob jemand wieder schwer über Kopf arbeiten oder drücken kann?',
      options: [
        { correct: true, label: 'An der Belastbarkeit: Kraft, Funktion und Reaktion auf steigende Last', feedback: 'Genau. Dazu kommt, wie die Person selbst ihre Schulter einschätzt.' },
        { correct: false, label: 'Nur daran, dass zwölf Wochen vorbei sind', feedback: 'Zeit allein sagt nichts über die Belastbarkeit.' },
        { correct: false, label: 'An einem unauffälligen Painful Arc', feedback: 'Der Test läuft ohne Gewicht. Für schwere Last reicht das nicht.' },
      ],
    },
    'bonus': {
      question: 'Eine Tennisspielerin (45) hat seit einem Trainingslager Schmerzen beim Aufschlag. Heben tut weh, passiv ist alles frei, kein Unfall, keine Red Flags. Was ist dein Plan?',
      options: [
        { correct: false, label: 'Arm drei Wochen ruhigstellen', feedback: 'Ruhigstellen macht die Schulter schwächer, nicht belastbarer.' },
        { correct: false, label: 'Ohne Pause weiterspielen, das läuft sich ein', feedback: 'Der Sprung in der Belastung war gerade das Problem.' },
        { correct: true, label: 'Belastung anpassen und die Schulter aktiv aufbauen', feedback: 'Ja. Andere Sportart, gleiches Muster: aktiv schmerzhaft, passiv frei.' },
      ],
    },
  },
  lessons: [
    'An der Schulter beweist kein einzelner Test die Ursache. Anamnese, aktive und passive Bewegung und mehrere Tests ergeben zusammen das Bild.',
    'Das Bild in der Sehne ist vereinfacht. Schmerz entsteht nicht nur im Gewebe, darum zählen auch Erklären, Schlaf, Arbeit und Kerems Ziele.',
    'Wird es trotz guter Therapie in höchstens zwölf Wochen nicht besser, gehört die Schulter ärztlich abgeklärt. Bei Unfall mit plötzlicher Schwäche sofort.',
    'Normalerweise behandelst du auf ärztliche Verordnung. Im Spiel erlaubt dir die sektorale Heilpraktikererlaubnis (Physiotherapie), Kerem direkt anzusehen.',
  ],
  sources: [
    { text: 'Desmeules et al. 2025: Leitlinie Tendinopathie der Rotatorenmanschette, J Orthop Sports Phys Ther', url: 'https://doi.org/10.2519/jospt.2025.13182' },
    { text: 'Hegedus et al. 2012: Klinische Schultertests, systematische Übersicht, Br J Sports Med', url: 'https://pubmed.ncbi.nlm.nih.gov/22773322/' },
    { text: 'Miller et al. 2008: Lag-Zeichen bei Rissen der Rotatorenmanschette', url: 'https://pubmed.ncbi.nlm.nih.gov/18503815/' },
    { text: 'NHS Scotland: Schultererkrankungen im Überblick', url: 'https://rightdecisions.scot.nhs.uk/msk-pathways/shoulder-elbow-pathways/supporting-information-on-relevant-conditions/shoulder-conditions' },
    { text: 'Noteboom et al. 2024: Technik beim Bankdrücken und Schulterlast (Modellstudie), Front Physiol', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11224528/' },
  ],
};
