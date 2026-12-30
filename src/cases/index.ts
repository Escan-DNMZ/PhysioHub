import type { CaseDef } from '../core/types';
import { armGrip, drawArm } from '../gfx/arm';
import { CAUDA_ANCHORS, CAUDA_NAMES, drawCauda, hitCauda } from '../gfx/cauda';
import { ANCHORS, drawKnee, hitStructure, STRUCTURE_NAMES } from '../gfx/knee';
import { DISC_ANCHORS, DISC_NAMES, drawDisc, hitDisc } from '../gfx/disc';
import { drawLeg, gripPoint } from '../gfx/leg';
import { drawLying, lyingGrip, miriamInset, ullaInset, ullaLying } from '../gfx/lying';
import { drawFaceInset, drawJonas, drawKerem, drawMiriam, drawUlla } from '../gfx/patient';
import type { Play } from '../gfx/scene';
import { drawShoulder, hitShoulder, SHOULDER_ANCHORS, SHOULDER_NAMES } from '../gfx/shoulder';
import { cauda } from './cauda';
import { knieVkb } from './knie-vkb';
import { lwsBandscheibe } from './lws-bandscheibe';
import { schulterRm } from './schulter-rm';

/** Fachlicher Inhalt plus alles, was man davon im Spiel sieht. */
export interface Case {
  def: CaseDef;
  play: Play;
}

export const CASES: Case[] = [
  {
    def: knieVkb,
    play: {
      voice: 190,
      patient: drawJonas,
      body: { draw: drawLeg, grip: gripPoint, rest: { pose: 'flex20' }, lead: 'fuss', face: drawFaceInset },
      gym: { spot: { x: 15, y: 11 }, look: 6, sign: 'humpelt', task: 'Bei den Boxen humpelt jemand. Geh hin.', back: 'Schau, Landung ganz leise!' },
      zoom: {
        title: 'Blick ins Knie', at: [148, 112], paint: drawKnee, hit: hitStructure, names: STRUCTURE_NAMES, anchors: ANCHORS,
        task: 'Finde die Verletzung', hint: 'Schnitt durch die Mitte des Knies, vorn ist links.',
        target: { id: 'vkb', label: 'Vorderes Kreuzband, gerissen', state: 'ruptur' }, also: ['hkb', 'patella'],
        explain: 'Die Faserenden sind ausgefranst und hängen in den Gelenkraum. Das Blut im Gelenk erklärt die schnelle Schwellung.',
        miss: (id) => (id === 'gelenk' ? 'Hier schwimmt Blut im Gelenk. Woher kommt es?' : `${STRUCTURE_NAMES[id as keyof typeof STRUCTURE_NAMES]}: unverletzt. Such weiter.`),
        start: { state: 'op', label: 'Transplantat', text: 'Die Sehne sitzt in zwei Knochenkanälen und ist festgenäht.', skip: 'TAGE' },
        after: { gefaesse: 'Gefäße sprossen ein', umbau: 'Kollagen wird umgebaut', reif: 'Ausgereiftes Transplantat' },
        watch: 'Beobachte beim Dosieren das Transplantat.',
      },
    },
  },
  {
    def: schulterRm,
    play: {
      voice: 135,
      patient: drawKerem,
      body: { draw: drawArm, grip: armGrip, rest: { pose: 'haengt' }, lead: 'handgelenk' },
      gym: { spot: { x: 10, y: 6 }, look: 7, sign: 'arm', task: 'Neben der Bank bekommt jemand den Arm nicht hoch. Geh hin.', back: 'Guck, bis ganz nach oben! Die nächste Decke kann kommen.' },
      zoom: {
        title: 'Blick in die Schulter', at: [153, 88], paint: drawShoulder, hit: hitShoulder, names: SHOULDER_NAMES, anchors: SHOULDER_ANCHORS,
        task: 'Finde die gereizte Sehne', hint: 'Rechte Schulter von vorn, außen ist links.',
        target: { id: 'supra', label: 'Supraspinatussehne, gereizt', state: 'gereizt' }, also: ['akromion', 'humerus', 'glenoid'],
        explain: 'Die Supraspinatussehne ist gereizt, aber nicht gerissen. Sie zieht unter dem Akromion hindurch zum Oberarmkopf und hilft, den Arm zu heben.',
        miss: (id) => (id === 'bursa' ? 'Bursa subacromialis: mitgereizt. Welche Sehne liegt direkt darunter?' : id === 'muskel' ? 'M. supraspinatus: richtig gedacht. Folge ihm bis zur Sehne.' : `${SHOULDER_NAMES[id]}: unauffällig. Such weiter.`),
        start: { state: 'gereizt', label: 'Supraspinatussehne', text: '' },
        after: { ruhig: 'Reizung klingt ab', kraeftiger: 'Verträgt mehr Last', belastbar: 'Belastbare Sehne' },
        watch: 'Beobachte beim Dosieren die Sehne.',
      },
    },
  },
  {
    def: lwsBandscheibe,
    play: {
      voice: 225,
      patient: drawMiriam,
      body: { draw: drawLying, grip: lyingGrip, rest: { pose: 'liegt' }, lead: 'fuss', face: miriamInset },
      gym: { spot: { x: 17, y: 5 }, look: 8, sign: 'ruecken', task: 'Neben der Hantelplattform steht jemand ganz schief. Geh hin.', back: 'Schau, die Stange geht wieder hoch! Und mein Bein ist ruhig.' },
      zoom: {
        title: 'Blick in die Wirbelsäule', at: [108, 146], paint: drawDisc, hit: hitDisc, names: DISC_NAMES, anchors: DISC_ANCHORS,
        task: 'Finde die Ursache für den Beinschmerz', hint: 'Querschnitt auf Höhe L5/S1. Vorn ist oben, Miriams rechte Seite ist links.',
        target: { id: 'vorfall', label: 'Bandscheibenvorfall L5/S1', state: 'vorfall' }, also: ['wurzel', 'nucleus'],
        explain: 'Gewebe aus dem Kern ist durch den Faserring nach hinten rechts ausgetreten. Dort reizt es die Nervenwurzel S1. Die linke Wurzel hat Platz.',
        miss: (id) =>
          id === 'wurzel' ? 'Nervenwurzel S1: gerötet und geschwollen. Was drückt von vorn auf sie?'
          : id === 'nucleus' ? 'Nucleus pulposus: Folge ihm nach hinten. Bleibt er im Ring?'
          : id === 'anulus' ? 'Anulus fibrosus: Such die Stelle, an der der Ring offen ist.'
          : `${DISC_NAMES[id]}: unauffällig. Such weiter.`,
        start: { state: 'vorfall', label: 'Bandscheibenvorfall', text: '' },
        after: { abbau: 'Fresszellen räumen auf', kleiner: 'Der Vorfall schrumpft', ruhig: 'Die Wurzel hat wieder Platz' },
        watch: 'Beobachte beim Dosieren die Nervenwurzel.',
      },
    },
  },
  {
    def: cauda,
    play: {
      voice: 205,
      patient: drawUlla,
      body: { draw: ullaLying, grip: lyingGrip, rest: { pose: 'liegt' }, lead: 'fuss', face: ullaInset },
      gym: { spot: { x: 20, y: 11 }, look: 9, sign: 'beine', task: 'Beim Wasserspender steht jemand unsicher auf den Beinen. Geh hin.', back: 'Es wird jeden Tag etwas besser. Danke, dass du so peinlich gefragt hast.' },
      zoom: {
        title: 'Blick in den Wirbelkanal', at: [108, 146], paint: drawCauda, hit: hitCauda, names: CAUDA_NAMES, anchors: CAUDA_ANCHORS,
        task: 'Finde, was auf die Nerven drückt', hint: 'Querschnitt durch die untere Lendenwirbelsäule. Vorn ist oben.',
        target: { id: 'masse', label: 'Großer Bandscheibenvorfall', state: 'druck' }, also: ['sack'],
        explain: 'Der Vorfall liegt in der Mitte und füllt den Wirbelkanal. Er presst die Cauda equina an die Rückwand. In diesem Nervenbündel laufen auch die Fasern für Blase, Darm und Schritt.',
        miss: (id) =>
          id === 'sack' ? 'Cauda equina: Hier sitzt der Schaden. Was drückt sie so flach?'
          : id === 'wurzel' ? 'Nervenwurzel S1: auf beiden Seiten gereizt. Such weiter in der Mitte.'
          : id === 'nucleus' ? 'Nucleus pulposus: Folge ihm nach hinten, in den Kanal.'
          : `${CAUDA_NAMES[id]}: nicht die Ursache. Such weiter.`,
        start: { state: 'entlastet', label: 'Die Operation', text: 'Die Chirurgin entfernt das vorgefallene Gewebe. Die Cauda equina hat wieder Platz. Wie viel Gefühl und Kraft zurückkommt, zeigt sich erst in den nächsten Wochen und Monaten.', skip: 'STUNDEN' },
        after: { entlastet: 'Der Druck ist weg' },
        watch: '',
      },
    },
  },
];
