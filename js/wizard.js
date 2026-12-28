// Randevu adımları: şube → ders → gün ve saat → onay. Ziyaretçi ve üye aynı ekranı kullanır.
import { h, $ } from './dom.js';
import { TYPES, BRANCHES } from './content.js';
import * as db from './store.js';

const { c } = db;
export const kisi = t => t.id === 'duo' ? 'İki kişi' : t.id === 'grup' ? 'En çok beş kişi' : t.id === 'cocuk' ? 'Bir ya da iki kişi' : 'Birebir';
const bolum = t => t < '12:00' ? 'Sabah' : t < '17:00' ? 'Öğleden sonra' : 'Akşam';
const SORU = ['Hangi stüdyoya gelmek istersiniz?', 'Hangi dersi istersiniz?', 'Ne zaman gelmek istersiniz?', 'Her şey doğru mu?'];

// Yatay gün şeridi (panellerde de kullanılır)
export function gunSeridi({ secili, sec, bos = () => '', geri = 0 }) {
  const gunler = Array.from({ length: db.WINDOW + geri }, (_, i) => db.addDays(db.today(), i - geri));
  return h('div', { class: 'gunler', role: 'group', 'aria-label': 'Gün seçin', 'data-kay': 'gun' }, gunler.map(d => {
    const kapali = bos(d);
    return h('button', { type: 'button', class: 'gun', disabled: !!kapali, 'aria-pressed': String(d === secili), 'aria-label': db.fmtDay(d) + (kapali ? ', ' + kapali : ''), 'data-k': 'gun' + d, onclick: () => sec(d) },
      h('span', null, d === db.today() ? 'Bugün' : db.fmtDay(d, { weekday: 'short' })), h('b', null, String(+d.slice(8))), h('span', null, kapali || db.fmtDay(d, { month: 'short' })));
  }));
}
export const gorunur = kok => { const g = $('.gun[aria-pressed=true]', kok); if (g) g.parentNode.scrollLeft = g.offsetLeft - 60; };

export function wizard(kok, { uye = null, sube, ders, bitti } = {}) {
  const st = { adim: 0, sube: null, ders: null, egitmen: '', gun: null, saat: null, slot: null };
  if (BRANCHES.some(b => b.id === sube)) { st.sube = sube; st.adim = 1; }
  if (TYPES.some(t => t.id === ders)) { st.ders = ders; if (st.sube) st.adim = 2; }
  const ilk = st.adim;

  const git = n => { st.adim = n; history.pushState({ wz: n }, ''); ciz(true); };
  const geri = () => history.state?.wz > ilk ? history.back() : (st.adim = Math.max(0, st.adim - 1), history.replaceState({ wz: st.adim }, ''), ciz(true));
  const pop = e => { if (!kok.isConnected) return removeEventListener('popstate', pop); if (e.state?.wz != null) { st.adim = e.state.wz; ciz(true); } };
  history.replaceState({ wz: ilk }, ''); addEventListener('popstate', pop);

  const dersler = d => db.slotsOn(d, { branch: st.sube, type: st.ders, trainer: st.egitmen || null }).filter(s => s.open && !db.isPast(s));
  const saatler = d => db.startTimes(st.sube, d);
  const bosGun = d => uye ? (dersler(d).length ? '' : 'Yok') : saatler(d).length ? '' : db.hours(st.sube, d) ? 'Bitti' : 'Kapalı';
  const gunler = () => Array.from({ length: db.WINDOW }, (_, i) => db.addDays(db.today(), i));

  const secenek = (k, ad, alt, onclick, img) => h('button', { type: 'button', class: 'secenek' + (img ? ' resimli' : ''), 'data-k': k, onclick }, img && h('img', { src: `img/${img}.webp`, alt: '' }), h('span', null, h('b', null, ad), h('small', null, alt)));

  const adimlar = [
    () => h('div', { class: 'secenekler iki' }, BRANCHES.map((b, i) => secenek('sube' + b.id, c(b.id + '.ad'), c(b.id + '.adres'), () => { st.sube = b.id; st.gun = st.saat = null; git(st.ders && ders ? 2 : 1); }))),
    () => h('div', { class: 'secenekler' }, TYPES.map(t => secenek('ders' + t.id, db.typeName(t.id), kisi(t), () => { st.ders = t.id; st.gun = st.saat = null; git(2); }))),
    zaman, onay,
  ];

  function zaman() {
    if (!st.gun || bosGun(st.gun)) st.gun = gunler().find(d => !bosGun(d)) || null;
    const adlar = uye ? db.trainers().filter(t => t.active).map(t => [t.id, t.name]) : [1, 2, 3, 4].map(i => c(`ekip.${i}.ad`)).map(a => [a, a]);
    const secici = h('label', { class: 'egitmen' }, 'Eğitmen', h('select', { 'data-k': 'egitmen', onchange: e => { st.egitmen = e.target.value; ciz(); } }, h('option', { value: '' }, 'Fark etmez'), adlar.map(([v, a]) => h('option', { value: v, selected: v === st.egitmen }, a))));
    if (!st.gun) return h('div', null, secici, h('p', { class: 'bos' }, 'Önümüzdeki 14 günde bu seçimle ders yok. Başka bir eğitmen ya da ders türü deneyin.'));
    const grup = {};
    (uye ? dersler(st.gun) : saatler(st.gun).map(time => ({ time }))).forEach(s => (grup[bolum(s.time)] ??= []).push(s));
    return h('div', null, secici, gunSeridi({ secili: st.gun, bos: bosGun, sec: d => { st.gun = d; ciz(); } }),
      h('h2', { class: 'gun-adi' }, db.fmtDay(st.gun)),
      Object.entries(grup).map(([ad, l]) => h('div', { class: 'dilim' }, h('h3', null, ad), h('div', { class: 'saatler' + (uye ? ' genis' : '') }, l.map(s => {
        const d = uye && db.status(s, uye), kapali = uye && ['dolu', 'sizin', 'kapali'].includes(d.k);
        return h('button', { type: 'button', class: 'saat', disabled: kapali, 'data-k': 's' + (s.id || s.time), onclick: () => { st.saat = s.time; st.slot = s.id; git(3); } }, h('b', null, s.time), uye && h('span', null, db.trainer(s.trainer).name), uye && h('em', { class: 'du du-' + d.k }, d.t));
      })))));
  }

  function onay() {
    const s = uye && db.slot(st.slot), t = TYPES.find(x => x.id === st.ders), ne = `${db.fmtDay(st.gun, { day: 'numeric', month: 'long', weekday: 'long' })}, ${st.saat}`;
    const egt = uye ? db.trainer(s.trainer).name : st.egitmen || 'Fark etmez';
    const ozet = h('dl', { class: 'ozet' }, [['Stüdyo', c(st.sube + '.ad'), 0], ['Ders', db.typeName(st.ders), 1], [uye ? 'Zaman' : 'Tercih ettiğiniz zaman', ne, 2], ['Eğitmen', egt, 2]].map(([a, b, n]) => h('div', null, h('dt', null, a), h('dd', null, b), h('button', { type: 'button', class: 'yazi-d', 'aria-label': a + ' bilgisini değiştir', onclick: () => git(n) }, 'Değiştir'))));
    const hekim = (st.ders === 'hamile' || st.ders === 'saglik') && h('p', { class: 'not' }, 'Bu derslere hekiminizin onayıyla başlanır. Sağlık bilginizi mesaja yazmanıza gerek yok; stüdyoda konuşulur.');
    if (uye) {
      const r = db.rights(uye);
      return h('div', null, ozet, hekim, h('p', { class: 'not' }, `Paketinizden 1 ders ayrılır (şu an ${r.free} ders kullanabilirsiniz). Dersten ${db.rules().cancelHours} saat öncesine kadar iptal ederseniz hakkınız geri gelir.`),
        h('button', { type: 'button', class: 'd d-ana buyuk', 'data-k': 'gonder', onclick: () => { const x = db.book(st.slot, uye); bitti(x); if (!x.ok) { st.adim = 2; history.replaceState({ wz: 2 }, ''); ciz(true); } } }, 'Ders talebini gönder'));
    }
    const msg = ['Merhaba, Pilates17’den randevu almak istiyorum.', `Şube: ${c(st.sube + '.ad')}`, `Ders: ${db.typeName(st.ders)}`, `Tercih ettiğim zaman: ${ne}`, `Eğitmen: ${egt}`].join('\n');
    return h('div', null, ozet, hekim, st.ders === 'grup' && h('p', { class: 'not' }, 'Grup dersleri haftada iki gün, aynı gün ve saatlerde yapılır. İkinci günü stüdyoyla belirlersiniz.'),
      h('a', { class: 'd d-ana buyuk', id: 'wa', target: '_blank', rel: 'noopener', href: `https://wa.me/${db.digits(c('iletisim.whatsapp'))}?text=${encodeURIComponent(msg)}` }, 'WhatsApp’tan gönder'),
      h('p', { class: 'kesin' }, 'Mesajınız hazır; WhatsApp açılınca göndermeniz yeterli. ', h('b', null, 'Randevunuz stüdyo onaylayınca kesinleşir.')),
      h('p', { class: 'kesin' }, 'Telefonla da arayabilirsiniz: ', h('a', { href: 'tel:+' + db.digits(c(st.sube + '.tel')) }, c(st.sube + '.tel'))));
  }

  function ciz(odak) {
    if (!kok.isConnected) return;
    const k = document.activeElement?.dataset?.k, kay = $('.gunler', kok)?.scrollLeft;
    const bas = h('h1', { tabindex: '-1' }, SORU[st.adim]);
    kok.replaceChildren(h('div', { class: 'wz' },
      h('div', { class: 'wz-ust' }, st.adim > 0 ? h('button', { type: 'button', class: 'geri', onclick: geri }, '← Geri') : h('span'), h('p', null, `Adım ${st.adim + 1} / 4`)),
      h('div', { class: 'ilerleme', 'aria-hidden': 'true' }, SORU.map((_, i) => h('i', { class: i <= st.adim ? 'dolu' : null }))),
      bas, st.adim > 0 && st.adim < 3 && h('p', { class: 'secilen' }, [c(st.sube + '.ad'), st.adim > 1 && db.typeName(st.ders)].filter(Boolean).join(', ')),
      adimlar[st.adim]()));
    if (odak) { bas.focus({ preventScroll: true }); scrollTo(0, 0); gorunur(kok); }
    else { if (kay != null && $('.gunler', kok)) $('.gunler', kok).scrollLeft = kay; if (k) $(`[data-k="${CSS.escape(k)}"]`, kok)?.focus({ preventScroll: true }); }
  }
  ciz(); gorunur(kok);
  return { ciz };
}
