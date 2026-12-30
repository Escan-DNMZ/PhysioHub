import type { CaseDef } from '../core/types';
import { armGrip, drawArm } from '../gfx/arm';
import { ANCHORS, drawKnee, hitStructure, STRUCTURE_NAMES } from '../gfx/knee';
import { drawLeg, gripPoint } from '../gfx/leg';
import { drawFaceInset, drawJonas, drawKerem } from '../gfx/patient';
import type { Play } from '../gfx/scene';
import { drawShoulder, hitShoulder, SHOULDER_ANCHORS, SHOULDER_NAMES } from '../gfx/shoulder';
import { knieVkb } from './knie-vkb';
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
];
