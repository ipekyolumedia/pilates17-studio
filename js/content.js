// Sitenin varsayılan içeriği. Panelden yapılan değişiklikler store.js içinde ayrı tutulur ve bunların üzerine yazılır.
// Alan: [anahtar, panel etiketi, tür, varsayılan]   tür: text | area | tel | saat | img
export const TYPES = [
  { id: 'ozel', cap: 1, img: 'intro-reformer-salonu' },
  { id: 'duo', cap: 2, img: 'studyo-5' },
  { id: 'grup', cap: 5, img: 'studyo-3' },
  { id: 'hamile', cap: 1, img: 'studyo-8' },
  { id: 'saglik', cap: 1, img: 'studyo-7' },
  { id: 'sporcu', cap: 1, img: 'studyo-6' },
  { id: 'cocuk', cap: 2, img: 'studyo-4' },
];
export const BRANCHES = [
  { id: 'maidan', geo: '39.909211,32.764338', map: 'https://maps.google.com/?cid=12965332228808584549' },
  { id: 'smk', geo: '39.8782289,32.6553636', map: 'https://www.google.com/maps/search/?api=1&query=Pilates17+SMK+Tower+Konutkent%2C+3028+Cd.+No%3A6%2F15+Kat%3A3%2C+06510+%C3%87ankaya%2FAnkara' },
];
export const IMAGES = ['studyo-1', 'studyo-3', 'studyo-4', 'studyo-5', 'studyo-6', 'studyo-7', 'studyo-8', 'intro-reformer-salonu', 'tesis-cam-bolme', 'tesis-duvar-yazisi', 'tesis-mutfak'];
export const GROUPS = [
  { ad: 'Ana sayfa', alanlar: [
    ['hero.baslik', 'Slogan', 'text', 'Kendi merkezinizde hareket edin.'],
    ['hero.metin', 'Slogan altı yazı', 'area', 'Reformer, Cadillac ve mat ile size göre planlanan pilates dersleri. Çankaya’da iki stüdyo.'],
    ['hero.gorsel', 'Büyük fotoğraf', 'img', 'studyo-5'],
    ['hero.not', 'Fotoğraf üzerindeki yazı', 'text', '2018’den beri aynı özen, artık iki stüdyoda.'],
  ] },
  { ad: 'Dersler', alanlar: [
    ['ders.ozel.ad', 'Özel ders: ad', 'text', 'Özel ders'],
    ['ders.ozel.metin', 'Özel ders: açıklama', 'area', 'Eğitmeniniz yalnızca sizinle ilgilenir. Program duruşunuza, kondisyonunuza ve hedefinize göre hazırlanır.'],
    ['ders.duo.ad', '2’li ders: ad', 'text', '2’li ders'],
    ['ders.duo.metin', '2’li ders: açıklama', 'area', 'Eşinizle ya da arkadaşınızla, ikinize özel kapalı ders. Birebir derse yakın ilgi, birlikte çalışmanın keyfi.'],
    ['ders.grup.ad', '5’li grup: ad', 'text', '5’li grup dersi'],
    ['ders.grup.metin', '5’li grup: açıklama', 'area', 'En fazla beş kişi. Reformer, Cadillac ve mat kullanılır. Haftada iki gün, aynı gün ve saatlerde yapılır.'],
    ['ders.hamile.ad', 'Hamile pilatesi: ad', 'text', 'Hamile pilatesi'],
    ['ders.hamile.metin', 'Hamile pilatesi: açıklama', 'area', 'Hareketler hamileliğin dönemine göre seçilir. Derslere hekiminizin onayıyla başlanır.'],
    ['ders.saglik.ad', 'Omurga ve sağlık: ad', 'text', 'Omurga ve özel durumlar'],
    ['ders.saglik.metin', 'Omurga ve sağlık: açıklama', 'area', 'Hekiminizin onayıyla, destekleyici nitelikte birebir çalışma. Tedavinin yerine geçmez; program sizin sınırlarınıza göre kurulur.'],
    ['ders.sporcu.ad', 'Sporcu pilatesi: ad', 'text', 'Sporcu pilatesi'],
    ['ders.sporcu.metin', 'Sporcu pilatesi: açıklama', 'area', 'Amatör ve profesyonel sporcular için antrenmanı tamamlayan kuvvet, denge ve esneklik çalışması.'],
    ['ders.cocuk.ad', 'Çocuk ve ergen: ad', 'text', 'Çocuk ve ergen pilatesi'],
    ['ders.cocuk.metin', 'Çocuk ve ergen: açıklama', 'area', 'Büyüme çağına uygun hareketlerle duruş, denge ve esneklik üzerine çalışılır.'],
  ] },
  { ad: 'Ekip', alanlar: [
    ['ekip.1.ad', '1. kişi: ad', 'text', 'Esin Gönülhan'],
    ['ekip.1.rol', '1. kişi: görev', 'text', 'Kurucu, pilates eğitmeni'],
    ['ekip.1.metin', '1. kişi: tanıtım', 'area', 'Beden eğitimi ve spor öğretmenliği mezunu, eski profesyonel atlet. Pilates17’yi 2018’de kurdu.'],
    ['ekip.2.ad', '2. kişi: ad', 'text', 'Caner Karakuş'],
    ['ekip.2.rol', '2. kişi: görev', 'text', 'Pilates eğitmeni'],
    ['ekip.2.metin', '2. kişi: tanıtım', 'area', 'Profesyonel dans sahnesinden geliyor. 2021’den beri ekipte.'],
    ['ekip.3.ad', '3. kişi: ad', 'text', 'Esra Yücel'],
    ['ekip.3.rol', '3. kişi: görev', 'text', 'Pilates eğitmeni'],
    ['ekip.3.metin', '3. kişi: tanıtım', 'area', 'Eğitimini Balanced Body ile tamamladı. Pilates onun için bir tutku.'],
    ['ekip.4.ad', '4. kişi: ad', 'text', 'Ayda Ayrancıoğlu'],
    ['ekip.4.rol', '4. kişi: görev', 'text', 'Pilates eğitmeni'],
    ['ekip.4.metin', '4. kişi: tanıtım', 'area', '2021’de kurumsal hayatı bırakıp kendini pilatese adadı.'],
  ] },
  { ad: 'İletişim', alanlar: [
    ['iletisim.whatsapp', 'WhatsApp numarası', 'tel', '0539 846 94 93'],
    ['maidan.ad', '1. şube: ad', 'text', 'Maidan'],
    ['maidan.adres', '1. şube: adres', 'area', 'Mustafa Kemal Mah., 2118. Cad., Maidan C Blok, Kat 4, No 33, Çankaya / Ankara'],
    ['maidan.tel', '1. şube: telefon', 'tel', '0539 846 94 93'],
    ['maidan.hafta', '1. şube: hafta içi saatleri', 'saat', '08:30-21:30'],
    ['maidan.cmt', '1. şube: cumartesi', 'saat', '09:00-18:00'],
    ['maidan.paz', '1. şube: pazar', 'saat', 'Kapalı'],
    ['smk.ad', '2. şube: ad', 'text', 'SMK Tower'],
    ['smk.adres', '2. şube: adres', 'area', 'Konutkent Mah., 3028. Cad., No 6/15, Kat 3, 06510 Çankaya / Ankara'],
    ['smk.tel', '2. şube: telefon', 'tel', '0531 385 68 17'],
    ['smk.hafta', '2. şube: hafta içi saatleri', 'saat', '08:00-22:00'],
    ['smk.cmt', '2. şube: cumartesi', 'saat', '08:00-22:00'],
    ['smk.paz', '2. şube: pazar', 'saat', '08:00-22:00'],
  ] },
];
export const FIELDS = Object.fromEntries(GROUPS.flatMap(g => g.alanlar.map(a => [a[0], { label: a[1], tur: a[2], def: a[3] }])));
