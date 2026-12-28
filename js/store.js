// TEK VERİ KATMANI. Ekranlar veriye yalnızca buradan ulaşır.
// Bu sürümde veri ziyaretçinin tarayıcısında (localStorage) durur; gerçek kullanımda bu dosya sunucu API'sine bağlanır.
import { TYPES, BRANCHES, IMAGES, FIELDS } from './content.js';

const KEY = 'p17.ornek.v1', SESSION = 'p17.oturum';
export const WINDOW = 14;
const mem = {};
const ls = {
  get(k) { try { return globalThis.localStorage.getItem(k); } catch { return mem[k] ?? null; } },
  set(k, v) { try { globalThis.localStorage.setItem(k, v); return true; } catch (e) { if (e?.name === 'QuotaExceededError') return false; mem[k] = v; return true; } },
  del(k) { try { globalThis.localStorage.removeItem(k); } catch { delete mem[k]; } },
};
const ok = (msg, extra) => ({ ok: true, msg, ...extra });
const no = msg => ({ ok: false, msg });

/* ---------- tarih ---------- */
let clock = () => new Date();
export const _setClock = f => { clock = f; };           // yalnızca test için
export const now = () => clock();
const p2 = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const addDays = (s, n) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + n); return iso(d); };
export const today = () => iso(now());
export const mins = t => +t.slice(0, 2) * 60 + +t.slice(3);
export const hhmm = m => `${p2(Math.floor(m / 60))}:${p2(m % 60)}`;
const at = (date, time) => new Date(`${date}T${time}:00`);
export const isPast = x => at(x.date, x.time) <= now();
export const fmtDay = (s, o = { day: 'numeric', month: 'long', weekday: 'long' }) => new Intl.DateTimeFormat('tr-TR', o).format(new Date(s + 'T12:00'));

/* ---------- içerik ---------- */
let S;
export const c = key => S.content[key] ?? FIELDS[key]?.def ?? '';
export const typeName = id => c(`ders.${id}.ad`);
export const branchName = id => c(`${id}.ad`);
export const imgSrc = v => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : IMAGES.includes(v) ? `img/${v}.webp` : 'img/studyo-5.webp';
export const digits = tel => { const d = String(tel).replace(/\D/g, ''); return d.startsWith('90') ? d : '90' + d.replace(/^0/, ''); };
export function hours(branch, date) {
  const w = new Date(date + 'T12:00').getDay();
  const m = /^(\d\d:\d\d)-(\d\d:\d\d)$/.exec(c(`${branch}.${w === 0 ? 'paz' : w === 6 ? 'cmt' : 'hafta'}`));
  return m && { from: mins(m[1]), to: mins(m[2]) };
}
export function startTimes(branch, date) {
  const h = hours(branch, date); if (!h) return [];
  const out = []; for (let m = Math.ceil(h.from / 60) * 60; m + 60 <= h.to; m += 60) out.push(hhmm(m));
  return out.filter(t => !isPast({ date, time: t }));
}
export function setContent(changes) {
  const next = {};
  for (const [k, raw] of Object.entries(changes)) {
    const f = FIELDS[k]; if (!f) continue;
    const v = String(raw).trim();
    if (!v) return no(`“${f.label}” boş bırakılamaz.`);
    if (f.tur === 'tel' && !/^90\d{10}$/.test(digits(v))) return no(`“${f.label}” geçerli bir numara değil. Örnek: 0539 123 45 67`);
    if (f.tur === 'saat' && v !== 'Kapalı') {
      const m = /^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/.test(v);
      if (!m || mins(v.slice(0, 5)) >= mins(v.slice(6))) return no(`“${f.label}” şöyle yazılmalı: 08:30-21:30 ya da Kapalı`);
    }
    if (f.tur === 'img' ? (imgSrc(v) === 'img/studyo-5.webp' && v !== 'studyo-5') : v.length > 400) return no(`“${f.label}” kaydedilemedi: ${f.tur === 'img' ? 'görsel uygun değil' : 'yazı çok uzun'}.`);
    next[k] = v;
  }
  return tx(() => { for (const k in next) next[k] === FIELDS[k].def ? delete S.content[k] : S.content[k] = next[k]; return ok('Site içeriği güncellendi.'); });
}

/* ---------- örnek veri ---------- */
const PLAN = {
  t1: ['maidan', [['09:00', 'ozel'], ['10:00', 'grup'], ['12:00', 'duo'], ['15:00', 'ozel'], ['18:00', 'grup'], ['19:00', 'grup'], ['20:00', 'duo']]],
  t2: ['maidan', [['10:00', 'ozel'], ['11:00', 'hamile'], ['13:00', 'saglik'], ['16:00', 'cocuk'], ['17:00', 'sporcu'], ['18:00', 'duo'], ['20:00', 'ozel']]],
  t3: ['smk', [['09:00', 'grup'], ['10:00', 'duo'], ['11:00', 'ozel'], ['16:00', 'cocuk'], ['18:00', 'grup'], ['20:00', 'ozel'], ['21:00', 'duo']]],
  t4: ['smk', [['08:00', 'ozel'], ['12:00', 'grup'], ['14:00', 'hamile'], ['17:00', 'saglik'], ['19:00', 'grup'], ['20:00', 'sporcu'], ['21:00', 'ozel']]],
};
const hash = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const nid = p => p + (++S.seq);

function seed() {
  S = { v: 1, seq: 100, rules: { cancelHours: 12 }, content: {}, slots: [], bookings: [], blocks: [], until: addDays(today(), -1),
    trainers: ['A', 'B', 'C', 'D'].map((x, i) => ({ id: 't' + (i + 1), name: 'Eğitmen ' + x, active: true })),
    members: [
      { id: 'm1', name: 'Deniz Örnek', total: 8, before: 3 }, { id: 'm2', name: 'Ekin Örnek', total: 8, before: 7 }, { id: 'm3', name: 'Arda Örnek', total: 12, before: 2 },
      ...Array.from({ length: 12 }, (_, i) => ({ id: 'm' + (i + 4), name: `Örnek Üye ${p2(i + 4)}`, total: 24, before: 2 })),
    ] };
  extend();
  const first = (pred) => S.slots.find(s => s.date > today() && activeOf(s.id).length < s.cap && pred(s));
  const put = (mid, pred, status) => { const s = first(s => pred(s) && check(s, mid).ok); if (s) S.bookings.push({ id: nid('b'), slot: s.id, member: mid, status, attend: null, charged: false, at: now().toISOString() }); };
  put('m1', s => s.type === 'grup' && s.branch === 'maidan', 'onayli');
  put('m2', s => s.type === 'ozel', 'bekliyor');
  put('m3', s => s.type === 'duo', 'bekliyor');
}
// Takvim her açılışta bugünden 14 gün ileriye kadar örnek derslerle doldurulur.
function extend() {
  const end = addDays(today(), WINDOW - 1);
  let d = S.until < addDays(today(), -1) ? today() : addDays(S.until, 1), changed = false;
  for (; d <= end; d = addDays(d, 1)) {
    changed = true;
    for (const [tid, [branch, list]] of Object.entries(PLAN)) {
      if (!S.trainers.find(t => t.id === tid)?.active) continue;
      for (const [time, type] of list) {
        const id = nid('s'), slot = { id, date: d, time, branch, type, trainer: tid, cap: TYPES.find(t => t.id === type).cap, open: true };
        if (slotProblem(slot)) continue;
        S.slots.push(slot);
        const h = hash(d + time + tid), n = Math.min(slot.cap, slot.cap === 1 ? h % 2 : h % (slot.cap + 1));
        for (let i = 0, k = 0; i < 12 && k < n; i++) {
          const m = S.members[3 + (h + i * 5) % 12];
          if (m && check(slot, m.id, true).ok && rights(m.id).free > 3) { S.bookings.push({ id: nid('b'), slot: id, member: m.id, status: 'onayli', attend: null, charged: false, at: '' }); k++; }
        }
      }
    }
  }
  if (changed) S.until = end;
  return changed;
}

/* ---------- yükle / kaydet ---------- */
const subs = new Set();
export const subscribe = f => { subs.add(f); return () => subs.delete(f); };
const emit = () => subs.forEach(f => f());
const save = () => ls.set(KEY, JSON.stringify(S));
function load() {
  try { S = JSON.parse(ls.get(KEY)); } catch { S = null; }
  if (!S || S.v !== 1) { seed(); save(); } else if (extend()) save();
}
// Her değişiklikten önce son kayıt yeniden okunur: ikinci sekme açıkken bile kurallar güncel veriye göre işler.
function tx(fn) {
  load();
  const before = JSON.stringify(S), r = fn();
  if (!r.ok) { S = JSON.parse(before); return r; }
  if (!save()) { S = JSON.parse(before); return no('Tarayıcının kayıt alanı dolu. Daha küçük bir görsel deneyin.'); }
  emit(); return r;
}
export function reset() { ls.del(KEY); load(); emit(); return ok('Örnek veri ilk hâline döndü.'); }

/* ---------- oturum (örnek giriş, şifre yok) ---------- */
export const session = () => { try { return JSON.parse(ls.get(SESSION)); } catch { return null; } };
export const login = (role, id) => { ls.set(SESSION, JSON.stringify({ role, id })); emit(); };
export const logout = () => { ls.del(SESSION); emit(); };

/* ---------- okuma ---------- */
export const rules = () => S.rules;
export const trainers = () => S.trainers;
export const trainer = id => S.trainers.find(t => t.id === id);
export const members = () => S.members;
export const member = id => S.members.find(m => m.id === id);
export const slot = id => S.slots.find(s => s.id === id);
export const isActive = b => b.status === 'bekliyor' || b.status === 'onayli';
export const activeOf = sid => S.bookings.filter(b => b.slot === sid && isActive(b));
export const slotsOn = (date, f = {}) => S.slots.filter(s => s.date === date && Object.entries(f).every(([k, v]) => v == null || s[k] === v)).sort((a, b) => a.time.localeCompare(b.time) || a.branch.localeCompare(b.branch));
export const pending = () => S.bookings.filter(b => b.status === 'bekliyor' && !isPast(slot(b.slot))).sort((a, b) => key(a).localeCompare(key(b)));
const key = b => { const s = slot(b.slot); return s.date + s.time; };
export const bookingsOf = mid => S.bookings.filter(b => b.member === mid).sort((a, b) => key(a).localeCompare(key(b)));
export function rights(mid) {
  const m = member(mid), bs = S.bookings.filter(b => b.member === mid);
  const left = m.total - m.before - bs.filter(b => b.charged).length;
  // Saati geçmiş, onaylanmamış talepler hak ayırmaz.
  const planned = bs.filter(b => isActive(b) && !b.charged && !(b.status === 'bekliyor' && isPast(slot(b.slot)))).length;
  return { total: m.total, left, planned, free: left - planned };
}
export function status(s, mid) {
  if (mid && activeOf(s.id).some(b => b.member === mid)) return { k: 'sizin', t: 'Kaydınız var' };
  if (!s.open) return { k: 'kapali', t: 'Kapalı' };
  const n = s.cap - activeOf(s.id).length;
  return n <= 0 ? { k: 'dolu', t: 'Dolu' } : s.cap > 1 && n <= 2 ? { k: 'az', t: `${n} yer kaldı` } : { k: 'uygun', t: 'Uygun' };
}
export const isBlocked = (tid, date, time) => S.blocks.some(b => b.trainer === tid && b.date === date && Math.abs(mins(b.time) - mins(time)) < 60);

/* ---------- kurallar ---------- */
const overlap = (a, b) => a.date === b.date && Math.abs(mins(a.time) - mins(b.time)) < 60;   // dersler 60 dk
function slotProblem(s) {
  if (!trainer(s.trainer)?.active) return 'Bu eğitmen etkin değil.';
  const h = hours(s.branch, s.date);
  if (!h) return 'Şube o gün kapalı.';
  if (mins(s.time) < h.from || mins(s.time) + 60 > h.to) return `Şube o gün ${hhmm(h.from)}–${hhmm(h.to)} arası açık.`;
  if (isBlocked(s.trainer, s.date, s.time)) return `${trainer(s.trainer).name} bu saatte müsait değil.`;
  if (S.slots.some(x => x.id !== s.id && x.open && x.trainer === s.trainer && overlap(x, s))) return `${trainer(s.trainer).name} bu saatte başka bir derste.`;
  return '';
}
function check(s, mid, ignoreTime) {
  if (!s || !s.open) return no('Bu ders artık açık değil.');
  if (!ignoreTime && isPast(s)) return no('Bu dersin saati geçti.');
  const act = activeOf(s.id);
  if (act.some(b => b.member === mid)) return no('Bu derste zaten kaydınız var.');
  if (act.length >= s.cap) return no('Bu ders doldu. Başka bir saat seçebilirsiniz.');
  if (S.bookings.some(b => b.member === mid && isActive(b) && overlap(slot(b.slot), s))) return no('Aynı saatte başka bir dersiniz var.');
  if (rights(mid).free < 1) return no('Kullanılabilir ders hakkı kalmadı.');
  return ok();
}
export const book = (sid, mid, st = 'bekliyor') => tx(() => {
  if (!member(mid)) return no('Üye bulunamadı.');
  const s = slot(sid), r = check(s, mid); if (!r.ok) return r;
  const b = { id: nid('b'), slot: sid, member: mid, status: st, attend: null, charged: false, at: now().toISOString() };
  S.bookings.push(b); return ok(st === 'onayli' ? 'Üye derse eklendi.' : 'Talebiniz stüdyoya iletildi.', { id: b.id });
});
const withB = (id, fn) => tx(() => { const b = S.bookings.find(x => x.id === id); return b ? fn(b, slot(b.slot)) : no('Kayıt bulunamadı.'); });
export const approve = id => withB(id, (b, s) => b.status !== 'bekliyor' ? no('Bu talep daha önce sonuçlanmış.') : !s.open || isPast(s) ? no('Bu ders artık açık değil.') : (b.status = 'onayli', ok('Talep onaylandı.')));
export const reject = id => withB(id, b => b.status !== 'bekliyor' ? no('Bu talep daha önce sonuçlanmış.') : (b.status = 'red', ok('Talep geri çevrildi. Ders hakkı üyede kaldı.')));
export const isLate = b => { const s = slot(b.slot); return b.status === 'onayli' && at(s.date, s.time) - now() < S.rules.cancelHours * 36e5; };
export const cancel = (id, byStudio = false) => withB(id, (b, s) => {
  if (!isActive(b)) return no('Bu kayıt zaten iptal edilmiş.');
  if (b.attend || (isPast(s) && !byStudio)) return no('Başlamış ya da bitmiş ders iptal edilemez.');
  const late = !byStudio && isLate(b);
  b.status = 'iptal'; b.charged = late;
  return ok(late ? `Ders iptal edildi. Son ${S.rules.cancelHours} saat içinde olduğu için 1 ders hakkı kullanıldı.` : 'Ders iptal edildi. Ders hakkı geri geldi.');
});
// Hak yalnızca bir kez düşer: “charged” bir sayaç değil, kaydın kendisine ait tek bir işarettir.
export const attend = (id, v) => withB(id, b => {
  if (b.status !== 'onayli') return no('Yalnızca onaylı kayıt işaretlenebilir.');
  b.attend = b.attend === v ? null : v; b.charged = !!b.attend;
  return ok(b.attend === 'geldi' ? 'Geldi olarak işaretlendi.' : b.attend ? 'Gelmedi olarak işaretlendi.' : 'İşaret kaldırıldı.');
});
export const addSlot = d => tx(() => {
  if (!/^\d{4}-\d\d-\d\d$/.test(d.date) || !/^\d\d:\d\d$/.test(d.time)) return no('Gün ve saat seçin.');
  const ty = TYPES.find(t => t.id === d.type); if (!ty || !BRANCHES.some(b => b.id === d.branch)) return no('Şube ve ders türü seçin.');
  const s = { id: nid('s'), date: d.date, time: d.time, branch: d.branch, type: d.type, trainer: d.trainer, cap: ty.cap, open: true };
  if (isPast(s)) return no('Geçmiş bir saate ders açılamaz.');
  const e = slotProblem(s); if (e) return no(e);
  S.slots.push(s); return ok('Ders açıldı.');
});
export const setCap = (sid, n) => tx(() => {
  const s = slot(sid), max = TYPES.find(t => t.id === s.type).cap;
  if (n < 1) return no('Kontenjan en az 1 olmalı.');
  if (n > max) return no(`Bu ders türü en fazla ${max} kişilik.`);
  if (n < activeOf(sid).length) return no('Kontenjan, kayıtlı kişi sayısının altına inemez.');
  s.cap = n; return ok('Kontenjan güncellendi.');
});
export const setOpen = (sid, open) => tx(() => {
  const s = slot(sid);
  if (open) { if (isPast(s)) return no('Bu dersin saati geçti.'); const e = slotProblem(s); if (e) return no(e); s.open = true; return ok('Ders yeniden açıldı.'); }
  if (S.bookings.some(b => b.slot === sid && b.attend)) return no('Yoklaması alınmış ders kapatılamaz.');
  const act = activeOf(sid); act.forEach(b => { b.status = 'iptal'; b.charged = false; });
  s.open = false; return ok(act.length ? `Ders kapatıldı. ${act.length} üyenin ders hakkı geri geldi.` : 'Ders kapatıldı.');
});
export const toggleBlock = (tid, date, time) => tx(() => {
  const i = S.blocks.findIndex(b => b.trainer === tid && b.date === date && b.time === time);
  if (i >= 0) { S.blocks.splice(i, 1); return ok(`${time} yeniden müsait.`); }
  if (isPast({ date, time })) return no('Geçmiş bir saat kapatılamaz.');
  const s = S.slots.find(x => x.open && x.trainer === tid && overlap(x, { date, time }));
  if (s && activeOf(s.id).length) return no('Bu saatte kayıtlı üyeniz var. Önce yönetici dersi değiştirmeli.');
  if (s) s.open = false;
  S.blocks.push({ trainer: tid, date, time }); return ok(`${time} kapatıldı.`);
});
const cleanName = n => String(n).trim().replace(/\s+/g, ' ').slice(0, 60);
export const addMember = (name, total) => tx(() => {
  name = cleanName(name); total = Math.floor(+total);
  if (name.length < 2) return no('Üye adını yazın.');
  if (!(total >= 1 && total <= 200)) return no('Ders sayısı 1 ile 200 arasında olmalı.');
  S.members.push({ id: nid('m'), name, total, before: 0 }); return ok('Üye eklendi.');
});
export const addRights = (mid, n) => tx(() => {
  const m = member(mid), r = rights(mid);
  if (r.free + n < 0) return no('Kalan ders hakkı bunun için yeterli değil.');
  m.total += n; return ok(n > 0 ? `${n} ders hakkı eklendi.` : `${-n} ders hakkı çıkarıldı.`);
});
export const addTrainer = name => tx(() => { name = cleanName(name); if (name.length < 2) return no('Eğitmen adını yazın.'); S.trainers.push({ id: nid('t'), name, active: true }); return ok('Eğitmen eklendi.'); });
export const setTrainerActive = (id, on) => tx(() => {
  if (!on && S.slots.some(s => s.open && s.trainer === id && !isPast(s) && activeOf(s.id).length)) return no('Bu eğitmenin kayıtlı üyesi olan dersleri var. Önce o dersleri kapatın.');
  if (!on) S.slots.forEach(s => { if (s.trainer === id && !isPast(s)) s.open = false; });
  trainer(id).active = on; return ok(on ? 'Eğitmen etkin.' : 'Eğitmen pasif. Boş dersleri kapatıldı.');
});
export const setCancelHours = h => tx(() => { h = Math.floor(+h); if (!(h >= 0 && h <= 72)) return no('0 ile 72 arasında bir saat yazın.'); S.rules.cancelHours = h; return ok('İptal kuralı güncellendi.'); });

/* ---------- başlat ---------- */
load();
globalThis.addEventListener?.('storage', e => { if (e.key === KEY || e.key === null) { load(); emit(); } });
