import type { CaseDef } from '../core/types';

export const cauda: CaseDef = {
  id: 'cauda',
  title: 'Beide Beine wie Pudding',
  reviewed: false,
  patient: { name: 'Ulla Brandt', age: 58, job: 'Postbotin' },
  part: ['Der Rücken', 'dem Rücken'],
  opening:
    'Ich hab seit Wochen Rücken, das kenne ich schon. Aber seit gestern sind beide Beine wie Pudding. Kannst du mich kurz einrenken? Um drei muss ich wieder Pakete fahren.',
  maxQuestions: 7,
  questions: [
    {
      id: 'verlauf', kind: 'key', mood: 'denkt',
      label: 'Was ist seit gestern anders als sonst?',
      answer: 'Gestern hab ich ein Paket mit Katzenstreu gehoben. Vorher zog es nur rechts ins Bein, seitdem in beide.',
      why: 'Eine plötzliche Änderung bei alten Beschwerden ist immer verdächtig. Wird aus einseitigem Beinschmerz beidseitiger, ist das ein Warnzeichen für die Cauda equina.',
    },
    {
      id: 'wo', kind: 'key', mood: 'schmerz',
      label: 'Wie weit zieht es in die Beine?',
      answer: 'Hinten runter bis in die Füße, links wie rechts. Als hätte jemand beide Kabel vertauscht.',
      why: 'Schmerz in beiden Beinen heißt: Es ist nicht nur eine einzelne Nervenwurzel betroffen. Dann musst du sofort nach Blase und Gefühl im Schritt fragen.',
    },
    {
      id: 'wann', kind: 'key', mood: 'denkt',
      label: 'Seit wann genau, und wird es schlimmer?',
      answer: 'Gestern Abend ging es los. Heute Morgen war es schon mehr, und jetzt noch mal mehr.',
      why: 'Beginn und Tempo sind für die Klinik wichtig. Je früher eine Cauda equina entlastet wird, desto besser sind die Aussichten.',
    },
    {
      id: 'vorher', kind: 'key', mood: 'neutral',
      label: 'Ist an deinem Rücken schon etwas bekannt?',
      answer: 'Im Herbst war ich in der Röhre. Da wäre unten was rausgerutscht, haben sie gesagt. Wurde dann aber besser.',
      why: 'Ein bekannter Vorfall kann größer werden. Das gehört in die Übergabe an den Rettungsdienst.',
    },
    {
      id: 'blase', kind: 'redflag', alarm: true, mood: 'sorge',
      label: 'Klappt das Wasserlassen wie immer?',
      answer: 'Komisch, dass du fragst. Seit heute Morgen kommt nichts, ich sitze da und warte. Ich dachte, ich hab zu wenig getrunken.',
      why: 'Probleme beim Wasserlassen sind bei Rückenschmerz ein Notfallzeichen. Viele erzählen das nicht von selbst, weil sie keinen Zusammenhang sehen.',
    },
    {
      id: 'schritt', kind: 'redflag', alarm: true, mood: 'sorge',
      label: 'Spürst du dich im Schritt und beim Abwischen normal?',
      answer: 'Jetzt wo du es sagst: nein. Da ist alles wie Watte. Als würde ich auf einem Kissen sitzen, das keiner hingelegt hat.',
      why: 'Taubheit an Po, Damm und Innenseite der Oberschenkel heißt Reithosenanästhesie. Sie ist ein Leitzeichen für das Cauda-equina-Syndrom.',
    },
    {
      id: 'kraft', kind: 'redflag', alarm: true, mood: 'sorge',
      label: 'Sacken dir die Beine weg?',
      answer: 'Ja, auf der Treppe vorhin gleich zweimal. Links und rechts. Ich hab mich am Geländer festgehalten.',
      why: 'Eine zunehmende Schwäche in beiden Beinen ist ein Notfall. Sie zeigt, dass mehrere Nervenwurzeln gleichzeitig ausfallen.',
    },
    { id: 'schlaf', kind: 'neutral', mood: 'neutral', label: 'Wie hast du geschlafen?', answer: 'Schlecht. Die Beine haben die ganze Nacht gebrummt.' },
    { id: 'medis', kind: 'neutral', mood: 'neutral', label: 'Nimmst du Medikamente?', answer: 'Heute früh zwei Schmerztabletten. Die merke ich gar nicht.' },
    { id: 'beruf', kind: 'neutral', mood: 'froh', label: 'Wie sieht dein Arbeitstag aus?', answer: 'Zweihundert Pakete, vier Hunde, kein Aufzug. Und alle bestellen Hanteln.' },
    { id: 'sport', kind: 'neutral', mood: 'neutral', label: 'Was trainierst du hier?', answer: 'Dienstags Rückenkurs. Heute wollte ich nur mal kurz an die Dehnbank.' },
    { id: 'ziel', kind: 'neutral', mood: 'froh', label: 'Was möchtest du wieder können?', answer: 'Um drei im Auto sitzen. Die Leute warten doch auf ihre Pakete.' },
  ],
  hypotheses: [
    { id: 'cauda', label: 'Cauda-equina-Syndrom', why: 'Dafür sprechen das gestörte Wasserlassen, die Taubheit im Schritt, der Schmerz in beiden Beinen und die zunehmende Schwäche.' },
    { id: 'bsv', label: 'Bandscheibenvorfall mit Reizung einer einzelnen Nervenwurzel', why: 'Eine einzelne Wurzel macht Beschwerden in einem Bein und in einem klaren Gebiet. Sie erklärt weder die Blase noch die Taubheit im Schritt.' },
    { id: 'hwi', label: 'Harnwegsinfekt', why: 'Er erklärt höchstens die Blase, meist mit Brennen und häufigem Drang. Taubheit im Schritt und schwache Beine macht er nicht.' },
    { id: 'stenose', label: 'Enger Wirbelkanal mit Beinschmerz beim Gehen', why: 'Dabei kommen die Beschwerden typisch beim Gehen und bessern sich beim Sitzen oder Vorbeugen. Bei Ulla ist es seit gestern neu und nimmt auch in Ruhe zu.' },
    { id: 'nsk', label: 'Nicht-spezifischer Kreuzschmerz', why: 'Er bleibt meist im Rücken und macht keine Ausfälle an Blase, Gefühl oder Kraft.' },
  ],
  correctHypothesis: 'cauda',
  maxTests: 4,
  tests: [
    {
      id: 'psf', name: 'Kraft der Plantarflexion', value: 'useful',
      game: { type: 'hold', pose: 'liegt', grips: ['knie', 'schienbein', 'fuss', 'ferse'], correct: ['schienbein', 'fuss'], direction: 'left', give: 13, hint: 'Unterschenkel fixieren. Ulla drückt den Fuß nach unten, du drückst am Vorfuß Richtung Kopf dagegen.' },
      finding: 'Deutlich schwach, links wie rechts. Der Fuß gibt sofort nach.',
      meaning: 'Schwäche auf beiden Seiten passt nicht zu einer einzelnen Nervenwurzel. Das reicht, um nicht weiter zu testen.',
    },
    {
      id: 'l5', name: 'Kraft der Großzehenhebung', value: 'useful',
      game: { type: 'hold', pose: 'liegt', grips: ['knie', 'grosszeh', 'fussrand', 'ferse'], correct: ['grosszeh'], direction: 'right', give: 12, hint: 'Ulla zieht die Großzehe zum Kopf. Drücke sie nach unten, im Bild nach rechts.' },
      finding: 'Auf beiden Seiten schwach.',
      meaning: 'Auch L5 ist betroffen, und wieder beidseits. Mehrere Wurzeln fallen gleichzeitig aus.',
    },
    {
      id: 'asr', name: 'Achillessehnenreflex', value: 'useful',
      game: { type: 'hold', pose: 'liegt', grips: ['knie', 'schienbein', 'achilles', 'fussrand'], correct: ['achilles'], direction: null, action: 'Reflex auslösen', give: 0, hint: 'Der Fuß ist leicht vorgespannt. Wo klopfst du mit dem Reflexhammer?' },
      finding: 'Beide Reflexe fehlen.',
      meaning: 'Fehlt ein Reflex auf beiden Seiten, vergleichst du nicht mehr rechts mit links. Hier zählt der ganze Eindruck, und der ist ein Notfall.',
    },
    {
      id: 'sens', name: 'Sensibilität am Fuß', value: 'useful',
      game: { type: 'hold', pose: 'liegt', grips: ['knie', 'schienbein', 'grosszeh', 'fussrand'], correct: ['fussrand'], direction: null, action: 'Bestreichen', give: 0, hint: 'Bestreiche den äußeren Fußrand auf beiden Seiten.' },
      finding: 'An beiden Füßen pelzig.',
      meaning: 'Wichtiger als der Fuß ist hier das Gefühl im Schritt. Danach fragst du. Die Untersuchung dort gehört in die Klinik.',
    },
    {
      id: 'slr', name: 'Lasègue-Test rechts', value: 'useful',
      game: { type: 'watch', motion: 'slr', range: 90, reactsAt: 30, hint: 'Knie gestreckt lassen und das rechte Bein langsam anheben. Lass los, sobald Ulla reagiert.' },
      finding: 'Schon bei 30 Grad zieht es bis in den Fuß.',
      meaning: 'Der Test zeigt eine Reizung, aber nicht, wie dringend es ist. Auch ein unauffälliger Test würde ein Cauda-equina-Syndrom nicht ausschließen.',
    },
    {
      id: 'huefte', name: 'Hüftbeugung mit gebeugtem Knie', value: 'irrelevant',
      game: { type: 'watch', motion: 'hueft', range: 110, reactsAt: null, hint: 'Beuge Hüfte und Knie rechts zusammen. Bewege bis zum Ende oder bis Ulla reagiert.' },
      finding: 'Frei. Das hat eine Minute gekostet.',
      meaning: 'Die Hüfte erklärt weder die Blase noch die Taubheit. Bei einem Notfallverdacht ist jeder Test, der nichts ändert, verlorene Zeit.',
    },
    {
      id: 'thomas', name: 'Thomas-Handgriff', value: 'irrelevant',
      game: { type: 'watch', motion: 'hueftx', range: 110, reactsAt: null, hint: 'Beuge die linke Hüfte maximal und schau, ob das rechte Bein liegen bleibt.' },
      finding: 'Unauffällig. Das hat eine Minute gekostet.',
      meaning: 'Ein verkürzter Hüftbeuger ist heute egal. Der Handgriff ändert nichts an deiner Entscheidung.',
    },
    {
      id: 'schublade', name: 'Schubladentest am Sprunggelenk', value: 'irrelevant',
      game: { type: 'hold', pose: 'liegt', grips: ['knie', 'schienbein', 'ferse', 'grosszeh'], correct: ['schienbein', 'ferse'], direction: 'up', give: 3, hint: 'Unterschenkel fixieren und die Ferse nach ventral ziehen, im Bild nach oben.' },
      finding: 'Stabil. Das hat eine Minute gekostet.',
      meaning: 'Ulla knickt weg, weil die Kraft fehlt, nicht weil die Bänder locker sind.',
    },
  ],
  decision: 'notfall',
  decisionFeedback: {
    notfall: 'Ja! Sofort. Wer beide Beine nicht mehr richtig spürt und Probleme an Blase oder Schritt hat, kann ein Cauda-equina-Syndrom haben. Ruf an, ich hole ihre Jacke.',
    abklaeren: 'Stopp, das kann nicht bis zu einem Termin warten! Sie kann nicht Wasser lassen, ist taub im Schritt und hat zwei schwache Beine. Sie muss sofort in eine Klinik mit MRT und Wirbelsäulenchirurgie.',
    behandeln: 'Stopp, fass den Rücken nicht an! Sie kann nicht Wasser lassen, ist taub im Schritt und hat zwei schwache Beine. Sie braucht sofort eine Klinik. Einrenken wäre hier gefährlich.',
  },
  plea: 'Also, knackst du mich jetzt kurz ein? Ich hab bis drei Zeit.',
  correction: 'Lena ruft die 112',
  report: {
    button: 'Den Anruf aus der Klinik annehmen',
    title: 'Was das MRT gezeigt hat',
    text: 'Ein großer Vorfall füllt fast den ganzen Wirbelkanal und drückt auf die Cauda equina. Ulla kommt noch heute in den OP. Die Kollegin aus der Klinik sagt: "Gut, dass jemand gefragt hat."',
  },
  phases: [
    {
      title: 'Der Anruf',
      skip: 'MINUTEN',
      situation: '"Notruf, wo genau ist der Notfall?" Ulla flüstert: "Mach da bloß kein Drama draus. Nur weil ich nicht pinkeln kann, untenrum alles taub ist und die Beine wegsacken."',
      options: [
        { id: 'a', correct: false, label: 'Adresse durchsagen und schnell auflegen, damit sie losfahren', feedback: 'Bleib dran. Die Leitstelle stellt noch Fragen, und sie beendet das Gespräch.' },
        { id: 'b', correct: true, label: 'Adresse nennen, Zeichen und Verdacht in einem Satz sagen, Fragen beantworten', feedback: 'Genau. "Verdacht auf Cauda-equina-Syndrom, kann seit heute Morgen kein Wasser lassen, taub im Schritt, beide Beine schwach." Dann führt die Leitstelle das Gespräch.' },
        { id: 'c', correct: false, label: 'Erst die ganze Krankengeschichte seit dem Herbst erzählen', feedback: 'Zuerst muss die Leitstelle wissen, wo du bist und was akut ist. Die Vorgeschichte kommt in die Übergabe.' },
      ],
      outcome: 'Der Rettungswagen ist unterwegs. Du bleibst bei Ulla.',
      tissue: 'druck',
    },
    {
      title: 'Bis der Rettungswagen da ist',
      skip: 'MINUTEN',
      situation: '"Ich hab Durst. Und ehrlich, ich kann doch schnell selber hinfahren. Das Postauto steht vor der Tür."',
      options: [
        { id: 'a', correct: true, label: 'Bei ihr bleiben, nichts essen und trinken lassen, ehrlich erklären, was passiert', feedback: 'Richtig. Vielleicht wird sie heute noch operiert, darum bleibt der Magen leer. Und wer versteht, warum es eilt, fährt nicht heimlich weg.' },
        { id: 'b', correct: false, label: 'Ein großes Glas Wasser und einen Müsliriegel holen', feedback: 'Nett gemeint. Aber falls sie heute operiert wird, sollte sie nüchtern sein.' },
        { id: 'c', correct: false, label: 'Sie selbst fahren lassen, das geht schneller', feedback: 'Mit Beinen, die wegsacken, darf sie nicht ans Steuer. Das ist gefährlich für alle.' },
      ],
      outcome: 'Ulla sitzt ruhig. Lena hält den Eingang frei und winkt den Wagen ein.',
      tissue: 'druck',
    },
    {
      title: 'Die Übergabe',
      skip: 'STUNDEN',
      situation: 'Zwei Leute in Rot stehen in der Tür: "Hallo! Was haben wir?" Du hast eine halbe Minute.',
      options: [
        { id: 'a', correct: false, label: '"Rücken. Sie wollte sich einrenken lassen."', feedback: 'So klingt es harmlos. Blase und Taubheit müssen zuerst kommen, sonst wartet sie in der Klinik zu lange.' },
        { id: 'b', correct: false, label: '"Lasègue rechts bei 30 Grad, der Rest steht in meiner Akte"', feedback: 'Ein Testwert ohne Zusammenhang hilft nicht. Und deine Akte liest unterwegs niemand.' },
        { id: 'c', correct: true, label: 'Geordnet: was jetzt ist, was vorher war, dein Verdacht, was sie braucht', feedback: 'So geht es. Das ist SBAR: Situation, Background, Assessment, Recommendation. Mit Uhrzeit: seit wann kein Wasserlassen, seit wann taub.' },
      ],
      outcome: 'Der Rettungsdienst meldet Ulla in der Klinik an. Dort wartet schon das MRT.',
      tissue: 'druck',
    },
  ],
  takeaway: {
    title: 'Blase, Schritt, beide Beine: sofort 112',
    text: 'Kann jemand mit Rückenschmerz nicht mehr normal Wasser lassen, ist im Schritt taub oder bekommt schwache Beine, dann testest du nicht weiter. Denk an ein Cauda-equina-Syndrom und lass sofort in eine Klinik bringen.',
  },
  testAdvice: 'Bei klaren Notfallzeichen brauchst du keinen Test. Eine kurze Prüfung der Kraft ist in Ordnung, alles andere kostet Zeit.',
  checks: {
    'q:blase': {
      question: 'Warum fragst du bei Rückenschmerz mit Beinschmerz immer nach dem Wasserlassen, auch wenn es unangenehm ist?',
      options: [
        { correct: false, label: 'Weil die Niere oft auch Rückenschmerzen macht', feedback: 'Das gibt es auch. Der dringendste Grund ist aber die Cauda equina.' },
        { correct: false, label: 'Nur, wenn jemand von selbst davon erzählt', feedback: 'Viele erzählen es nicht, weil sie keinen Zusammenhang sehen.' },
        { correct: true, label: 'Weil eine Störung ein Notfallzeichen ist und viele es nicht von selbst sagen', feedback: 'Genau. Frag direkt und erkläre kurz, warum du das wissen musst.' },
      ],
    },
    'q:schritt': {
      question: 'Was bedeutet Reithosenanästhesie?',
      options: [
        { correct: true, label: 'Taubheit an Po, Damm und Innenseite der Oberschenkel', feedback: 'Ja, dort, wo der Sattel beim Reiten wäre.' },
        { correct: false, label: 'Taubheit außen am ganzen Bein', feedback: 'Das passt eher zu einem Hautnerv oder zu einer einzelnen Wurzel.' },
        { correct: false, label: 'Eine Betäubung vor der Operation', feedback: 'Der Name führt in die Irre. Es ist ein Ausfallzeichen.' },
      ],
    },
    'q:kraft': {
      question: 'Ein Patient mit bekanntem Vorfall kommt zum dritten Termin. Heute sind beide Beine deutlich schwächer als am Montag. Was machst du?',
      options: [
        { correct: false, label: 'Trainingsgewicht senken und weitermachen', feedback: 'Eine schnell zunehmende Schwäche ist kein Trainingsproblem.' },
        { correct: true, label: 'Nach Blase und Schritt fragen und ihn sofort als Notfall einweisen lassen', feedback: 'Richtig. Zunehmende Schwäche auf beiden Seiten ist allein schon ein Notfall.' },
        { correct: false, label: 'Am Freitag noch einmal messen', feedback: 'Bis Freitag können Ausfälle bleiben.' },
      ],
    },
    'q:verlauf': {
      question: 'Bisher zog es nur ins rechte Bein, seit heute in beide. Was sagt dir das?',
      options: [
        { correct: false, label: 'Nichts, das wandert eben', feedback: 'Doch. Diese Änderung ist ein Warnzeichen.' },
        { correct: true, label: 'Das ist ein Warnzeichen, dass die Cauda equina betroffen sein kann', feedback: 'Genau. Frag sofort nach Blase, Darm und Gefühl im Schritt.' },
        { correct: false, label: 'Das ist gut, der Druck verteilt sich', feedback: 'Leider nein. Mehr Beschwerden auf beiden Seiten heißt mehr betroffene Nerven.' },
      ],
    },
    'q:wo': {
      question: 'Welches Muster passt zu einer einzelnen Nervenwurzel?',
      options: [
        { correct: true, label: 'Ein Bein, ein klares Gebiet, passender Kennmuskel und Reflex', feedback: 'Ja. Alles, was darüber hinausgeht, muss dich hellhörig machen.' },
        { correct: false, label: 'Beide Beine und die Blase', feedback: 'Das spricht für viele Wurzeln gleichzeitig, also für die Cauda equina.' },
        { correct: false, label: 'Schmerz nur im Rücken', feedback: 'Eine gereizte Wurzel macht sich meist im Bein bemerkbar.' },
      ],
    },
    'q:wann': {
      question: 'Warum gehört die genaue Uhrzeit des Beginns in deine Übergabe?',
      options: [
        { correct: false, label: 'Für die Abrechnung', feedback: 'Die ist gerade egal.' },
        { correct: false, label: 'Damit klar ist, wer schuld ist', feedback: 'Darum geht es nicht.' },
        { correct: true, label: 'Weil die Klinik damit einschätzt, wie dringend die Operation ist', feedback: 'Richtig. Die Entlastung soll so schnell wie möglich passieren.' },
      ],
    },
    'q:vorher': {
      question: 'Eine Patientin sagt: "Der Vorfall ist alt, das MRT war im Herbst." Heute ist sie im Schritt taub. Hilft dir das alte MRT?',
      options: [
        { correct: true, label: 'Nein, sie braucht heute ein neues', feedback: 'Genau. Ein Vorfall kann größer werden. Entscheidend sind die Zeichen von heute.' },
        { correct: false, label: 'Ja, dann ist alles schon abgeklärt', feedback: 'Abgeklärt war der Stand vom Herbst.' },
        { correct: false, label: 'Ja, wenn der Befund harmlos war', feedback: 'Auch dann nicht. Die Taubheit ist neu.' },
      ],
    },
    'hyp': {
      question: 'Welche Kombination spricht am stärksten für ein Cauda-equina-Syndrom?',
      options: [
        { correct: false, label: 'Schmerz in einem Bein und ein schwächerer Reflex', feedback: 'Das passt zu einer einzelnen Nervenwurzel.' },
        { correct: false, label: 'Beinschmerz beim Gehen, Besserung im Sitzen', feedback: 'Das spricht eher für einen engen Wirbelkanal.' },
        { correct: true, label: 'Taubheit im Schritt, gestörtes Wasserlassen, beide Beine betroffen', feedback: 'Ja. Schon eines dieser Zeichen reicht, um sofort zu handeln.' },
      ],
    },
    't:huefte': {
      question: 'Du hast einen klaren Notfallverdacht. Wann lohnt sich noch ein weiterer Test?',
      options: [
        { correct: false, label: 'Immer, eine vollständige Untersuchung ist Pflicht', feedback: 'Im Notfall nicht. Vollständig untersucht wird in der Klinik.' },
        { correct: true, label: 'Nur, wenn das Ergebnis etwas ändert und keine Zeit kostet', feedback: 'Genau. Ändert der Test nichts, rufst du an.' },
        { correct: false, label: 'Wenn die Patientin es sich wünscht', feedback: 'Erklär ihr lieber, warum es jetzt eilt.' },
      ],
    },
    't:thomas': {
      question: 'Eine Läuferin ohne Red Flags kann die Hüfte nicht ganz strecken. Was hilft dir hier?',
      options: [
        { correct: true, label: 'Der Thomas-Handgriff', feedback: 'Ja, dafür ist er da: Er zeigt eine Beugekontraktur der Hüfte.' },
        { correct: false, label: 'Der Lachman-Test', feedback: 'Der prüft das vordere Kreuzband.' },
        { correct: false, label: 'Sofort die 112', feedback: 'Ohne Warnzeichen nicht nötig.' },
      ],
    },
    't:schublade': {
      question: 'Jemand knickt ständig weg. Wann denkst du an die Nerven statt an die Bänder?',
      options: [
        { correct: false, label: 'Wenn der Knöchel nach dem Umknicken dick ist', feedback: 'Das spricht eher für eine Bandverletzung.' },
        { correct: false, label: 'Nie, Wegknicken kommt immer vom Gelenk', feedback: 'Auch fehlende Kraft lässt ein Bein wegsacken.' },
        { correct: true, label: 'Wenn Kraft oder Gefühl fehlen und der Rücken wehtut', feedback: 'Richtig. Dann suchst du weiter oben.' },
      ],
    },
    'dec': {
      question: 'Freitagabend: Rückenschmerz, seit heute taub im Schritt. Die Hausärztin hat zu. Was machst du?',
      options: [
        { correct: false, label: 'Termin für Montag machen', feedback: 'Bis Montag können Schäden an Blase und Darm bleiben.' },
        { correct: true, label: 'Sofort in eine Klinik mit MRT bringen lassen', feedback: 'Genau. Das MRT soll so schnell wie möglich kommen, auch nachts und am Wochenende.' },
        { correct: false, label: 'Wärme und morgen anrufen', feedback: 'Wärme hilft gegen Verspannung, nicht gegen Druck auf die Nerven.' },
      ],
    },
    'p:0': {
      question: 'Wer beendet das Gespräch beim Notruf?',
      options: [
        { correct: true, label: 'Die Leitstelle, wenn sie keine Fragen mehr hat', feedback: 'Ja. Bleib dran, auch wenn Hilfe schon unterwegs ist.' },
        { correct: false, label: 'Du, sobald die Adresse gesagt ist', feedback: 'Dann fehlen vielleicht wichtige Angaben.' },
        { correct: false, label: 'Egal, Hauptsache schnell', feedback: 'Eine fehlende Angabe kostet mehr Zeit als eine Rückfrage.' },
      ],
    },
    'p:1': {
      question: 'Warum soll jemand mit Verdacht auf ein Cauda-equina-Syndrom nichts mehr essen und trinken?',
      options: [
        { correct: false, label: 'Weil die Blase sonst platzt', feedback: 'Um die Blase kümmert sich die Klinik. Der Grund ist ein anderer.' },
        { correct: true, label: 'Weil vielleicht noch heute operiert wird', feedback: 'Richtig. Für eine Notoperation sollte der Magen leer sein.' },
        { correct: false, label: 'Weil Essen den Schmerz verstärkt', feedback: 'Darum geht es nicht.' },
      ],
    },
    'p:2': {
      question: 'Wofür steht SBAR bei einer Übergabe?',
      options: [
        { correct: false, label: 'Schmerz, Befund, Alter, Rezept', feedback: 'Klingt gut, ist aber erfunden.' },
        { correct: false, label: 'Sagen, bestätigen, abwarten, Ruhe bewahren', feedback: 'Schöner Rat, aber nicht SBAR.' },
        { correct: true, label: 'Situation, Background, Assessment, Recommendation', feedback: 'Genau: was jetzt ist, was vorher war, deine Einschätzung, was gebraucht wird.' },
      ],
    },
    'bonus': {
      question: 'Ein junger Vater (32) mit Hexenschuss sagt beim Rausgehen: "Ach ja, untenrum ist es seit heute so taub." Was machst du?',
      options: [
        { correct: true, label: 'Ihn zurückholen, nach Blase und Beinen fragen, sofort in die Klinik bringen lassen', feedback: 'Ja. Der wichtigste Satz fällt oft erst an der Tür.' },
        { correct: false, label: 'Beim nächsten Termin genauer nachfragen', feedback: 'Der nächste Termin ist zu spät.' },
        { correct: false, label: 'Ihn beruhigen, das kommt vom Sitzen', feedback: 'Vielleicht. Aber das darfst du hier nicht raten.' },
      ],
    },
  },
  lessons: [
    'Ein unauffälliger Test schließt ein Cauda-equina-Syndrom nicht aus. Sicherheit gibt nur das MRT, und das soll so schnell wie möglich gemacht werden.',
    'Oft erholen sich die Nerven nach der Operation nur langsam, und manchmal bleibt etwas zurück. Je mehr vorher ausgefallen ist, desto schlechter sind die Aussichten.',
    'Sag allen mit Beinschmerz aus dem Rücken schon beim ersten Termin, bei welchen Zeichen sie sofort in die Klinik müssen. Nenne Blase, Darm, Schritt, Sex und beide Beine beim Namen.',
    'Im Spiel rufst du die 112. Wichtig ist, dass es sofort passiert und die Klinik MRT und Wirbelsäulenchirurgie hat.',
  ],
  sources: [
    { text: 'GIRFT 2023: Pathway bei Verdacht auf Cauda-equina-Syndrom', url: 'https://spinal.co.uk/wp-content/uploads/2023/08/National-Suspected-Cauda-Equina-Pathway-February-2023-FINAL-V1-1.pdf' },
    { text: 'S2k-Leitlinie 030-058 (2018): Lumbale Radikulopathie, DGN. Gültigkeit abgelaufen', url: 'https://www.uniklinikum-dresden.de/de/das-klinikum/universitaetscentren/usc/termine-aktuelles/030058l_S2k_Lumbale_Radikulopathie_201804.pdf' },
    { text: 'S2k-Leitlinie 033-048 (2021): Bandscheibenvorfall mit radikulärer Symptomatik. Gültigkeit abgelaufen', url: 'https://eurocom-info.de/wp-content/uploads/2024/09/033-048l_S2k_Konservative-operative_rehabilitative-Versorgung-Bandscheibenvorfall-radikulae_2021-06_01.pdf' },
    { text: 'Stadt München: Notruf richtig absetzen', url: 'https://stadt.muenchen.de/infos/notruf.html' },
    { text: 'Strukturierte Patientenübergabe mit SBAR (2023), Anaesthesiologie', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9974695/' },
  ],
};
