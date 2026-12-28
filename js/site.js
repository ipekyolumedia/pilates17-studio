import { h, $, $$, calm } from './dom.js';
import { TYPES, BRANCHES } from './content.js';
import { c, imgSrc, digits, subscribe } from './store.js';

const waLink = (msg = 'Merhaba, Pilates17 dersleri hakkında bilgi almak istiyorum.') => `https://wa.me/${digits(c('iletisim.whatsapp'))}?text=${encodeURIComponent(msg)}`;
const kac = n => n === 1 ? 'Birebir' : n === 2 ? '1–2 kişi' : `En çok ${n} kişi`;
const saat = v => v.replace('-', '–');
let acik = 'ozel';

function dersler() {
  const kisi = { duo: '2 kişi', cocuk: '' };
  const foto = $('#ders-foto'); foto.replaceChildren(...TYPES.map(t => h('img', { src: `img/${t.img}.webp`, alt: '', loading: 'lazy', class: t.id === acik ? 'acik' : null, 'data-id': t.id })));
  $('#ders-liste').replaceChildren(...TYPES.map(t => h('li', { class: 'ders' + (t.id === acik ? ' acik' : ''), 'data-id': t.id },
    h('h3', null, h('button', { type: 'button', 'aria-expanded': String(t.id === acik), 'aria-controls': 'd-' + t.id, onclick: () => sec(t.id) }, c(`ders.${t.id}.ad`), h('small', null, kisi[t.id] ?? kac(t.cap)))),
    h('div', { class: 'ders-ic', id: 'd-' + t.id }, h('div', null, h('p', null, c(`ders.${t.id}.metin`)), h('img', { src: `img/${t.img}.webp`, alt: '', loading: 'lazy' }), h('a', { href: `randevu.html?ders=${t.id}` }, 'Bu ders için randevu al'))))));
}
function sec(id) {
  acik = acik === id && innerWidth <= 900 ? '' : id;
  $$('.ders').forEach(d => { const a = d.dataset.id === acik; d.classList.toggle('acik', a); $('button', d).setAttribute('aria-expanded', a); });
  if (acik) $$('#ders-foto img').forEach(i => i.classList.toggle('acik', i.dataset.id === acik));
}
function subeler() {
  $('#sube-iki').replaceChildren(...BRANCHES.map(b => {
    const ad = c(b.id + '.ad'), tel = c(b.id + '.tel');
    const harita = h('div', { class: 'harita' }, h('div', null, h('button', { type: 'button', class: 'd d-bos', onclick: () => harita.replaceChildren(h('iframe', { src: `https://www.google.com/maps?q=${b.geo}&z=16&hl=tr&output=embed`, title: `${ad} şubesi haritası`, loading: 'lazy', referrerpolicy: 'no-referrer-when-downgrade' })) }, 'Haritayı göster'), h('small', null, 'Harita Google’dan yüklenir.')));
    return h('article', { class: 'sube' }, h('h3', null, ad), h('address', null, c(b.id + '.adres')),
      h('dl', null, h('dt', null, 'Hafta içi'), h('dd', null, saat(c(b.id + '.hafta'))), h('dt', null, 'Cumartesi'), h('dd', null, saat(c(b.id + '.cmt'))), h('dt', null, 'Pazar'), h('dd', null, saat(c(b.id + '.paz'))),
        h('dt', null, 'Telefon'), h('dd', null, h('a', { href: 'tel:+' + digits(tel) }, tel))),
      h('div', { class: 'dugmeler' }, h('a', { class: 'd d-ana', href: `randevu.html?sube=${b.id}` }, 'Bu şubeden randevu al'), h('a', { class: 'd d-bos', href: b.map, target: '_blank', rel: 'noopener' }, 'Yol tarifi')), harita);
  }));
}
function doldur() {
  $$('[data-c]').forEach(e => { e.textContent = c(e.dataset.c); });
  $$('[data-wa]').forEach(a => { a.href = waLink(); a.target = '_blank'; a.rel = 'noopener'; });
  const g = $('[data-img]'), src = imgSrc(c('hero.gorsel')); if (g.getAttribute('src') !== src) { g.removeAttribute('srcset'); g.src = src; }
  dersler(); subeler();
}
doldur(); subscribe(doldur);

// Halka → tam ekran
const sahne = $('#sahne'), ust = $('.ust'); let bekle = false;
function kaydir() {
  bekle = false;
  const p = calm() ? 0 : Math.min(1, Math.max(0, scrollY / (sahne.offsetHeight - innerHeight)));
  sahne.style.setProperty('--p', p.toFixed(4)); sahne.classList.toggle('gecti', p > .22);
  ust.classList.toggle('acik', scrollY > sahne.offsetHeight - 80);
}
addEventListener('scroll', () => { if (!bekle) { bekle = true; requestAnimationFrame(kaydir); } }, { passive: true }); addEventListener('resize', kaydir); kaydir();

// Nefes halkası: basılı tut → al, bırak → ver
const n = $('#nefes'), yazi = $('span', n); let t0 = 0, sayi = 0;
const al = () => { if (n.classList.contains('al')) return; n.classList.add('al'); t0 = Date.now(); yazi.textContent = 'Nefes alın'; };
const ver = () => { if (!n.classList.contains('al')) return; n.classList.remove('al'); if (Date.now() - t0 < 1200) { yazi.textContent = 'Biraz daha uzun tutun'; return; } sayi++; yazi.textContent = 'Nefes verin'; const s = sayi; setTimeout(() => { if (s === sayi && !n.classList.contains('al')) yazi.textContent = sayi % 3 ? `${3 - sayi % 3} kez daha` : 'Derse hazırsınız'; }, 3200); };
n.addEventListener('pointerdown', e => { n.setPointerCapture(e.pointerId); al(); }); ['pointerup', 'pointercancel', 'blur'].forEach(e => n.addEventListener(e, ver));
n.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); al(); } }); n.addEventListener('keyup', ver); n.addEventListener('contextmenu', e => e.preventDefault());

$$('[data-kay]').forEach(b => b.addEventListener('click', () => { const s = $('#' + b.dataset.hedef); s.scrollBy({ left: b.dataset.kay * s.clientWidth * .7, behavior: calm() ? 'auto' : 'smooth' }); }));
const film = $('#film'); if (calm()) film.controls = true; else new IntersectionObserver(([e]) => e.isIntersecting ? film.play().catch(() => { film.controls = true; }) : film.pause(), { threshold: .4 }).observe(film);
