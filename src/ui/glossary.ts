import { el } from './dom';

/** Fachwörter mit kurzer türkischer Erklärung. */
export const GLOSSARY: Record<string, string> = {
  Anamnese: 'Hastaya sorular sorarak hikâyesini ve şikâyetini öğrenme.',
  'Red Flags': 'Ciddi bir hastalık ya da yaralanmaya işaret eden uyarı bulguları.',
  'Giving-way': 'Dizin aniden boşalması, tutmaması hissi. Instabilite belirtisi.',
  Hämarthros: 'Eklem içine kanama. Şişlik genelde ilk saatlerde hızla oluşur.',
  Erguss: 'Eklem içinde sıvı birikmesi.',
  ventral: 'Öne doğru, vücudun ön tarafına.',
  dorsal: 'Arkaya doğru, vücudun arka tarafına.',
  lateral: 'Dış yan tarafta, orta hattan uzakta.',
  Translation: 'Bir kemiğin diğerine göre kayması.',
  Anschlag: 'Hareketin sonunda hissedilen durma noktası. Sert ya da yumuşak olabilir.',
  Tibiakopf: 'Kaval kemiğinin diz eklemini oluşturan üst ucu.',
  Tibia: 'Kaval kemiği.',
  Femur: 'Uyluk kemiği.',
  Patella: 'Diz kapağı.',
  Fibulaköpfchen: 'Fibulanın (baldır kemiği) dizin dışında ele gelen üst ucu.',
  Recessus: 'Eklem kesesinin diz kapağının üstüne uzanan cebi.',
  Hamstrings: 'Uyluğun arkasındaki kaslar. Kaval kemiğini arkaya çeker.',
  Quadrizeps: 'Uyluğun önündeki dört başlı kas. Dizi düzleştirir.',
  isometrisch: 'Eklem hareket etmeden kası kasma.',
  Streckdefizit: 'Dizin tam düzleşememesi.',
  Transplantat: 'Kopan bağın yerine konan tendon parçası.',
  'VKB-Plastik': 'Ön çapraz bağın bir tendonla yeniden yapıldığı ameliyat.',
  'VKB-Ruptur': 'Ön çapraz bağın kopması.',
  VKB: 'Vorderes Kreuzband: ön çapraz bağ.',
  Semitendinosussehne: 'Uyluk arkasındaki semitendinosus kasının tendonu. Sık kullanılan greft.',
  neuromuskuläres: 'Sinir ve kasın birlikte çalışmasını geliştiren: denge, kontrol, tepki.',
  LSI: 'Limb Symmetry Index: ameliyatlı tarafın sağlam tarafa göre yüzdesi.',
  Verordnung: 'Doktorun yazdığı fizyoterapi reçetesi.',
  Ruptur: 'Kopma, yırtılma.',
  Fraktur: 'Kırık.',
  konservativ: 'Ameliyatsız tedavi.',
  konservativer: 'Ameliyatsız (tedavi yolu).',
  Beinachse: 'Kalça, diz ve ayağın aynı hizada durması.',
  Rotatorenmanschette: 'Omuz başını saran ve yerinde tutan dört kas ve tendonları.',
  Supraspinatus: 'Kolu yana kaldırmaya yardım eden, akromionun altından geçen kas.',
  Supraspinatussehne: 'Supraspinatus kasının tendonu. Akromionun altından geçip omuz başına bağlanır.',
  Infraspinatus: 'Kürek kemiğinin arkasındaki kas. Kolu dışa döndürür.',
  Akromion: 'Kürek kemiğinin omzun üstündeki çıkıntısı.',
  Akromioklavikulargelenk: 'Akromion ile köprücük kemiği arasındaki küçük eklem.',
  'Bursa subacromialis': 'Akromion ile tendon arasındaki kaygan kese.',
  'Frozen Shoulder': 'Donuk omuz: eklem kapsülü sertleşir, omuz pasif olarak da hareket etmez.',
  'Painful Arc': 'Kolu yana kaldırırken hareketin orta kısmında çıkan ağrı.',
  Abduktion: 'Kolu ya da bacağı vücuttan yana doğru uzaklaştırma.',
  Außenrotation: 'Dışa döndürme.',
  Innenrotation: 'İçe döndürme.',
  Skapulaebene: 'Kürek kemiğinin düzlemi: kol yanın biraz önünde.',
  kaudal: 'Aşağıya, ayaklara doğru.',
  Halswirbelsäule: 'Boyun omurları.',
  Bildgebung: 'Röntgen, ultrason, MR gibi görüntüleme.',
  'Manuelle Therapie': 'Elle yapılan eklem ve yumuşak doku tedavisi.',
  Instabilität: 'Eklemin fazla oynak olması, sabit durmaması.',
  Tennisellenbogen: 'Dirseğin dış yanında, el bileğini kaldıran kasların bağlandığı yerde ağrı.',
  Bandscheibe: 'Omurlar arasındaki disk.',
  Bandscheibenvorfall: 'Bel fıtığı: diskin çekirdeğinden doku dışarı taşar.',
  Nervenwurzel: 'Omurilikten çıkan sinirin kökü.',
  'Cauda equina': 'Omuriliğin altında, at kuyruğu gibi uzanan sinir demeti.',
  'Cauda-equina-Syndrom': 'At kuyruğu sendromu: mesane, bağırsak ve genital bölge sinirleri sıkışır. Acil durum.',
  Reithosenanästhesie: 'Eyer bölgesinde uyuşma: popo, apış arası ve uyluk içi. Acil belirti.',
  Leitstelle: '112 acil çağrı merkezi.',
  SBAR: 'Hasta teslim şeması: durum, geçmiş, değerlendirme, öneri.',
  Wirbelkanal: 'Omurların içinden geçen, sinirlerin bulunduğu kanal.',
  Plantarflexion: 'Ayağı aşağı basma, parmak ucuna kalkma hareketi.',
  Kennmuskel: 'Bir sinir kökünü temsil eden, o kök için test edilen kas.',
  Achillessehnenreflex: 'Aşil tendonuna vurunca ayağın aşağı oynaması. S1 kökünü gösterir.',
  Sensibilität: 'Dokunma duyusu, his.',
  'Lasègue-Test': 'Sırtüstü yatarken düz bacağı kaldırma testi. Siniri gerer.',
  Beugekontraktur: 'Eklemin bükülü kalması, tam açılamaması.',
  Manipulation: 'Ekleme hızlı, kısa bir itme uygulama.',
  kontraindiziert: 'Yapılmaması gereken, sakıncalı.',
  Lähmung: 'Felç: kasın gücünü kısmen ya da tamamen kaybetmesi.',
  Metastase: 'Kanserin başka bir yere sıçraması.',
  Innenmeniskusläsion: 'Dizin iç tarafındaki menisküsün hasarı.',
};

const words = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length);
const pattern = new RegExp(`(?<![\\p{L}-])(${words.join('|')})(?![\\p{L}-])`, 'gu');

function explain(word: string): void {
  document.querySelector('.gloss')?.remove();
  const d = el('dialog', { class: 'card dialog gloss', 'aria-label': word });
  const close = el('button', { type: 'button', class: 'btn primary', onclick: () => d.remove() }, 'Verstanden');
  d.append(el('h2', {}, word), el('p', { lang: 'tr' }, GLOSSARY[word]), close);
  d.addEventListener('cancel', () => d.remove());
  d.addEventListener('click', (e) => e.target === d && d.remove());
  document.body.append(d);
  d.showModal();
}

/** Text, in dem jedes Fachwort beim ersten Vorkommen antippbar ist. */
export function rich(text: string): DocumentFragment {
  const f = document.createDocumentFragment();
  const seen = new Set<string>();
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    if (seen.has(m[1])) continue;
    seen.add(m[1]);
    f.append(text.slice(last, m.index));
    f.append(el('button', { type: 'button', class: 'term', 'aria-label': `${m[1]}, Erklärung auf Türkisch`, onclick: () => explain(m[1]) }, m[1]));
    last = m.index + m[1].length;
  }
  f.append(text.slice(last));
  return f;
}
