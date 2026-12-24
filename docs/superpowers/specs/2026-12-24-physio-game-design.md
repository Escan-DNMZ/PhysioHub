# PhysioHub: spor salonunda fizyoterapist oyunu (tasarım)

Durum: kullanıcı onayladı (2026-12-24). **[K]** = kullanıcının kararı, **[Ö]** = benim önerim, değiştirilebilir.

## 1. Amaç ve neden

- [K] Kullanıcı Physio sınavlarına eğlenerek çalışmak istiyor. Arkadaşları da belki oynar.
- [K] Oyuncu, bir spor salonunun içinde kendi odası olan bir fizyoterapist. Sorunu görür, hastaya soru sorar, test eder, tedavi eder.
- [K] Sınavda puan getirsin **ama** gerçek bir oyun gibi eğlenceli olsun. Eğlence feda edilmez.
- [K] Oyun Almanca. Vakaları kendimiz yazarız.
- [K] İnternet sitesi olarak, GitHub üzerinden yayınlanır.
- Referanslar: işleyiş için Fall-Trainer reeli (DhNnb5UREtn), görünüm için doku/iyileşme reeli (DhUJPvqylVH).

## 2. Hedefler, kapsam dışı, olmaması gerekenler

**İlk sürüm:** gezilebilen bir salon, bir oda, 3 başvuru × 2 çözüm = 6 vaka, zoom sahneleri, tekrar sistemi, Prüfungsmodus, küçük oda ödülleri.

**Kapsam dışı (ilk sürüm):** hesap ve cihazlar arası kayıt, çok oyunculu, personel yönetimi, birden fazla oda, yapay zekâ ile serbest sohbet, ses kaydı.

**Olursa başarısız sayarız:**
- Üstüne piksel resim konmuş bir çoktan seçmeli test gibi hissettirmesi.
- Klinik olarak yanlış bir şey öğretmesi.
- Okulun Skript'lerinden kopya içerik taşıması ya da gerçek hastaya dayanması.

## 3. Yaklaşımlar

- **A) Önce vakalar:** salon dokunulan tek sahne. En çok öğrenme, en az oyun hissi.
- **B) Gezilebilen salon:** daha çok oyun hissi, başta daha az vaka.
- **C) Tam klinik yönetimi:** en uzun ömürlü, en büyük iş, dikkati dersten çekebilir.
- **Seçilen [K]: A + B birlikte.** C'den yalnızca küçük oda ödülleri alınır [Ö].

## 4. Oyun akışı

### 4.1 Salon (gezme)
- Yukarıdan bakılan piksel salon: Rack, Bench, Kreuzheben alanı, Cardio, Theke ve senin odan ("Physio-Raum").
- Bilgisayarda WASD/ok + E, telefonda gidilecek yere dokunma. Tıklama bilgisayarda da çalışır.
- Üzerinde "!" olan sporcu hastadır. Yanına gitmeden önce hareketini görürsün (dizini tutma, kolu kaldıramama). Bu ilk ipucudur (Sichtbefund).
- Aynı anda en fazla 3 hasta bekler. Süre baskısı yoktur.
- Diğer sporcular kısa, komik ya da öğretici tek cümleler söyler.

### 4.2 Vaka
1. **Anamnese:** soru kartlarından seçim. Sabır çubuğu sınırlı soru hakkı verir: 12 karttan 7'si. Gerekli red flag soruları bu hakka sığar. Hasta konuşma balonuyla günlük dille cevap verir, terimi oyuncu çıkarır.
2. **Hypothese:** 4–5 seçenekten biri. Testlerden sonra değiştirilebilir; bu ceza değil, klinik düşünmedir.
3. **Tests:** yaklaşık 8 testten en fazla 4'ü. Her test kısa bir el becerisi oyunudur (4.3).
4. **Entscheidung:** "Behandeln", "Ärztlich abklären" ya da "Notfall". "Notfall" düğmesi Anamnese'nin başından beri açıktır; gerçek bir acilde erken basmak bütün test ve karar puanını kazandırır.
5. **Zoom:** karardan sonra gelir, hedef köşebentleri kilitlenir, kamera vücudun içine girer. Her zaman gerçek yapı gösterilir; hipotez yanlışsa "Deine Hypothese: … / Befund: …" diye karşılaştırılır. Yanlış yollar için ayrı sahne çizilmez.
   - Doktora yönlendirilen hasta aynı vakada, zaman atlamasından sonra doktor raporu ve Verordnung ile geri döner; Behandlung oradan devam eder.
   - Yönlendirme gerekirken "Behandeln" seçilirse Kollegin uyarır, yönlendirme yapılır, karar puanı gider.
   - Cauda equina kaçırılırsa hasta kötüleşir, Kollegin Rettungsdienst çağırır, vaka geçilmez.
6. **Behandlung:** faza göre müdahale ve yük seçimi, sonra zaman atlaması (`▶▶ TAGE`, `▶▶ WOCHEN`, `▶▶ MONATE`). Yük fazla olursa irritasyon, az olursa yavaş uyum görünür. Oyuncu düzeltebilir.
7. **Auswertung:** neyi iyi yaptın, neyi atladın, neden önemliydi, kaynak.
   **Fehlerbesprechung:** her hata tek ekranda (sen, doğrusu, neden, resim), ardından bir sınav sorusu. Her hasta bir Merksatz bırakır. İlk denemede bilinmeyen konular Merkheft'te açık kalır.

### 4.3 El becerisi oyunları
İki ortak mekanik bütün testleri karşılar:
- **Halten & Bewegen:** doğru tutuş noktalarını seç, doğru yöne sürükle. Lachman, Schublade, Valgusstress, Lasègue.
- **Bewegen & Beobachten:** hareketi yaptır, hastanın tepki verdiği anda durdur. Painful Arc, Kennmuskeln, passive Außenrotation.

Kötü uygulama sonucu gizlemez; "unklar" verir ve bir kez tekrar hakkı tanır. Hareketi yapamayanlar için "Einfach ausführen" düğmesi vardır; puan kaybettirmez.

### 4.4 Eğlence kuralları
- Her seçimin birkaç saniye içinde görünen bir karşılığı olur: hasta tepkisi, animasyon ya da efekt.
- Arka arkaya 3 metin ekranı olmaz.
- Vaka 5–8 dakika sürer.
- Çözülen vaka "Taler" verir. Taler odaya eşya alır: Liege, Wirbelsäulenmodell, Pflanze, Kaffeemaschine, Skelett ve benzeri 8 eşya. Eşyalar kozmetiktir, cevap satın alınmaz.
- İyileşen hasta salonda antrenmana döner ve seni selamlar.

## 5. Vakalar

Aynı başvurunun iki farklı çözümü vardır. Böylece cevap ezberlenmez, düşünmek gerekir.

| Başvuru | Ana çözüm | İkinci çözüm | Ayırt eden |
|---|---|---|---|
| Knie, Box Jump inişi | VKB-Ruptur | Innenmeniskusläsion | Knall, hızlı şişme, Giving-way, Lachman ↔ Gelenkspalt ağrısı, geç şişme, Thessaly/McMurray (Blockade yok) |
| Schulter, Bankdrücken | Rotatorenmanschetten-assoziierter Schulterschmerz | Frozen Shoulder | Painful Arc, dirence karşı ağrı ↔ pasif Außenrotation kısıtlı |
| LWS, Kreuzheben | Bandscheibenvorfall L5/S1, S1-Radikulopathie | Cauda-equina-Syndrom | Lasègue, ASR, Kennmuskel S1 ↔ Reithosenanästhesie, Blasen-/Mastdarmstörung |

**Klinik kurallar**
- Oyuncu "physiotherapeutische Hypothese" kurar, tıbbi tanı koymaz. Şüpheli VKB-Ruptur doktora yönlendirilir; Cauda equina acildir ve tedavi ekranı açılmaz.
- **Yasal çerçeve:** Almanya'da fizyoterapi genelde doktor Verordnung'u ile yapılır. Salonda doğrudan hasta kabul edebilmek için oyuncunun "sektorale Heilpraktikererlaubnis (Physiotherapie)" sahibi olduğu varsayılır. Girişte ve Auswertung'da normal yol da anlatılır.
- **Doğru kararlar:** iki diz vakası "Ärztlich abklären"; iki omuz vakası ve hafif, ilerlemeyen güçsüzlüklü S1-Radikulopathie "Behandeln"; Cauda equina "Notfall". Ağır ya da ilerleyen Parese'nin doktora gitmesi gerektiği Auswertung'da öğretilir.
- **Kopan ön çapraz bağ kendiliğinden iyileşmiş gibi gösterilmez.** Hasta VKB-Plastik sonrası Rehabilitation için geri döner; zoom'da greftin zamanla dönüşümü görünür. Konservatif yol Auswertung'da anlatılır. Spora dönüş yalnızca süreye değil kriterlere bağlıdır.
- Omuzda tek bir testin tanı koydurmadığı, testlerin birlikte yorumlandığı anlatılır.
- Bandscheibenvorfall zoom'u, fıtık dokusunun küçülebildiğini (Resorption, Makrophagen) gösterir.
- Her vaka en az 2 güvenilir kaynağa dayanır (tercihen AWMF-Leitlinie ya da hakemli derleme) ve kaynak oyunda görünür. Kaynaklarda bulunmayan bir değer yazılmaz.
- Her vaka `reviewed: false` ile başlar. Kullanıcı onaylayana kadar oyunda "Entwurf" etiketi taşır; arkadaşlar yine de oynayabilir. Mümkünse bir öğretmenin de bakması önerilir.
- Ana ekranda not: "Lernspiel, ersetzt keine medizinische Beratung."

## 6. Öğrenme

- **Puan (100):** Anamnese 25, Red Flags 20, Testauswahl 20, Hypothese 20, Behandlung/Entscheidung 15. El becerisi puanı etkilemez.
- **Notlar:** 0–59 nicht bestanden, 60–79 bestanden, 80–91 gut, 92–100 sehr gut.
- Gerekli bir red flag atlanırsa puan en fazla 79, Cauda equina kaçırılırsa en fazla 40 olur.
- **Tekrar:** takip **çözüm başına** yapılır (6 kayıt). 80 altı alan çözüm ertesi gün geri gelir; 80 ve üstünde aralık 3, 7, 14 gün olur. Hasta farklı isim ve tarafla gelir. Tahmin edilemesin diye 10 seferin 3'ünde aynı başvurunun diğer çözümü gelir; sırası gelen çözüm listede kalır.
- **Prüfungsmodus:** ipucu ve Türkçe açıklama kapalı, doğru/yanlış bilgisi yalnızca sonda. Hasta tepkileri ve test bulguları kalır, çünkü gerçek hastada da görülürler. Pratik/sözlü hasta sınavına benzer; aynı akışın bir ayarıdır.
- **Türkçe yardım:** altı noktalı terime dokununca kısa Türkçe açıklama açılır.

## 7. Görünüm

- [K] 2. reelin tarzı: detaylı 16/32 bit piksel art, 2D doku kesitleri, katmanlar, beyaz etiket çizgileri, köşebentli hedef, zaman göstergesi.
- Salon yukarıdan, muayene yandan yakın plan, zoom kesit olarak görünür. Üçü aynı paleti kullanır.
- Başlangıç paleti: kas `#802A2A`/`#A53F3F`, yağ `#EEDC82`/`#D4AF37`, deri `#D88A9F`/`#F4A6B8`, sinir `#FFD700`/`#FFF8DC`, koyu zemin `#1A1A1A`.
- Etiket ve başlıklarda piksel font (ä, ö, ü, ß destekli), uzun metinde rahat okunan normal font.
- Çizimler bu proje için özgün yapılır: kodla ve elle piksel piksel üretilir, ücretli araç ya da paket kullanılmaz. Görünüm riski dikey dilimde sınanır. Reellerden görsel, isim ya da metin kopyalanmaz.

## 8. Teknik [Ö]

- TypeScript + Vite, salon ve sahneler için doğrudan Canvas 2D, metin panelleri için HTML katmanı (okunaklı ve dokunması kolay). Onaylanan taslakta Phaser 3 yazıyordu; bütün çizimler piksel piksel kodla üretildiği için oyun motoruna gerek kalmadı, site de daha hafif oluyor.
- Vakalar koddan ayrı veri dosyalarıdır; bir şemayla otomatik denetlenir. Yeni vaka eklemek oyun kodunu değiştirmez, yalnızca yeni bir zoom sahnesi gerekirse çizim eklenir.
- Kayıt `localStorage` içinde, sürüm numaralı. Bozuk kayıtta oyun çökmez, sıfırlamayı önerir.
- Sunucu, izleme ve kişisel veri yok.
- GitHub Actions ile GitHub Pages'e yayın. Pages'i ayarlardan bir kez kullanıcının açması gerekebilir; gizli depoda ücretli plan gerekir.
- 360 px genişlikte telefon ve bilgisayarda çalışır. "Bewegung reduzieren" ayarı vardır.

## 9. Yapım sırası

1. **Dikey dilim:** küçük salon + VKB vakası baştan sona + zoom. Kullanıcı görünümü ve eğlenceyi burada değerlendirir; devamı bu onaya bağlıdır.
2. Diğer 5 çözüm.
3. Tekrar sistemi, Prüfungsmodus, oda eşyaları.
4. Yayın.

## 10. Kabul ölçütleri

- 6 vaka da baştan sona oynanır; doğru, yanlış ve red flag kaçırma yolları denenmiştir.
- Puanlama, tekrar aralıkları ve vaka şeması otomatik test edilir.
- Telefon ve bilgisayar boyutunda tarayıcı testi geçer.
- Kullanıcı dikey dilimi oynayıp "bu eğlenceli" demiştir.

## 11. Yapana bırakılanlar

Salonun tam yerleşimi, karakter isimleri ve tasarımı, sporcu cümleleri, eşya fiyatları, animasyon ayrıntıları, dosya yapısı.
