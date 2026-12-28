import { h, $, $$ } from './dom.js';
import { TYPES, BRANCHES, IMAGES, GROUPS, FIELDS } from './content.js';
import * as db from './store.js';
import { wizard, gunSeridi, gorunur, kisi } from './wizard.js';

const kok = $('#panel'), dlg = $('#dlg'), tost = $('#tost');
const ui = { tab: null, gun: db.today(), sube: 'maidan', ara: '', grup: 0 };
let wz = null, dlgFn = null, tz;

/* ---------- yardımcılar ---------- */
function de(r) { if (tost.showPopover) { if (tost.matches(':popover-open')) tost.hidePopover(); tost.showPopover(); } tost.textContent = r.msg; tost.className = 'tost acik' + (r.ok ? '' : ' hata'); clearTimeout(tz); tz = setTimeout(() => { tost.className = 'tost'; }, r.ok ? 3200 : 5200); return r; }
const d = (ad, onclick, sinif = '', k) => h('button', { type: 'button', class: 'd ' + sinif, onclick, 'data-k': k || ad }, ad);
const du = s => h('em', { class: 'du du-' + s.k }, s.t);
const ozet = s => `${db.typeName(s.type)}, ${c(s.branch + '.ad')}`;
const { c } = db;
function ac(fn) { dlgFn = fn; dlgCiz(); if (!dlg.open) dlg.showModal(); }
function dlgCiz() { const k = document.activeElement?.dataset?.k; dlg.replaceChildren(h('button', { type: 'button', class: 'kapat', 'aria-label': 'Pencereyi kapat', onclick: () => dlg.close() }, '×'), h('div', { class: 'dlg-ic' }, dlgFn())); if (k) $(`[data-k="${CSS.escape(k)}"]`, dlg)?.focus(); }
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); dlg.addEventListener('close', () => { dlgFn = null; ciz(); });
const sor = (baslik, metin, evet, fn) => ac(() => [h('h2', null, baslik), h('p', null, metin), h('div', { class: 'yan' }, d(evet, () => { dlg.close(); fn(); }, 'd-ana'), d('Vazgeç', () => dlg.close(), 'd-bos'))]);
const alan = (etiket, el) => h('label', { class: 'alan' }, h('span', null, etiket), el);
const sec = (deger, liste, onchange, k) => h('select', { onchange, 'data-k': k }, liste.map(([v, a]) => h('option', { value: v, selected: v === deger }, a)));

/* ---------- giriş ---------- */
function giris() {
  const kart = (rol, ad, metin, liste) => {
    const s = sec(liste[0]?.[0], liste, null, 'kim-' + rol);
    return h('section', { class: 'rol' }, h('h2', null, ad), h('p', null, metin), liste.length > 1 && alan('Kim olarak?', s), d(`Örnek ${ad.toLocaleLowerCase('tr')} olarak gir`, () => { ui.tab = null; ui.gun = db.today(); db.login(rol, s.value); scrollTo(0, 0); }, 'd-ana'));
  };
  return h('div', { class: 'giris' }, h('h1', null, 'Nasıl girmek istersiniz?'), h('p', { class: 'alt-yazi' }, 'Şifre gerekmez. Üyeler, dersler ve paketler ', etiket(), ' olarak hazırlandı.'),
    h('div', { class: 'roller' },
      kart('uye', 'Üye', 'Derslerinizi görün, yeni ders alın.', db.members().slice(0, 3).map(m => [m.id, m.name])),
      kart('egitmen', 'Eğitmen', 'Kendi gününüzü ve katılımcıları görün.', db.trainers().filter(t => t.active).map(t => [t.id, t.name])),
      kart('yonetici', 'Yönetici', 'İki şubeyi, üyeleri ve siteyi yönetin.', [['y', 'Yönetici']])),
    h('p', { class: 'geri-link' }, h('a', { href: 'randevu.html' }, 'Üye değilim, randevu almak istiyorum')));
}
const etiket = () => h('span', { class: 'ornek' }, 'ÖRNEK VERİ');

/* ---------- üye ---------- */
function uye(id) {
  const m = db.member(id), r = db.rights(id);
  return { ad: m.name, sekmeler: [['derslerim', 'Derslerim'], ['al', 'Ders al']], govde: { al: el => { wz = wizard(el, { uye: id, bitti: x => { de(x); if (x.ok) { ui.tab = 'derslerim'; ciz(); scrollTo(0, 0); } } }); }, derslerim: () => {
    const hepsi = db.bookingsOf(id).map(b => ({ b, s: db.slot(b.slot) }));
    const gelen = hepsi.filter(x => db.isActive(x.b) && !db.isPast(x.s) && !x.b.attend), eski = hepsi.filter(x => !gelen.includes(x)).reverse();
    return h('div', { class: 'dar' },
      h('section', { class: 'hak' }, halka(r), h('div', null, h('h1', null, r.left ? `${r.left} dersiniz var` : 'Ders hakkınız bitti'), h('p', null, r.planned ? `${r.planned} tanesi planlandı, ${r.free} tanesini kullanabilirsiniz.` : 'Hepsini dilediğiniz güne planlayabilirsiniz.'), r.free > 0 ? d('Ders al', () => sekme('al'), 'd-ana') : h('p', { class: 'not' }, 'Yeni ders için paketinizi stüdyoda yenileyebilirsiniz.'))),
      h('h2', null, 'Yaklaşan dersler'),
      gelen.length ? gelen.map(({ b, s }) => h('article', { class: 'kart ders-kart' }, tarih(s), h('div', { class: 'orta' }, h('h3', null, db.typeName(s.type)), h('p', null, `${c(s.branch + '.ad')}, ${db.trainer(s.trainer).name}`), h('em', { class: 'du du-' + (b.status === 'onayli' ? 'uygun' : 'az') }, b.status === 'onayli' ? 'Onaylandı' : 'Onay bekliyor')), d('İptal et', () => iptal(b, s), 'd-bos kucuk', 'iptal' + b.id))) : h('p', { class: 'bos' }, 'Planlı dersiniz yok.'),
      eski.length > 0 && h('details', { class: 'gecmis' }, h('summary', null, 'Geçmiş ve iptal edilenler'), eski.map(({ b, s }) => h('p', null, `${db.fmtDay(s.date, { day: 'numeric', month: 'long' })} ${s.time}, ${db.typeName(s.type)}: `, h('b', null, b.attend === 'geldi' ? 'Katıldınız' : b.attend ? 'Katılmadınız' : b.status === 'red' ? 'Onaylanmadı' : b.status === 'iptal' ? 'İptal edildi' : b.status === 'bekliyor' ? 'Onaylanmadan geçti' : 'Tamamlandı'), b.charged ? ' (1 ders kullanıldı)' : ''))));
  } } };
}
const iptal = (b, s) => sor('Bu dersi iptal edelim mi?', `${db.fmtDay(s.date)}, ${s.time}. ` + (db.isLate(b) ? `Derse ${db.rules().cancelHours} saatten az kaldı; iptal ederseniz 1 ders hakkınız kullanılmış sayılır.` : 'Ders hakkınız geri gelir.'), 'Evet, iptal et', () => de(db.cancel(b.id)));
const tarih = s => h('div', { class: 'tarih' }, h('span', null, s.date === db.today() ? 'Bugün' : db.fmtDay(s.date, { weekday: 'long' })), h('b', null, s.time), h('span', null, db.fmtDay(s.date, { day: 'numeric', month: 'long' })));
function halka(r) {
  const el = h('div', { class: 'halka-s', role: 'img', 'aria-label': `${r.total} dersten ${r.left} ders kaldı` }, h('b', null, String(r.left)), h('span', null, `/ ${r.total}`));
  el.style.setProperty('--o', r.total ? Math.max(0, r.left) / r.total : 0); return el;
}

/* ---------- eğitmen ---------- */
function egitmen(id) {
  const t = db.trainer(id);
  return { ad: t.name, sekmeler: [], govde: { gun: () => {
    const l = db.slotsOn(ui.gun, { trainer: id }).filter(s => s.open || db.activeOf(s.id).length), kisiSay = l.reduce((n, s) => n + db.activeOf(s.id).filter(b => b.status === 'onayli').length, 0);
    const sube = BRANCHES.map(b => db.hours(b.id, ui.gun)).filter(Boolean), bas = Math.min(...sube.map(x => x.from)), son = Math.max(...sube.map(x => x.to)), saatler = [];
    for (let m = Math.ceil(bas / 60) * 60; m + 60 <= son; m += 60) saatler.push(db.hhmm(m));
    return h('div', { class: 'dar' }, h('h1', null, ui.gun === db.today() ? 'Bugünkü dersleriniz' : db.fmtDay(ui.gun)), h('p', { class: 'alt-yazi' }, l.length ? `${l.length} ders, ${kisiSay} kişi` : 'Bu gün dersiniz yok.'),
      gunSeridi({ secili: ui.gun, sec: g => { ui.gun = g; ciz(); } }),
      l.map(s => { const bs = db.activeOf(s.id).filter(b => b.status === 'onayli'); return h('article', { class: 'kart' }, h('header', null, h('b', { class: 'saat-b' }, s.time), h('div', null, h('h3', null, db.typeName(s.type)), h('p', null, c(s.branch + '.ad'))), h('span', { class: 'say' }, `${bs.length} / ${s.cap} kişi`)),
        bs.length ? h('ul', { class: 'yoklama' }, bs.map(b => h('li', null, h('span', null, db.member(b.member).name), ['geldi', 'gelmedi'].map(v => h('button', { type: 'button', class: 'sec-d ' + v, 'aria-pressed': String(b.attend === v), 'data-k': b.id + v, onclick: () => { const yap = () => de(db.attend(b.id, v)); db.isPast(s) || b.attend ? yap() : sor('Ders henüz başlamadı', `${db.member(b.member).name} için yine de “${v === 'geldi' ? 'Geldi' : 'Gelmedi'}” işaretlensin mi?`, 'Evet, işaretle', yap); } }, v === 'geldi' ? 'Geldi' : 'Gelmedi'))))) : h('p', { class: 'soluk' }, 'Onaylı katılımcı yok.')); }),
      h('h2', null, 'Müsait olmadığınız saatler'), h('p', { class: 'alt-yazi' }, 'Kapatmak istediğiniz saate dokunun. Yeniden dokununca açılır.'),
      h('div', { class: 'saatler' }, saatler.map(z => { const k = db.isBlocked(id, ui.gun, z), dv = l.some(s => s.open && db.activeOf(s.id).length && Math.abs(db.mins(s.time) - db.mins(z)) < 60), gec = db.isPast({ date: ui.gun, time: z }); return h('button', { type: 'button', class: 'saat musait' + (k ? ' kapandi' : ''), 'aria-pressed': String(k), disabled: dv || (gec && !k), 'data-k': 'z' + z, onclick: () => de(db.toggleBlock(id, ui.gun, z)) }, h('b', null, z), h('span', null, k ? 'Kapalı' : dv ? 'Ders var' : gec ? 'Geçti' : 'Müsait')); })));
  } } };
}

/* ---------- yönetici ---------- */
function yonetici() {
  const n = db.pending().length;
  return { ad: 'Yönetici', sekmeler: [['gun', 'Günlük takvim'], ['talep', n ? `Talepler (${n})` : 'Talepler'], ['uyeler', 'Üyeler'], ['ekip', 'Eğitmenler'], ['site', 'Site içeriği'], ['ayar', 'Ayarlar']], govde: { gun: yGun, talep: yTalep, uyeler: yUyeler, ekip: yEkip, site: ySite, ayar: yAyar } };
}
function yGun() {
  return h('div', null, h('div', { class: 'bas-satir' }, h('h1', null, ui.gun === db.today() ? 'Bugün' : db.fmtDay(ui.gun)), d('Ders aç', () => dersAc(), 'd-ana')),
    gunSeridi({ secili: ui.gun, sec: g => { ui.gun = g; ciz(); } }),
    h('div', { class: 'sube-sec', role: 'group', 'aria-label': 'Şube' }, BRANCHES.map(b => h('button', { type: 'button', 'aria-pressed': String(ui.sube === b.id), 'data-k': 'sb' + b.id, onclick: () => { ui.sube = b.id; ciz(); } }, c(b.id + '.ad')))),
    h('div', { class: 'iki-sube' }, BRANCHES.map(b => { const l = db.slotsOn(ui.gun, { branch: b.id }); return h('section', { class: ui.sube === b.id ? 'secili' : '' }, h('h2', null, c(b.id + '.ad')), l.length ? l.map(s => h('button', { type: 'button', class: 'satir' + (s.open ? '' : ' soluk'), 'data-k': s.id, onclick: () => dersDetay(s.id) }, h('b', null, s.time), h('span', { class: 'orta' }, h('span', null, db.typeName(s.type)), h('small', null, `${db.trainer(s.trainer).name}, ${db.activeOf(s.id).length} / ${s.cap} kişi`)), db.isPast(s) && s.open ? h('em', { class: 'du du-kapali' }, 'Geçti') : du(db.status(s)))) : h('p', { class: 'bos' }, db.hours(b.id, ui.gun) ? 'Bu gün ders yok.' : 'Şube bu gün kapalı.')); })));
}
function dersAc() {
  const v = { date: ui.gun, time: '', branch: ui.sube, type: 'ozel', trainer: db.trainers().find(t => t.active)?.id };
  ac(() => {
    const saatler = db.startTimes(v.branch, v.date); if (!saatler.includes(v.time)) v.time = saatler[0] || '';
    const s = (k, l) => sec(v[k], l, e => { v[k] = e.target.value; dlgCiz(); }, 'da' + k);
    return [h('h2', null, 'Yeni ders aç'), alan('Şube', s('branch', BRANCHES.map(b => [b.id, c(b.id + '.ad')]))), alan('Gün', s('date', Array.from({ length: db.WINDOW }, (_, i) => db.addDays(db.today(), i)).map(x => [x, db.fmtDay(x)]))),
      saatler.length ? alan('Saat', s('time', saatler.map(x => [x, x]))) : h('p', { class: 'not' }, 'Şube bu gün için kapalı. Başka bir gün seçin.'), alan('Ders', s('type', TYPES.map(t => [t.id, `${db.typeName(t.id)} (${kisi(t).toLocaleLowerCase('tr')})`]))), alan('Eğitmen', s('trainer', db.trainers().filter(t => t.active).map(t => [t.id, t.name]))),
      h('button', { type: 'button', class: 'd d-ana buyuk', disabled: !saatler.length, 'data-k': 'dersi-ac', onclick: () => { const r = de(db.addSlot(v)); if (r.ok) { ui.gun = v.date; ui.sube = v.branch; dlg.close(); ciz(); } } }, 'Dersi aç')];
  });
}
function dersDetay(id) {
  let ekle = '';
  ac(() => {
    const s = db.slot(id), bs = db.activeOf(id), gec = db.isPast(s), uygun = db.members().filter(m => !bs.some(b => b.member === m.id) && db.rights(m.id).free > 0); if (!uygun.some(m => m.id === ekle)) ekle = uygun[0]?.id;
    return [h('h2', null, `${s.time}, ${db.typeName(s.type)}`), h('p', { class: 'alt-yazi' }, `${db.fmtDay(s.date)}, ${c(s.branch + '.ad')}, ${db.trainer(s.trainer).name} `, du(db.status(s))),
      s.open && h('div', { class: 'konten' }, h('span', null, 'Kontenjan'), h('button', { type: 'button', 'aria-label': 'Kontenjanı azalt', 'data-k': 'k-', onclick: () => de(db.setCap(id, s.cap - 1)) }, '−'), h('b', null, `${bs.length} / ${s.cap}`), h('button', { type: 'button', 'aria-label': 'Kontenjanı artır', 'data-k': 'k+', onclick: () => de(db.setCap(id, s.cap + 1)) }, '+')),
      bs.length ? h('ul', { class: 'yoklama' }, bs.map(b => h('li', null, h('span', null, db.member(b.member).name, h('small', null, b.attend === 'geldi' ? 'Geldi' : b.attend ? 'Gelmedi' : b.status === 'onayli' ? 'Onaylı' : 'Onay bekliyor')), b.status === 'bekliyor' && !gec && h('button', { type: 'button', class: 'sec-d', 'data-k': 'o' + b.id, onclick: () => de(db.approve(b.id)) }, 'Onayla'), !b.attend && h('button', { type: 'button', class: 'sec-d', 'data-k': 'c' + b.id, onclick: () => de(db.cancel(b.id, true)) }, 'Çıkar')))) : h('p', { class: 'soluk' }, 'Henüz kayıt yok.'),
      s.open && !gec && bs.length < s.cap && uygun.length > 0 && h('div', { class: 'yan ekle' }, alan('Üye ekle', sec(ekle, uygun.map(m => [m.id, m.name]), e => { ekle = e.target.value; }, 'ue')), d('Derse ekle', () => de(db.book(id, ekle, 'onayli')), 'd-bos')),
      !gec && (s.open ? d('Dersi kapat', () => bs.length ? sor('Ders kapatılsın mı?', `${bs.length} üyenin kaydı iptal edilir, ders hakları geri gelir.`, 'Evet, kapat', () => de(db.setOpen(id, false))) : de(db.setOpen(id, false)), 'd-tehlike') : d('Dersi yeniden aç', () => de(db.setOpen(id, true)), 'd-ana'))];
  });
}
function yTalep() {
  const l = db.pending();
  return h('div', { class: 'dar' }, h('h1', null, l.length ? `${l.length} talep onayınızı bekliyor` : 'Bekleyen talep yok'), l.map(b => { const s = db.slot(b.slot); return h('article', { class: 'kart ders-kart' }, tarih(s), h('div', { class: 'orta' }, h('h3', null, db.member(b.member).name), h('p', null, ozet(s)), h('p', { class: 'soluk' }, `${db.trainer(s.trainer).name}, ${db.activeOf(s.id).length} / ${s.cap} kişi`)), h('div', { class: 'yan' }, d('Onayla', () => de(db.approve(b.id)), 'd-ana kucuk', 'on' + b.id), d('Geri çevir', () => de(db.reject(b.id)), 'd-bos kucuk', 'rd' + b.id))); }),
    !l.length && h('p', { class: 'bos' }, 'Üyelerin yeni ders talepleri burada görünür.'));
}
function yUyeler() {
  const q = ui.ara.toLocaleLowerCase('tr'), l = db.members().filter(m => m.name.toLocaleLowerCase('tr').includes(q));
  return h('div', { class: 'dar' }, h('div', { class: 'bas-satir' }, h('h1', null, 'Üyeler ve paketler'), d('Üye ekle', () => { const ad = h('input', { maxlength: 60, placeholder: 'Örnek: Selin Örnek', autocomplete: 'off' }), p = h('input', { type: 'number', min: 1, max: 200, value: '8', inputmode: 'numeric' }); ac(() => [h('h2', null, 'Yeni üye'), h('p', { class: 'not' }, 'Örnek sürüm: gerçek kişi adı yazmayın.'), alan('Ad', ad), alan('Paketteki ders sayısı', p), d('Üyeyi ekle', () => { if (de(db.addMember(ad.value, p.value)).ok) dlg.close(); }, 'd-ana buyuk')]); }, 'd-ana')),
    alan('Üye ara', h('input', { type: 'search', value: ui.ara, 'data-k': 'ara', oninput: e => { ui.ara = e.target.value; ciz(); } })),
    l.map(m => { const r = db.rights(m.id); return h('article', { class: 'kart uye-kart' }, h('div', { class: 'orta' }, h('h3', null, m.name), h('p', null, `Kalan ${r.left} ders`, r.planned ? `, ${r.planned} tanesi planlı` : '')), h('div', { class: 'yan' }, d('−1', () => de(db.addRights(m.id, -1)), 'd-bos kucuk', 'e1' + m.id), d('+1', () => de(db.addRights(m.id, 1)), 'd-bos kucuk', 'a1' + m.id), d('+8 paket', () => de(db.addRights(m.id, 8)), 'd-bos kucuk', 'a8' + m.id))); }), !l.length && h('p', { class: 'bos' }, 'Bu adla üye bulunamadı.'));
}
function yEkip() {
  return h('div', { class: 'dar' }, h('div', { class: 'bas-satir' }, h('h1', null, 'Eğitmenler'), d('Eğitmen ekle', () => { const ad = h('input', { maxlength: 60, placeholder: 'Örnek: Eğitmen E', autocomplete: 'off' }); ac(() => [h('h2', null, 'Yeni eğitmen'), alan('Ad', ad), d('Eğitmeni ekle', () => { if (de(db.addTrainer(ad.value)).ok) dlg.close(); }, 'd-ana buyuk')]); }, 'd-ana')),
    h('p', { class: 'alt-yazi' }, 'Takvimdeki örnek eğitmenler. Sitede görünen ekip “Site içeriği” bölümünden değişir.'),
    db.trainers().map(t => h('article', { class: 'kart uye-kart' }, h('div', { class: 'orta' }, h('h3', null, t.name), h('p', null, t.active ? `Bugün ${db.slotsOn(db.today(), { trainer: t.id }).filter(s => s.open).length} dersi var` : 'Pasif')), d(t.active ? 'Pasif yap' : 'Etkinleştir', () => de(db.setTrainerActive(t.id, !t.active)), 'd-bos kucuk', 'ta' + t.id))));
}
function ySite() {
  const g = GROUPS[ui.grup], degisen = {};
  const giris = ([k, ad, tur]) => {
    if (tur === 'img') return gorselSec(k, ad, degisen);
    const el = h(tur === 'area' ? 'textarea' : 'input', { maxlength: 400, rows: tur === 'area' ? 3 : null, inputmode: tur === 'tel' ? 'tel' : null, 'data-alan': k, oninput: e => { degisen[k] = e.target.value; } }); el.value = c(k); return alan(ad, el);
  };
  return h('div', { class: 'dar' }, h('h1', null, 'Site içeriği'), h('p', { class: 'alt-yazi' }, 'Kaydettiğiniz değişiklik bu tarayıcıda sitede hemen görünür. ', h('a', { href: './', target: '_blank' }, 'Siteyi aç')),
    h('div', { class: 'sube-sec hep', role: 'group', 'aria-label': 'Bölüm' }, GROUPS.map((x, i) => h('button', { type: 'button', 'aria-pressed': String(i === ui.grup), 'data-k': 'gr' + i, onclick: () => { ui.grup = i; ciz(); } }, x.ad))),
    h('form', { class: 'form', onsubmit: e => { e.preventDefault(); de(db.setContent(degisen)); } }, g.alanlar.map(giris), h('div', { class: 'yan' }, h('button', { type: 'submit', class: 'd d-ana', 'data-k': 'kaydet' }, 'Kaydet'), d('Bu bölümü ilk hâline döndür', () => de(db.setContent(Object.fromEntries(g.alanlar.map(a => [a[0], FIELDS[a[0]].def])))), 'd-bos'))));
}
function gorselSec(k, ad, degisen) {
  const on = h('img', { src: db.imgSrc(c(k)), alt: '', class: 'on-izleme' });
  const isaret = v => { degisen[k] = v; on.src = db.imgSrc(v); $$('button', kutu).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };
  const kutu = h('div', { class: 'kucukler' }, IMAGES.map((v, i) => h('button', { type: 'button', 'data-v': v, 'aria-pressed': String(v === c(k)), 'aria-label': `Fotoğraf ${i + 1}`, onclick: () => isaret(v) }, h('img', { src: `img/${v}.webp`, alt: '', loading: 'lazy' }))));
  const dosya = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', onchange: async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const b = await createImageBitmap(f), o = Math.min(1, 1600 / Math.max(b.width, b.height)), cv = h('canvas', { width: Math.round(b.width * o), height: Math.round(b.height * o) }); cv.getContext('2d').drawImage(b, 0, 0, cv.width, cv.height); isaret(cv.toDataURL('image/jpeg', .8)); } catch { de({ ok: false, msg: 'Bu dosya açılamadı. JPG, PNG ya da WebP seçin.' }); }
  } });
  return h('fieldset', null, h('legend', null, ad), on, kutu, alan('Ya da cihazınızdan seçin', dosya));
}
function yAyar() {
  const s = h('input', { type: 'number', min: 0, max: 72, inputmode: 'numeric', value: String(db.rules().cancelHours) });
  return h('div', { class: 'dar' }, h('h1', null, 'Ayarlar'), h('h2', null, 'İptal kuralı'), h('p', { class: 'alt-yazi' }, 'Dersten kaç saat öncesine kadar iptalde ders hakkı geri gelsin? Buradaki süre örnektir.'), h('div', { class: 'yan ekle' }, alan('Saat', s), d('Kuralı kaydet', () => de(db.setCancelHours(s.value)), 'd-ana')),
    h('h2', null, 'Örnek veri'), h('p', { class: 'alt-yazi' }, 'Üyeler, dersler, talepler ve site içeriğindeki değişiklikler ilk hâline döner.'), sifirla());
}
const sifirla = () => d('Örnek veriyi sıfırla', () => sor('Her şey ilk hâline dönsün mü?', 'Bu tarayıcıda yaptığınız bütün denemeler silinir.', 'Evet, sıfırla', () => de(db.reset())), 'd-tehlike');

/* ---------- çizim ---------- */
const sekme = t => { ui.tab = t; ciz(); scrollTo(0, 0); };
function ciz() {
  const s = db.session(), gecerli = s && (s.role === 'yonetici' || (s.role === 'uye' ? db.member(s.id) : s.role === 'egitmen' && db.trainer(s.id)));
  $('#cikis').hidden = !gecerli; $('#sifirla-alt').hidden = false;
  if (!gecerli) { wz = null; $('#kim').textContent = ''; kok.replaceChildren(giris()); return; }
  const v = s.role === 'uye' ? uye(s.id) : s.role === 'egitmen' ? egitmen(s.id) : yonetici();
  if (!v.govde[ui.tab]) ui.tab = Object.keys(v.govde).includes('derslerim') ? 'derslerim' : 'gun';
  $('#kim').replaceChildren(v.ad, ' ', etiket());
  if (ui.tab === 'al' && wz && $('.wz', kok)) { wz.ciz(); return; }
  const ak = document.activeElement, k = ak?.dataset?.k, kon = ak?.type === 'search' ? ak.selectionStart : null, kay = $('.gunler', kok)?.scrollLeft, nav = $('.sekmeler', kok)?.scrollLeft;
  const govde = h('div', { class: 'govde' });
  kok.replaceChildren(...[v.sekmeler.length > 0 && h('nav', { class: 'sekmeler', 'aria-label': 'Panel bölümleri' }, v.sekmeler.map(([t, ad]) => h('button', { type: 'button', 'aria-current': ui.tab === t ? 'page' : null, 'data-k': 't' + t, onclick: () => sekme(t) }, ad))), govde].filter(Boolean));
  if (ui.tab === 'al') v.govde.al(govde); else { wz = null; govde.append(v.govde[ui.tab]()); }
  if (kay != null && $('.gunler', kok)) $('.gunler', kok).scrollLeft = kay; else gorunur(kok);
  if (nav && $('.sekmeler', kok)) $('.sekmeler', kok).scrollLeft = nav;
  if (k && !dlg.open) { const e = $(`[data-k="${CSS.escape(k)}"]`, kok); e?.focus({ preventScroll: true }); if (kon != null) e?.setSelectionRange(kon, kon); }
}
$('#cikis').addEventListener('click', () => { ui.tab = null; db.logout(); });
$('#sifirla-alt').append(sifirla());
db.subscribe(() => { ciz(); if (dlgFn && dlg.open) dlgCiz(); });
ciz();
