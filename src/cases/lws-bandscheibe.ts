import type { CaseDef } from '../core/types';

export const lwsBandscheibe: CaseDef = {
  id: 'lws-bandscheibe',
  title: 'Rücken nach dem Kreuzheben',
  reviewed: false,
  patient: { name: 'Miriam Haile', age: 34, job: 'Erzieherin' },
  part: ['Der Rücken', 'dem Rücken'],
  opening:
    'Ich wollte vor zehn Tagen Bestleistung heben. Hat auch geklappt, einmal. Seitdem zieht es mir das rechte Bein runter, und ich stehe da wie ein Fragezeichen.',
  maxQuestions: 7,
  questions: [
    {
      id: 'beginn', kind: 'key', mood: 'denkt',
      label: 'Was ist beim Heben genau passiert?',
      answer: 'Beim dritten Versuch war so ein Stich im Kreuz. Am nächsten Morgen kam das Bein dazu, und seitdem ist das Bein schlimmer als der Rücken.',
      why: 'Beginn und Verlauf zeigen dir, womit du es zu tun hast. Ist der Beinschmerz stärker als der Rückenschmerz, denk an eine gereizte Nervenwurzel.',
    },
    {
      id: 'verlauf', kind: 'key', mood: 'schmerz',
      label: 'Wie weit zieht es ins Bein hinunter?',
      answer: 'Vom Po hinten über die Wade bis zum kleinen Zeh. Wie ein Stromkabel, an dem jemand zieht.',
      why: 'Der Verlauf verrät die Höhe. Hinten über die Wade bis zum äußeren Fußrand passt zu S1, zum Fußrücken und zur Großzehe eher zu L5.',
    },
    {
      id: 'kribbeln', kind: 'key', mood: 'denkt',
      label: 'Hast du Kribbeln oder taube Stellen?',
      answer: 'Am äußeren Rand vom Fuß kribbelt es. Taub ist nichts, ich merke jeden Legostein.',
      why: 'Kribbeln in einem bestimmten Gebiet spricht für eine beteiligte Nervenwurzel. Danach weißt du, wo du die Sensibilität prüfen musst.',
    },
    {
      id: 'husten', kind: 'key', mood: 'schmerz',
      label: 'Was passiert beim Husten, Niesen oder langen Sitzen?',
      answer: 'Niesen ist die Hölle, da schießt es bis in den Fuß. Und Sitzen auf den Kinderstühlen geht gar nicht. Laufen ist besser.',
      why: 'Was den Beinschmerz auslöst und was ihn lindert, gehört zum Befund. Damit planst du auch gleich die ersten Tage.',
    },
    {
      id: 'cauda', kind: 'redflag', mood: 'neutral',
      label: 'Sind Blase und Darm normal, und spürst du dich im Schritt?',
      answer: 'Äh, ja. Alles wie immer, ich spüre alles, auch beim Abwischen. Das hat mich noch keiner gefragt.',
      why: 'Probleme beim Wasserlassen, fehlendes Gefühl im Schritt oder Störungen beim Sex sind Zeichen für ein Cauda-equina-Syndrom. Das ist ein Notfall. Die Frage ist unangenehm und trotzdem Pflicht.',
    },
    {
      id: 'kraft', kind: 'redflag', mood: 'neutral',
      label: 'Wird ein Bein schwächer, oder schmerzen inzwischen beide?',
      answer: 'Nein, nur rechts, und Treppen schaffe ich. Es tut weh, aber es trägt mich.',
      why: 'Eine deutliche oder zunehmende Lähmung muss schnell ärztlich beurteilt werden. Wird aus einseitigem Schmerz plötzlich beidseitiger, ist das ein Warnzeichen für die Cauda equina.',
    },
    {
      id: 'allgemein', kind: 'redflag', mood: 'neutral',
      label: 'Hattest du Fieber, einen Sturz oder eine Krebserkrankung?',
      answer: 'Nein, nichts davon. Die Kinder waren alle krank, ich ausnahmsweise nicht.',
      why: 'Fieber, Unfall und Krebs in der Vorgeschichte sind Warnzeichen für Entzündung, Fraktur oder Tumor an der Wirbelsäule.',
    },
    { id: 'nacht', kind: 'neutral', mood: 'denkt', label: 'Wie schläfst du?', answer: 'Auf der Seite mit einem Kissen zwischen den Knien geht es. Umdrehen ist ein Projekt.' },
    { id: 'vorher', kind: 'neutral', mood: 'neutral', label: 'Hattest du schon mal Rückenschmerzen?', answer: 'Klar, ich arbeite im Kindergarten. Aber nie bis ins Bein.' },
    { id: 'medis', kind: 'neutral', mood: 'neutral', label: 'Nimmst du Medikamente?', answer: 'Ibu aus der Apotheke. Dann komme ich wenigstens aus dem Bett.' },
    { id: 'beruf', kind: 'neutral', mood: 'froh', label: 'Wie sieht dein Arbeitstag aus?', answer: 'Zwanzig Kinder, Stühle in Schuhkartongröße, und alle wollen hoch. Das ist mein eigentliches Krafttraining.' },
    { id: 'ziel', kind: 'neutral', mood: 'froh', label: 'Was möchtest du wieder können?', answer: 'Kinder hochheben ohne Drama. Und hundert Kilo, aber diesmal mit Plan.' },
  ],
  hypotheses: [
    { id: 'bsv', label: 'Bandscheibenvorfall mit Reizung der Nervenwurzel S1', why: 'Dafür sprechen der Beinschmerz bis zum äußeren Fußrand, das Kribbeln dort, der Lasègue-Test und der schwächere Achillessehnenreflex rechts.' },
    { id: 'nsk', label: 'Nicht-spezifischer Kreuzschmerz', why: 'Dabei bleibt der Schmerz meist im Rücken, und es gibt keine Zeichen einer Nervenwurzel. Bei Miriam zieht es bis in den Fuß, und der Reflex ist schwächer.' },
    { id: 'l5', label: 'Reizung der Nervenwurzel L5', why: 'Bei L5 zieht der Schmerz eher außen am Unterschenkel zum Fußrücken und zur Großzehe. Die Kraft der Großzehenhebung ist hier normal.' },
    { id: 'cauda', label: 'Cauda-equina-Syndrom', why: 'Dagegen sprechen die normale Blase, das normale Gefühl im Schritt und der einseitige Schmerz. Fragen musst du trotzdem bei jedem Beinschmerz aus dem Rücken.' },
    { id: 'hamstring', label: 'Zerrung der Hamstrings', why: 'Eine Zerrung macht örtlichen Schmerz hinten am Oberschenkel, aber kein Kribbeln am Fußrand und keinen Schmerz beim Niesen.' },
  ],
  correctHypothesis: 'bsv',
  maxTests: 4,
  tests: [
    {
      id: 'slr', name: 'Lasègue-Test rechts', value: 'required',
      game: { type: 'watch', motion: 'slr', range: 90, reactsAt: 40, hint: 'Knie gestreckt lassen und das rechte Bein langsam anheben. Lass los, sobald Miriam reagiert.' },
      finding: 'Bei etwa 40 Grad schießt der bekannte Schmerz bis in den Fuß.',
      meaning: 'Wichtig ist der bekannte Schmerz im Bein, nicht nur ein Ziehen in den Hamstrings. Der Test findet die meisten Vorfälle, ist aber auch oft ohne Vorfall positiv. Er zählt nur zusammen mit den anderen Befunden.',
    },
    {
      id: 'psf', name: 'Kraft der Plantarflexion', value: 'required',
      game: { type: 'hold', pose: 'liegt', grips: ['knie', 'schienbein', 'fuss', 'ferse'], correct: ['schienbein', 'fuss'], direction: 'left', give: 3, hint: 'Unterschenkel fixieren. Miriam drückt den Fuß nach unten, du drückst am Vorfuß Richtung Kopf dagegen.' },
      finding: 'Kräftig und seitengleich. Auch der einbeinige Zehenstand klappt rechts.',
      meaning: 'Die Plantarflexion ist der Kennmuskel-Check für S1. Eine leichte Schwäche merkst du im Liegen kaum, darum gehört der einbeinige Zehenstand dazu. Eine deutliche Lähmung wäre ein Grund, sofort ärztlich abklären zu lassen.',
    },
    {
      id: 'asr', name: 'Achillessehnenreflex', value: 'useful',
      game: { type: 'hold', pose: 'liegt', grips: ['knie', 'schienbein', 'achilles', 'fussrand'], correct: ['achilles'], direction: null, action: 'Reflex auslösen', give: 0, hint: 'Der Fuß ist leicht vorgespannt. Wo klopfst du mit dem Reflexhammer?' },
      finding: 'Rechts deutlich schwächer als links.',
      meaning: 'Der Achillessehnenreflex gehört zu S1. Entscheidend ist der Unterschied zwischen den Seiten.',
    },
    {
      id: 'sens', name: 'Sensibilität am Fuß', value: 'useful',
      game: { type: 'hold', pose: 'liegt', grips: ['knie', 'schienbein', 'grosszeh', 'fussrand'], correct: ['fussrand'], direction: null, action: 'Bestreichen', give: 0, hint: 'Bestreiche das Gebiet, das zu S1 gehört, und vergleiche mit links.' },
      finding: 'Miriam spürt jede Berührung. Am äußeren Fußrand kribbelt es dabei.',
      meaning: 'Der äußere Fußrand passt zu S1, Fußrücken und Großzehe eher zu L5. Taub ist nichts.',
    },
    {
      id: 'l5', name: 'Kraft der Großzehenhebung', value: 'useful',
      game: { type: 'hold', pose: 'liegt', grips: ['knie', 'grosszeh', 'fussrand', 'ferse'], correct: ['grosszeh'], direction: 'right', give: 3, hint: 'Miriam zieht die Großzehe zum Kopf. Drücke sie nach unten, im Bild nach rechts.' },
      finding: 'Kräftig und seitengleich.',
      meaning: 'Die Großzehenhebung prüft L5. Ist sie normal, passt das besser zu S1 als zu L5.',
    },
    {
      id: 'slrx', name: 'Gekreuzter Lasègue-Test', value: 'useful',
      game: { type: 'watch', motion: 'slrx', range: 80, reactsAt: null, hint: 'Hebe jetzt das linke, gesunde Bein gestreckt an. Bewege bis zum Ende oder bis Miriam reagiert.' },
      finding: 'Bis 80 Grad kommt kein Schmerz im rechten Bein.',
      meaning: 'Schmerzt dabei das kranke Bein, spricht das stark für einen Vorfall. Bleibt es ruhig, sagt das wenig: Bei den meisten Vorfällen ist dieser Test negativ.',
    },
    {
      id: 'huefte', name: 'Hüftbeugung mit gebeugtem Knie', value: 'useful',
      game: { type: 'watch', motion: 'hueft', range: 110, reactsAt: null, hint: 'Beuge Hüfte und Knie rechts zusammen. Bewege bis zum Ende oder bis Miriam reagiert.' },
      finding: 'Bis 110 Grad frei. Der Beinschmerz kommt nicht.',
      meaning: 'Mit gebeugtem Knie ist der Nerv entspannt. Dass jetzt nichts schießt, passt zum Lasègue-Befund und spricht gegen ein Problem in der Hüfte.',
    },
    {
      id: 'thomas', name: 'Thomas-Handgriff', value: 'irrelevant',
      game: { type: 'watch', motion: 'hueftx', range: 110, reactsAt: null, hint: 'Beuge die linke Hüfte maximal und schau, ob das rechte Bein liegen bleibt.' },
      finding: 'Das rechte Bein bleibt liegen. Unauffällig.',
      meaning: 'Der Handgriff zeigt eine Beugekontraktur der Hüfte. Danach fragt hier nichts: Miriams Schmerz zieht hinten bis in den Fuß.',
    },
    {
      id: 'schublade', name: 'Schubladentest am Sprunggelenk', value: 'irrelevant',
      game: { type: 'hold', pose: 'liegt', grips: ['knie', 'schienbein', 'ferse', 'grosszeh'], correct: ['schienbein', 'ferse'], direction: 'up', give: 3, hint: 'Unterschenkel fixieren und die Ferse nach ventral ziehen, im Bild nach oben.' },
      finding: 'Stabil und schmerzfrei.',
      meaning: 'Der Test prüft die Bänder nach einem Umknicken. Miriam ist nicht umgeknickt, das Kribbeln am Fuß kommt von weiter oben.',
    },
  ],
  decision: 'behandeln',
  decisionFeedback: {
    behandeln: 'Sehe ich auch so. Blase, Darm und Gefühl im Schritt sind normal, die Kraft ist da. Du kannst anfangen. Miriam muss aber wissen, bei welchen Zeichen sie sofort in die Notaufnahme geht.',
    abklaeren: 'Im Moment spricht nichts Dringendes dafür: keine Lähmung, keine Red Flags, erst zehn Tage. Fang an und prüfe Kraft und Gefühl jedes Mal neu. Bleibt der Beinschmerz trotz Therapie stark, schicken wir sie weiter.',
    notfall: 'Der Rettungsdienst ist hier nicht nötig. Aber gut, dass du daran denkst: Probleme mit der Blase, Taubheit im Schritt oder eine schnell zunehmende Lähmung wären ein Notfall.',
  },
  plea: 'Und? Kommt da was raus, was nicht raus soll?',
  correction: 'Selbst behandeln',
  report: {
    button: 'Lena nach dem MRT fragen',
    title: 'Braucht Miriam ein MRT?',
    text: 'Heute nicht. Ohne Red Flags und ohne Lähmung ändert das Bild nichts an den ersten Schritten. Bleibt der Beinschmerz trotz Therapie, wird es sinnvoll. Die deutschen Leitlinien nennen dafür verschiedene Zeitpunkte, von zwei bis acht Wochen.',
  },
  phases: [
    {
      title: 'Erster Termin',
      skip: 'WOCHEN',
      situation: 'Miriam steht schief im Raum. "Soll ich mich jetzt hinlegen, bis es vorbei ist?"',
      options: [
        { id: 'a', correct: false, label: 'Zwei Wochen Bettruhe verordnen, damit sich alles beruhigt', feedback: 'Kurz entlasten ist in Ordnung. Mehr als vier Tage Bettruhe werden nicht empfohlen, lange Schonung soll vermieden werden.' },
        { id: 'b', correct: true, label: 'Erklären, aktiv im Alltag bleiben, schmerzarme Bewegungen und kurze Wege', feedback: 'Genau. Aufklären, Bewegung in erträglichen Portionen und normaler Alltag, soweit es geht. Dazu die Warnzeichen, bei denen sie sofort in die Klinik muss.' },
        { id: 'c', correct: false, label: 'Den Wirbel mit einem schnellen Impuls einrenken', feedback: 'Eine Manipulation am betroffenen Segment ist bei akutem Beinschmerz aus der Nervenwurzel kontraindiziert. Außerdem dürfen Manipulationen an der Wirbelsäule nur Ärzte machen.' },
      ],
      load: [16, 42], loadLabel: 'Belastung durch Gehen und Übungen',
      low: 'Zu wenig. Wer nur liegt, verliert Kraft und Vertrauen in den Rücken.',
      ok: 'Passt. Im Rücken zieht es etwas, im Bein bleibt es ruhig.',
      high: 'Zu viel. Der Schmerz schießt wieder bis in den Fuß und bleibt da. Geh einen Schritt zurück.',
      outcome: 'Miriam geht jeden Tag kleine Runden. Das Bein meldet sich seltener, sie steht wieder gerade.',
      tissue: 'abbau',
    },
    {
      title: 'Fünfte Woche',
      skip: 'WOCHEN',
      situation: 'Das Kribbeln ist fast weg, Kraft und Reflex sind besser. "Kannst du nicht einfach weiter massieren? Das ist so schön."',
      options: [
        { id: 'a', correct: true, label: 'Rumpf und Beine kräftigen, Hüftbeuge mit leichter Last üben', feedback: 'Richtig. Jetzt kommt Last dazu. Hüftbeuge und Aufheben braucht Miriam im Kindergarten jeden Tag.' },
        { id: 'b', correct: false, label: 'Ab jetzt nur noch Massage und Wärme', feedback: 'Das darf angenehm sein, aber nur zusammen mit Übungen. Allein macht es Miriam nicht belastbarer.' },
        { id: 'c', correct: false, label: 'Alles Bücken verbieten, damit die Bandscheibe heil bleibt', feedback: 'Bücken lässt sich mit zwanzig Kindern nicht verbieten. Verbote machen Angst, Üben macht sicher.' },
      ],
      load: [42, 66], loadLabel: 'Trainingslast',
      low: 'Zu wenig. Ein Kindergartenkind wiegt mehr.',
      ok: 'Passt. Die Muskeln arbeiten, das Bein bleibt auch am nächsten Tag ruhig.',
      high: 'Zu viel auf einmal. Der Beinschmerz kommt am Abend zurück. Einen Schritt runter.',
      outcome: 'Miriam hebt im Alltag wieder, ohne nachzudenken. Der Beinschmerz ist weg.',
      tissue: 'kleiner',
    },
    {
      title: 'Zwölfte Woche',
      skip: 'WOCHEN',
      situation: 'Im Alltag ist alles gut. Miriam schaut zur Plattform. "Hundert Kilo sind auch nur fünf Kinder."',
      options: [
        { id: 'a', correct: false, label: 'Nie wieder Kreuzheben, das ist zu gefährlich', feedback: 'Dafür gibt es keinen Beleg. Verbieten nimmt Miriam ihr Ziel und das Training, das ihr hilft.' },
        { id: 'b', correct: false, label: 'Ja, zwölf Wochen sind um, also volle Last', feedback: 'Zeit allein sagt nichts über die Belastbarkeit. Der Sprung auf die Bestleistung war schon einmal das Problem.' },
        { id: 'c', correct: true, label: 'Kreuzheben Schritt für Schritt steigern und die Reaktion beobachten', feedback: 'So geht es. Leicht anfangen, sauber heben und nur steigern, wenn das Bein ruhig bleibt und Kraft und Gefühl normal sind.' },
      ],
      load: [66, 88], loadLabel: 'Last beim Kreuzheben',
      low: 'Zu wenig. So bleibt der Sprung bis zu ihrem Ziel zu groß.',
      ok: 'Passt. Sauberer Satz, zwei Wiederholungen hätte sie noch geschafft, das Bein bleibt ruhig.',
      high: 'Zu viel auf einmal. Genau so ging es damals los. Steigere in kleinen Schritten.',
      outcome: 'Miriam hebt wieder und schreibt ihre Gewichte jetzt auf. Die Kinder zählen mit.',
      tissue: 'ruhig',
    },
  ],
  takeaway: {
    title: 'Erst Cauda ausschließen, dann bewegen',
    text: 'Zieht der Schmerz bis in den Fuß, frag nach Blase, Darm und Gefühl im Schritt und prüfe Kraft, Reflex und Sensibilität. Ist das in Ordnung, hilft aktive Therapie. Die meisten bessern sich ohne Operation.',
  },
  testAdvice: 'Vier Tests waren möglich. Bei Beinschmerz aus dem Rücken gehören Kraft, Reflex und Sensibilität zusammen. Der Lasègue-Test allein zeigt dir nicht, ob der Nerv schon Funktion verliert.',
  checks: {
    'q:cauda': {
      question: 'Ein Mann (45) hat seit gestern Schmerzen in beiden Beinen. Er merkt nicht mehr, wann die Blase voll ist, und der Schritt ist taub. Was machst du?',
      options: [
        { correct: false, label: 'Lasègue-Test auf beiden Seiten', feedback: 'Kein Test darf hier Zeit kosten. Ein unauffälliger Test schließt ein Cauda-equina-Syndrom auch nicht aus.' },
        { correct: true, label: 'Sofort als Notfall in die Klinik bringen lassen', feedback: 'Genau. Verdacht auf Cauda-equina-Syndrom. Er braucht so schnell wie möglich ein MRT, denn oft muss operiert werden.' },
        { correct: false, label: 'Termin beim Hausarzt in den nächsten Tagen', feedback: 'Zu spät. Schäden an Blase und Darm können bleiben.' },
      ],
    },
    'q:kraft': {
      question: 'Bei einer Patientin mit Beinschmerz war die Kraft letzte Woche normal. Heute hängt der Fuß beim Gehen, sie kann ihn kaum heben. Was jetzt?',
      options: [
        { correct: false, label: 'Fußheber kräftigen und in einer Woche schauen', feedback: 'Eine Lähmung, die zunimmt, kannst du nicht wegtrainieren. Du verlierst wichtige Zeit.' },
        { correct: false, label: 'Weiter wie geplant, der Schmerz ist ja besser', feedback: 'Vorsicht: Weniger Schmerz bei mehr Lähmung ist kein gutes Zeichen.' },
        { correct: true, label: 'Noch heute ärztlich abklären lassen', feedback: 'Richtig. Eine schwere oder zunehmende Lähmung kann ein Grund für eine Operation sein.' },
      ],
    },
    'q:allgemein': {
      question: 'Eine Frau (66) hatte Brustkrebs. Seit Wochen hat sie Rückenschmerzen, die auch nachts und in Ruhe zunehmen. Dein erster Schritt?',
      options: [
        { correct: true, label: 'Ärztlich abklären lassen, bevor du behandelst', feedback: 'Ja. Krebs in der Vorgeschichte und zunehmender Ruheschmerz sind Red Flags. Es kann eine Metastase sein.' },
        { correct: false, label: 'Rückentraining mit leichter Last', feedback: 'Erst muss klar sein, ob die Wirbelsäule stabil ist.' },
        { correct: false, label: 'Wärme und abwarten', feedback: 'Bei diesen Warnzeichen darfst du nicht abwarten.' },
      ],
    },
    'hyp': {
      question: 'Der Schmerz zieht außen am Unterschenkel über den Fußrücken zur Großzehe. Die Großzehenhebung ist schwach, der Achillessehnenreflex normal. Welche Wurzel?',
      options: [
        { correct: false, label: 'S1', feedback: 'Bei S1 wären eher Achillessehnenreflex, Plantarflexion und der äußere Fußrand betroffen.' },
        { correct: true, label: 'L5', feedback: 'Genau. Großzehe und Fußrücken gehören zu L5.' },
        { correct: false, label: 'Gar keine, das ist nur der Rücken', feedback: 'Eine Schwäche in einem klaren Muster spricht für eine Nervenwurzel.' },
      ],
    },
    'q:beginn': {
      question: 'Jemand sagt: "Der Rücken geht, aber das Bein bringt mich um." Woran denkst du zuerst?',
      options: [
        { correct: true, label: 'An eine gereizte Nervenwurzel', feedback: 'Ja. Stärkerer Beinschmerz als Rückenschmerz ist dafür typisch. Jetzt prüfst du Kraft, Reflex und Sensibilität.' },
        { correct: false, label: 'An einen Muskelkater im Rücken', feedback: 'Der sitzt im Rücken und zieht nicht bis in den Fuß.' },
        { correct: false, label: 'An einen verkürzten Hüftbeuger', feedback: 'Der erklärt keinen starken Schmerz im Bein.' },
      ],
    },
    'q:verlauf': {
      question: 'Welcher Verlauf passt am besten zu S1?',
      options: [
        { correct: false, label: 'Vorn am Oberschenkel bis zum Knie', feedback: 'Das passt eher zu höheren Wurzeln wie L3 oder L4.' },
        { correct: false, label: 'Über den Fußrücken zur Großzehe', feedback: 'Das ist typisch für L5.' },
        { correct: true, label: 'Hinten über die Wade zum äußeren Fußrand', feedback: 'Richtig, bis zur kleinen Zehe.' },
      ],
    },
    'q:kribbeln': {
      question: 'Eine Patientin beschreibt Kribbeln am äußeren Fußrand. Was prüfst du als Nächstes?',
      options: [
        { correct: false, label: 'Nur, ob der Schuh drückt', feedback: 'Kann man fragen. Mit Rückenschmerz dazu gehört aber die Neurologie geprüft.' },
        { correct: true, label: 'Kraft, Reflex und Sensibilität im Seitenvergleich', feedback: 'Genau. So siehst du, ob die Nervenwurzel an Funktion verliert.' },
        { correct: false, label: 'Die Bänder am Sprunggelenk', feedback: 'Ohne Umknicken gibt es dafür keinen Grund.' },
      ],
    },
    'q:husten': {
      question: 'Sitzen schießt ins Bein, Gehen ist besser. Was machst du mit dieser Information?',
      options: [
        { correct: true, label: 'Sitzen in kurze Portionen teilen, mit kleinen Runden zu Fuß', feedback: 'Genau. Die Antwort zeigt dir, wie die ersten Tage aussehen können.' },
        { correct: false, label: 'Nichts, das ist bei allen gleich', feedback: 'Nein, das ist verschieden. Deshalb fragst du nach.' },
        { correct: false, label: 'Gehen verbieten, damit nichts schlimmer wird', feedback: 'Gerade das Gehen tut ihr gut.' },
      ],
    },
    't:slr': {
      question: 'Beim Anheben des gestreckten Beins zieht es nur hinten im Oberschenkel, auf beiden Seiten gleich. Ist der Lasègue-Test positiv?',
      options: [
        { correct: false, label: 'Ja, jedes Ziehen zählt', feedback: 'Dann wäre er bei fast allen positiv.' },
        { correct: false, label: 'Ja, aber nur ab 80 Grad', feedback: 'Auf die Art des Schmerzes kommt es an, nicht nur auf den Winkel.' },
        { correct: true, label: 'Nein, das ist eher Dehnung der Hamstrings', feedback: 'Richtig. Gesucht ist der bekannte Schmerz, der ins Bein ausstrahlt.' },
      ],
    },
    't:psf': {
      question: 'Wie findest du eine leichte Schwäche der Plantarflexion am sichersten?',
      options: [
        { correct: false, label: 'Mit der Hand dagegen drücken, im Liegen', feedback: 'Die Wade ist so stark, dass du eine leichte Schwäche dabei leicht übersiehst.' },
        { correct: true, label: 'Mit dem einbeinigen Zehenstand im Seitenvergleich', feedback: 'Genau. Da muss die Wade das ganze Körpergewicht heben.' },
        { correct: false, label: 'Mit dem Fersengang', feedback: 'Der prüft die Fußheber.' },
      ],
    },
    't:thomas': {
      question: 'Was zeigt dir der Thomas-Handgriff?',
      options: [
        { correct: true, label: 'Eine Beugekontraktur der Hüfte', feedback: 'Ja. Das Bein auf der Liege hebt sich, wenn die Gegenseite maximal gebeugt wird.' },
        { correct: false, label: 'Eine gereizte Nervenwurzel', feedback: 'Dafür nimmst du den Lasègue-Test.' },
        { correct: false, label: 'Einen Kreuzbandriss', feedback: 'Dafür ist der Lachman-Test gedacht.' },
      ],
    },
    't:schublade': {
      question: 'Wann hilft dir der Schubladentest am Sprunggelenk?',
      options: [
        { correct: false, label: 'Bei Kribbeln im Fuß nach Rückenschmerzen', feedback: 'Da suchst du an der Nervenwurzel.' },
        { correct: false, label: 'Bei Wadenkrämpfen in der Nacht', feedback: 'Mit den Bändern hat das nichts zu tun.' },
        { correct: true, label: 'Nach dem Umknicken, wenn du an die Außenbänder denkst', feedback: 'Genau. Er prüft vor allem das vordere Außenband.' },
      ],
    },
    'auswahl': {
      question: 'Was gehört bei Beinschmerz aus dem Rücken zur neurologischen Prüfung?',
      options: [
        { correct: false, label: 'Nur der Lasègue-Test', feedback: 'Er zeigt eine Reizung, aber nicht, ob der Nerv Funktion verliert.' },
        { correct: true, label: 'Kraft, Reflexe und Sensibilität', feedback: 'Richtig. Und zwar bei jedem Termin neu, damit du eine Verschlechterung merkst.' },
        { correct: false, label: 'Nur Reflexe, der Rest ist ungenau', feedback: 'Eine Lähmung würdest du so übersehen, und die ist am wichtigsten.' },
      ],
    },
    'dec': {
      question: 'Beinschmerz seit einer Woche, keine Lähmung, Blase und Darm normal, keine anderen Red Flags. Was ist richtig?',
      options: [
        { correct: false, label: 'Sofort operieren lassen', feedback: 'Eine Operation kommt bei schwerer Lähmung, Cauda-equina-Syndrom oder lange starkem Schmerz infrage.' },
        { correct: false, label: 'Erst ein MRT, vorher keine Therapie', feedback: 'Ohne Warnzeichen ändert das Bild am Anfang nichts an den ersten Schritten.' },
        { correct: true, label: 'Konservativ beginnen und die Neurologie immer wieder prüfen', feedback: 'Genau. Bei den meisten wird es ohne Operation besser.' },
      ],
    },
    'p:0': {
      question: 'Dein Patient mit frischem Beinschmerz fragt nach Bettruhe. Was sagst du?',
      options: [
        { correct: true, label: 'Kurz entlasten ist okay, dann wieder normal bewegen, soweit es geht', feedback: 'Ja. Mehr als vier Tage im Bett werden nicht empfohlen.' },
        { correct: false, label: 'Mindestens zwei Wochen liegen', feedback: 'Lange Schonung soll vermieden werden.' },
        { correct: false, label: 'Sofort wieder schwer trainieren', feedback: 'Sport mit voller Belastung ist in der akuten Phase noch nicht dran.' },
      ],
    },
    'p:1': {
      question: 'Wie passt Massage in die Therapie bei Beinschmerz aus dem Rücken?',
      options: [
        { correct: false, label: 'Sie ersetzt die Übungen', feedback: 'Allein macht sie niemanden belastbarer.' },
        { correct: false, label: 'Sie drückt den Vorfall zurück', feedback: 'Das kann keine Hand. Der Körper baut einen Teil des Gewebes selbst ab.' },
        { correct: true, label: 'Höchstens als Ergänzung zu einem aktiven Programm', feedback: 'Richtig. Der Kern bleiben Übungen und Alltag.' },
      ],
    },
    'p:2': {
      question: 'Woran machst du fest, ob Miriam beim Kreuzheben steigern kann?',
      options: [
        { correct: false, label: 'Am MRT: Der Vorfall muss ganz weg sein', feedback: 'Bild und Beschwerden passen oft nicht zusammen. Entscheidend ist, was sie verträgt.' },
        { correct: true, label: 'An ruhigem Bein, normaler Kraft und der Reaktion auf die letzte Last', feedback: 'Genau. Feste Zeitpläne dafür sind nicht belegt, darum schaust du auf Kriterien.' },
        { correct: false, label: 'Am Kalender: Nach zwölf Wochen ist alles erlaubt', feedback: 'Zeit allein sagt nichts über die Belastbarkeit.' },
      ],
    },
    'bonus': {
      question: 'Ein Umzugshelfer (38) hat seit fünf Tagen Schmerzen vom Po bis zur Wade. Was klärst du, bevor du irgendetwas behandelst?',
      options: [
        { correct: true, label: 'Blase, Darm, Gefühl im Schritt und die Kraft in den Beinen', feedback: 'Ja. Anderer Beruf, gleiche Regel: erst Notfall und Lähmung ausschließen, dann bewegen.' },
        { correct: false, label: 'Wie schwer der Umzugskarton war', feedback: 'Interessant, aber nicht das Wichtigste.' },
        { correct: false, label: 'Ob er schon ein MRT hat', feedback: 'Am Anfang brauchst du ohne Warnzeichen kein Bild.' },
      ],
    },
  },
  lessons: [
    'Ein Vorfall kann von selbst kleiner werden. In einer Übersichtsarbeit war das bei rund zwei von drei Betroffenen so. Fresszellen und neue Gefäße helfen beim Abbau. Bei Miriam wissen wir ohne Bild nicht sicher, wie es innen aussieht.',
    'Wie schnell man nach einem Vorfall wieder schwer heben darf, ist nicht gut untersucht. Die Steigerung im Spiel ist fachliche Überlegung, kein Fahrplan aus einer Leitlinie.',
    'Sag jedem mit Beinschmerz aus dem Rücken, wann es ein Notfall ist: Probleme mit Blase oder Darm, Taubheit im Schritt, Schmerz in beiden Beinen oder eine zunehmende Lähmung.',
    'Normalerweise behandelst du auf ärztliche Verordnung. Im Spiel erlaubt dir die sektorale Heilpraktikererlaubnis (Physiotherapie), Miriam direkt anzusehen.',
  ],
  sources: [
    { text: 'S2k-Leitlinie 033-048 (2021): Bandscheibenvorfall mit radikulärer Symptomatik. Gültigkeit abgelaufen', url: 'https://eurocom-info.de/wp-content/uploads/2024/09/033-048l_S2k_Konservative-operative_rehabilitative-Versorgung-Bandscheibenvorfall-radikulae_2021-06_01.pdf' },
    { text: 'S2k-Leitlinie 030-058 (2018): Lumbale Radikulopathie, DGN. Gültigkeit abgelaufen', url: 'https://www.uniklinikum-dresden.de/de/das-klinikum/universitaetscentren/usc/termine-aktuelles/030058l_S2k_Lumbale_Radikulopathie_201804.pdf' },
    { text: 'NICE NG59: Low back pain and sciatica, Empfehlungen', url: 'https://www.nice.org.uk/guidance/ng59/chapter/Recommendations' },
    { text: 'GIRFT 2023: Pathway bei Verdacht auf Cauda-equina-Syndrom', url: 'https://spinal.co.uk/wp-content/uploads/2023/08/National-Suspected-Cauda-Equina-Pathway-February-2023-FINAL-V1-1.pdf' },
    { text: 'van der Windt et al. 2010: Körperliche Tests bei Bandscheibenvorfall, Cochrane', url: 'https://pubmed.ncbi.nlm.nih.gov/20166095/' },
    { text: 'Zhong et al. 2017: Spontane Rückbildung, Metaanalyse', url: 'https://pubmed.ncbi.nlm.nih.gov/28072796/' },
  ],
};
