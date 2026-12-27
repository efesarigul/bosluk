/* Boşluk: çekirdek. Durum, aralıklı tekrar, ses, mikrofon, metin karşılaştırma. */
(function () {
'use strict';
const A = window.A = {};
const DAY = 864e5, LV = ['A1', 'A2', 'B1', 'B2', 'B2+'];
A.LV = LV; A.DAY = DAY;
A.$ = (s, r) => (r || document).querySelector(s);
A.$$ = (s, r) => [...(r || document).querySelectorAll(s)];
A.esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
A.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
A.pick = a => a[Math.random() * a.length | 0];
A.wait = ms => new Promise(r => setTimeout(r, ms));

/* Gün 04.00'te döner; gece yarısından sonra çalışan aynı günü sürdürür. */
A.dayStart = t => { const d = new Date((t || Date.now()) - 4 * 36e5); d.setHours(4, 0, 0, 0); return d.getTime(); };
A.dayKey = t => { const d = new Date(A.dayStart(t)); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

/* ---------- Durum ---------- */
const KEY = 'bosluk.v1';
const blank = () => ({ v: 1, lv: 'A1', placed: 0, perDay: 10, c: {}, k: {}, x: {}, want: [], g: {}, e: {}, t: {}, d: {}, sp: [], rd: [], wr: {}, sn: {}, olc: null, lvt: 0, set: { theme: '', voice: '', rate: 1 }, size: 0 });
A.S = blank();
A.store = {
  async load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } },
  async save(s) { localStorage.setItem(KEY, JSON.stringify(s)); }
};
A.load = async () => { const s = await A.store.load(); if (s && s.v === 1) A.S = Object.assign(blank(), s, { set: Object.assign(blank().set, s.set) }); };
let tmr = 0; A.saveError = '';
A.flush = () => { clearTimeout(tmr); tmr = 0; return A.store.save(A.S).then(() => { A.saveError = ''; }, e => { A.saveError = String(e && e.message || e); A.toast && A.toast('İlerlemen kaydedilemedi. Boşluklarım sayfasından yedek al.'); }); };
A.save = () => { if (!tmr) tmr = setTimeout(A.flush, 400); };
addEventListener('pagehide', () => tmr && A.flush());
document.addEventListener('visibilitychange', () => { if (document.hidden && tmr) A.flush(); });
A.reset = () => { A.S = blank(); A.S.rz = Date.now(); return A.flush(); };
A.valid = s => s && s.v === 1 && s.c && s.d && typeof s.c === 'object';
A.import = s => { A.S = Object.assign(blank(), s, { set: Object.assign(blank().set, s.set), rz: Date.now() }); return A.flush(); };
/* iki cihazın durumunu birleştir: hiçbir çalışma kaybolmaz */
A.merge = (a, b) => {
  if ((a.rz || 0) !== (b.rz || 0)) return Object.assign(blank(), (a.rz || 0) > (b.rz || 0) ? a : b); const [o, n] = (a.ts || 0) <= (b.ts || 0) ? [a, b] : [b, a]; const r = Object.assign(blank(), o, n);
  const by = (k, f) => { r[k] = Object.assign({}, o[k]); for (const i in n[k]) r[k][i] = i in r[k] ? f(r[k][i], n[k][i]) : n[k][i]; }; const card = (x, y) => y[3] !== x[3] ? (y[3] > x[3] ? y : x) : y[1] >= x[1] ? y : x;
  by('c', card); by('e', card); by('k', (x, y) => y); by('x', (x, y) => y); by('g', (x, y) => Object.assign({}, y.n >= x.n ? y : x, { d: [...new Set([...(x.d || []), ...(y.d || [])])] })); by('t', (x, y) => Object.assign({}, x, y)); by('sn', (x, y) => y); by('ch', (x, y) => y); by('ro', (x, y) => y); by('wr', (x, y) => y.d >= x.d ? y : x);
  by('d', (x, y) => { const z = Object.assign({}, x); for (const f in y) z[f] = Math.max(z[f] || 0, y[f] || 0); return z; });
  const un = (k, mx) => { const m = new Map(); [...(o[k] || []), ...(n[k] || [])].forEach(v => m.set(v.t, v)); return [...m.values()].sort((x, y) => x.t - y.t).slice(-(mx || 60)); }; r.sp = un('sp', 200); r.rd = un('rd'); r.want = [...new Set([...(n.want || []), ...(o.want || [])])].filter(i => !r.c[i]); r.placed = Math.max(o.placed || 0, n.placed || 0);
  /* seviye, en son ölçülen ya da elle seçilen cihazdan gelir */
  const sz = x => x.lvt || x.placed || 0, y = sz(o) > sz(n) ? o : n; r.lv = y.lv; r.lvt = y.lvt || 0; r.size = y.size; const oz = x => (x.olc && x.olc.t) || 0; r.olc = (oz(o) > oz(n) ? o : n).olc || null; return r;
};

/* Günlük sayaçlar: w kelime, s cümle, l dinleme sn, p konuşma sn, r okunan kelime, n yeni kelime */
A.day = (t) => { const k = A.dayKey(t); return A.S.d[k] || (A.S.d[k] = { w: 0, s: 0, l: 0, p: 0, r: 0, n: 0 }); };
A.add = (f, n) => { A.day()[f] = Math.round(((A.day()[f] || 0) + n) * 10) / 10; A.save(); };
A.GOAL = { w: 20, s: 10, l: 600, p: 480, r: 300 };

/* ---------- Sözlük ---------- */
const W = A.W = {}, F = A.F = {};
A.words = D.words.map((a, i) => { const o = { id: 'w:' + a[0], w: a[0], l: a[1], li: LV.indexOf(a[1]), p: a[2], t: a[3], f: a[4], s: a[5], d: a[6], r: a[7], i }; W[a[0]] = o; return o; });
if (W.IT) W.IT.r = 3000; /* sıklığı "it" zamirinden geliyordu */
A.words.forEach(o => { [o.w.toLowerCase(), ...o.f].forEach(f => { f = f.replace(/’/g, "'"); const q = F[f]; if (!q || o.li < q.li) F[f] = o; }); });
delete F.turkey; /* metinlerde geçen "turkey" kuş; ülke değil */
A.freq = A.words.slice().sort((a, b) => a.li - b.li || a.r - b.r);
/* Kurs sırası: konular dil kurslarının kelime programına göre dizili */
A.topics = D.topics.map(([l, t, e, k, w], i) => ({ i, l, t, e, k, w: w.map(x => W[x]) })); A.topics.forEach(t => t.w.forEach(o => { o.tp = t; }));
A.path = A.topics.flatMap(t => t.w);
A.phr = D.phr.map(a => ({ id: 'p:' + a[0], w: a[0], t: a[1], s: [[a[2], a[3], '', '', '']], gap: a[4], ans: a[5], grp: a[6], p: a[6] === 'Öbek fiiller' ? 'öbek fiil' : 'kalıp', f: [a[0]], d: '' }));
const PH = {}; A.phr.forEach(o => PH[o.id] = o);
const SFX = [['', ''], ["'s", ''], ['ies', 'y'], ['es', ''], ['s', ''], ['ied', 'y'], ['ed', ''], ['ed', 'e'], ['ing', ''], ['ing', 'e'], ['ily', 'y'], ['ly', ''], ['ier', 'y'], ['iest', 'y'], ['er', ''], ['er', 'e'], ['est', ''], ['est', 'e']];
A.look = raw => { /* {o: sözlük kaydı} ya da {g: metin sözlüğü anlamı, w} */
  let x = raw.toLowerCase().replace(/’/g, "'").replace(/^[^a-z]+|[^a-z]+$/g, ''); if (!x) return null;
  if (F[x]) return { o: F[x], w: F[x].w };
  const y = x.replace(/'(s|re|ll|ve|d|m)$/, ''); if (F[y]) return { o: F[y], w: F[y].w };
  for (const z of [x, y]) if (D.gloss[z]) return { g: D.gloss[z], w: z };
  const nt = { "can't": 'can', "won't": 'will', "shan't": 'shall' }[x] || (x.endsWith("n't") ? x.slice(0, -3) : ''); if (nt && F[nt]) return { o: F[nt], w: F[nt].w };
  for (const [a, b] of SFX) if (a && y.endsWith(a) && y.length > a.length + 2) {
    let z = y.slice(0, -a.length) + b; const c = [z]; if (/(ed|ing|er|est)$/.test(a) && z.at(-1) === z.at(-2)) c.push(z.slice(0, -1));
    for (const q of c) { if (F[q]) return { o: F[q], w: F[q].w }; if (D.gloss[q]) return { g: D.gloss[q], w: q }; }
  }
  if (/-/.test(x)) { const ps = x.split(/-+/).filter(Boolean).map(q => A.look(q)); if (ps.length > 1 && ps.every(q => q && (q.o || q.g))) return { g: ps.map(q => (q.o ? q.o.t : q.g).split(/[,;]/)[0].trim()).join(' + '), w: x, parts: ps }; }
  return { w: y };
};
A.item = id => id[0] === 'w' ? W[id.slice(2)] : id[0] === 'p' ? PH[id] : id[0] === 'x' && A.S.x[id.slice(2)] ? (o => ({ id, w: id.slice(2), t: o.t, s: [[o.s, '', '', '', '']], f: [id.slice(2)], d: '', p: 'metinden' }))(A.S.x[id.slice(2)]) : null;
A.known = o => { /* bu kelimeyi biliyor sayıyor muyuz */
  const c = A.S.c['w:' + o.w]; if (c) return c[0] >= 2; if (A.S.k[o.w] === 1) return true; if (A.S.k[o.w] === 0) return false;
  return o.li < LV.indexOf(A.S.lv) || o.r < 150;
};
A.want = id => { if (!A.S.c[id] && !A.S.want.includes(id)) { A.S.want.push(id); A.save(); return true; } return false; };

/* ---------- Aralıklı tekrar ---------- */
const IV = [10 / 1440, 1, 3, 7, 16, 35, 90, 180]; A.IV = IV;
/* kart: [kutu, vade, unutma sayısı, tekrar sayısı] */
const due = b => { if (b < 1) return Date.now() + 6e5; const f = b > 2 ? 0.9 + Math.random() * 0.2 : 1; return A.dayStart() + Math.round(IV[Math.min(b, IV.length - 1)] * f) * DAY; };
A.grade = (box, id, r, first) => { /* r: 0 yanlış, 1 zor, 2 doğru; first: oturumdaki ilk deneme */
  const c = box[id] || [0, 0, 0, 0]; c[3]++;
  if (r === 0) { if (c[0] >= 1) { c[2]++; } c[0] = Math.max(0, first ? c[0] - 2 : c[0] - 1); c[1] = Date.now() + 6e5; }
  else if (!first) { c[0] = Math.max(1, c[0]); c[1] = due(1); }
  else { c[0] = r === 1 ? Math.max(1, c[0]) : Math.min(IV.length - 1, c[0] + 1); c[1] = due(c[0]); }
  box[id] = c; A.save(); return c;
};
A.dueCards = t => Object.keys(A.S.c).filter(id => A.S.c[id][1] <= (t || Date.now()) && A.item(id)).sort((a, b) => A.S.c[a][1] - A.S.c[b][1]);
A.dueErr = () => Object.keys(A.S.e).filter(id => A.S.e[id][1] <= Date.now() && A.gq(id));
A.gq = id => { const [u, i] = id.split('.'), g = D.grammar.find(x => x.id === u); return g && g.q[+i] ? { g, q: g.q[+i], id } : null; };
A.lev = (a, b) => { if (Math.abs(a.length - b.length) > 3) return 9; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[a.length][b.length]; };
const glo = t => t.toLocaleLowerCase('tr').replace(/\(.*?\)/g, '').split(/[;,]/).map(x => x.trim()).filter(Boolean);
A.sameGloss = (a, b) => { const x = glo(a); return glo(b).some(y => x.includes(y)); };
A.newLeft = () => { const n = Math.max(0, A.S.perDay - (A.day().n || 0)); return A.dueCards().length > 80 ? 0 : n; };
const PO = A.phr.map((o, i) => [i * 59 % A.phr.length, o]).sort((a, b) => a[0] - b[0]).map(x => x[1]); /* benzerler ayrı günlere dağılsın */
A.open = f => A.topics.map(t => [t, t.w.filter(f)]).filter(x => x[1].length);
A.queue = f => { const g = A.open(f).map(x => x[1]), out = []; let a = g.shift() || [], b = g.shift() || []; while (a.length || b.length) { if (a.length) out.push(a.shift()); if (b.length) out.push(b.shift()); if (!a.length) { a = b; b = g.shift() || []; } else if (!b.length) b = g.shift() || []; } return out; };
A.isNew = o => !A.S.c[o.id] && !A.known(o);
A.nextNew = n => { /* önce istenenler, sonra kurs sırasıyla açık iki konudan dönüşümlü; benzer yazılan ve eş anlamlılar aynı güne gelmez */
  const S = A.S, out = [], ok = o => !out.some(q => (o.w[0] === q.w[0] && o.w.length > 3 && A.lev(o.w, q.w) <= 2) || A.sameGloss(o.t, q.t));
  S.want = S.want.filter(id => !S.c[id] && A.item(id));
  for (const id of S.want) { if (out.length >= n) break; const o = A.item(id); if (ok(o)) out.push(o); }
  const li = LV.indexOf(S.lv), done = o => S.c[o.id] || S.k[o.w] === 1 || S.want.includes(o.id) || ((o.li < li || o.r < 150) && S.k[o.w] !== 0);
  const ph = PO.filter(o => !S.c[o.id] && !S.want.includes(o.id)); let pi = 0;
  for (const o of A.queue(o => !done(o))) { if (out.length >= n) break; if (out.length % 5 === 4 && ph[pi]) { out.push(ph[pi++]); if (out.length >= n) break; } if (ok(o)) out.push(o); }
  return out.slice(0, n);
};
/* cümlede kelimenin geçtiği yer: [ön, biçim, arka] */
A.cloze = (o, s) => {
  if (o.gap) return null; const fs = [o.w, ...o.f].map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, "['’]")).sort((a, b) => b.length - a.length);
  const m = new RegExp('(^|[^A-Za-z])(' + fs.join('|') + ')(?![A-Za-z])', 'i').exec(s); if (!m) return null; const i = m.index + m[1].length; return [s.slice(0, i), m[2], s.slice(i + m[2].length)];
};

/* ---------- Metin karşılaştırma ---------- */
const NUM = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
A.norm = s => s.toLowerCase().replace(/[’‘`]/g, "'").replace(/\([^)]*\)/g, ' ').replace(/\bcan't\b/g, 'can not').replace(/\bcannot\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not').replace(/'m\b/g, ' am').replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have').replace(/\b(it|that|he|she|what|where|there|who|how|here)'s\b/g, '$1 is').replace(/\blet's\b/g, 'let us').replace(/\bgonna\b/g, 'going to').replace(/\bwanna\b/g, 'want to').replace(/\bgotta\b/g, 'got to').replace(/\b(\d+)\b/g, (m, n) => NUM[+n] || n).replace(/\bokay\b/g, 'ok').replace(/\bd\.c\.?/g, 'dc').replace(/\bu\.s\.?/g, 'us').replace(/[^a-z0-9' ]+/g, ' ').replace(/'/g, '').replace(/\s+/g, ' ').trim();
A.eq = (a, b) => A.norm(a) === A.norm(b);
A.diff = (target, got) => { /* hedef kelimelerin her biri duyuldu mu */
  const words = target.replace(/\([^)]*\)/g, ' ').split(/\s+/).filter(x => /[A-Za-z0-9]/.test(x)); const T = []; words.forEach((w, i) => A.norm(w).split(' ').filter(Boolean).forEach(x => T.push([x, i])));
  const G = A.norm(got).split(' ').filter(Boolean), n = T.length, m = G.length, L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = T[i][0] === G[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const miss = new Set(); let i = 0, j = 0, extra = []; while (i < n && j < m) { if (T[i][0] === G[j]) { i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) miss.add(T[i++][1]); else extra.push(G[j++]); } while (i < n) miss.add(T[i++][1]); while (j < m) extra.push(G[j++]);
  return { words: words.map((w, k) => [w, !miss.has(k)]), score: words.length ? 1 - miss.size / words.length : 0, extra };
};

/* ---------- Sesli okuma ---------- */
const syn = window.speechSynthesis; let vs = [];
const vload = () => { try { vs = syn.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang)); } catch (e) { } }; if (syn) { vload(); syn.addEventListener && syn.addEventListener('voiceschanged', vload); }
A.voices = () => vs;
const rank = v => (/natural|neural|premium|enhanced/i.test(v.name) ? 0 : /google/i.test(v.name) ? 1 : 2) + (/US|GB/.test(v.lang) ? 0 : 3);
A.voice = any => { if (!vs.length) vload(); if (any && vs.length > 1) return A.pick(vs.slice().sort((a, b) => rank(a) - rank(b)).slice(0, 5)); return vs.find(v => v.name === A.S.set.voice) || vs.slice().sort((a, b) => rank(a) - rank(b))[0]; };
A.canSay = () => !!(syn || A.tts);
A.say = (text, o) => new Promise(res => {
  o = o || {}; if (A.tts && !(syn && vs.length)) { A.stop(); return A.tts.speak(text.replace(/\([^)]*\)/g, ' ').slice(0, 1900), { rate: Math.max(0.7, Math.min(1.5, (o.rate || 1) * (A.S.set.rate || 1))), language: 'en' }).then(() => res(true), () => res(false)); } if (!syn) return res(false); A.stop(); const u = new SpeechSynthesisUtterance(text.replace(/\([^)]*\)/g, ' ').replace(/_{2,}/g, ' ')); const v = o.v || A.voice(o.any); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
  u.rate = (o.rate || 1) * (A.S.set.rate || 1) * 0.95; let t = 0, done = ok => { if (t) { clearTimeout(t); t = 0; res(ok); } }; t = setTimeout(() => done(false), 2500 + text.length * 160 / u.rate); u.onend = () => done(true); u.onerror = () => done(false); setTimeout(() => syn.speak(u), 30);
});

/* ---------- Gerçek ses kayıtları ---------- */
const au = A.au = new Audio(); au.preload = 'auto'; let cur = '', cache = {}, stopAt = null, segEnd = null, lastT = 0;
A.src = async path => {
  if (cur === path) return true; A.stop(); cur = path; let u = path;
  if (location.protocol !== 'file:') { try { if (!cache[path]) { const r = await fetch(path); if (!r.ok) throw 0; cache[path] = URL.createObjectURL(await r.blob()); } u = cache[path]; } catch (e) { u = path; } if (cur !== path) return false; }
  au.src = u; return new Promise(r => { const ok = () => { off(); r(true); }, no = () => { off(); cur = ''; r(false); }, off = () => { au.removeEventListener('loadedmetadata', ok); au.removeEventListener('error', no); }; au.addEventListener('loadedmetadata', ok); au.addEventListener('error', no); au.load(); });
};
A.speakAs = 'l'; /* çalan sürenin hangi kola yazılacağı */
const tick = () => { if (!au.paused) { const d = au.currentTime - lastT; if (d > 0 && d < 1.5) A.add(A.speakAs, d / (au.playbackRate || 1)); lastT = au.currentTime; if (stopAt != null && au.currentTime >= stopAt) { au.pause(); stopAt = null; const f = segEnd; segEnd = null; f && f(true); } } };
au.addEventListener('timeupdate', tick); au.addEventListener('play', () => { lastT = au.currentTime; }); au.addEventListener('ended', () => { stopAt = null; const f = segEnd; segEnd = null; f && f(true); });
const raf = () => { if (stopAt != null) { tick(); requestAnimationFrame(raf); } };
A.seg = async (path, t0, t1, rate) => { if (!await A.src(path)) return false; if (segEnd) { const f = segEnd; segEnd = null; f(false); } au.playbackRate = rate || 1; au.preservesPitch = true; stopAt = null; au.currentTime = t0; lastT = t0; return new Promise(r => { segEnd = r; stopAt = t1; au.play().then(() => requestAnimationFrame(raf), () => { stopAt = null; segEnd = null; r(false); }); }); };
A.stop = () => { if (A.tts) try { A.tts.stop(); } catch (e) { } if (syn && (syn.speaking || syn.pending)) syn.cancel(); if (!au.paused) au.pause(); stopAt = null; if (segEnd) { const f = segEnd; segEnd = null; f(false); } };
/* bir cümleyi oynat: varsa gerçek ses, yoksa sesli okuma */
A.playU = (t, u, rate) => t.au && u.length > 2 ? A.seg(t.au, u[1], u[2], rate) : A.say(u[0], { rate });

/* ---------- Mikrofon ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
A.canHear = () => !!SR; A.canRec = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
/* tabletler kendini çoğu zaman masaüstü diye tanıtır: iPad Mac, Android tablet Linux görünür */
A.mobile = /Android|iPhone|iPad/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh|X11; Linux/.test(navigator.userAgent));
/* Chrome'da tanımaya kaydın ses kanalı verilir; yoksa ikisi ayrı mikrofonları dinleyebiliyor. Edge kanalla boş metin döndürüyor. */
const KANAL = !A.mobile && /Chrome\//.test(navigator.userAgent) && !/Edg\/|OPR\//.test(navigator.userAgent);
A.micId = v => { try { if (v != null) localStorage.setItem('bosluk.mikrofon', v); return localStorage.getItem('bosluk.mikrofon') || ''; } catch (e) { return ''; } };
A.micErr = e => ({ NotFoundError: 'audio-capture', NotReadableError: 'mesgul', AbortError: 'mesgul' }[e && e.name] || 'not-allowed');
A.hear = o => { /* konuşma tanıma: stop() çağrılana ya da sessizliğe kadar; {p, stop} */
  o = o || {}; let r, al = [], fin = '', live = '', over = false, err = '', res, bos = 0; const p = new Promise(x => res = x), t0 = Date.now();
  const end = () => { if (over) return; over = true; const s = (Date.now() - t0) / 1000; if (!o.nocount) A.add('p', Math.min(s, o.max || 300)); res({ text: (fin + ' ' + live).trim(), err, sec: s, al }); };
  if (!SR) { setTimeout(() => { over = true; res({ text: '', err: 'yok', sec: 0 }); }, 0); return { p, stop() { } }; }
  const go = () => { r = new SR(); r.lang = 'en-US'; r.interimResults = true; r.continuous = !!o.long && !A.mobile; const bas = Date.now(); r.maxAlternatives = o.alts ? 5 : 1;
    r.onresult = e => { live = ''; for (let i = e.resultIndex; i < e.results.length; i++) { if (o.alts) for (let k = 0; k < e.results[i].length; k++) al.push(e.results[i][k].transcript); if (e.results[i].isFinal) fin += ' ' + e.results[i][0].transcript; else live += e.results[i][0].transcript; } o.on && o.on((fin + ' ' + live).trim()); };
    r.onerror = e => { if (!(o.long && e.error === 'no-speech')) err = e.error; }; r.onend = () => { if (Date.now() - bas > 700) bos = 0; else if (++bos > 4 && !err) err = 'service-not-allowed'; if (o.long && !over && !err && !stopped) { fin += ' ' + live; live = ''; try { go(); return; } catch (e) { } } end(); }; if (KANAL && o.track && o.track.readyState === 'live') { try { r.start(o.track); return; } catch (e) { } } r.start(); };
  let stopped = false; try { go(); } catch (e) { err = 'hata'; setTimeout(end, 0); }
  return { p, stop() { stopped = true; try { r.stop(); } catch (e) { } setTimeout(end, 1500); } };
};
A.hearErr = e => ({ 'not-allowed': A.cloud ? 'Mikrofon açılmadı. Claude uygulamasının içindeysen bu sayfayı Chrome’da aç. Tarayıcıdaysan izin sorusunu onayla.' : 'Mikrofon izni verilmedi. ' + (A.mobile ? 'Telefonun ayarlarında bu uygulamaya ya da tarayıcıya mikrofon izni ver.' : 'Adres çubuğundaki simgeden mikrofona izin ver.') + '', 'service-not-allowed': 'Bu tarayıcı konuşma tanımaya izin vermiyor. Chrome ya da Edge ile aç.', 'no-speech': 'Ses duyulmadı. Mikrofona yaklaşıp tekrar dene.', network: 'Konuşma tanıma internet ister. Bağlantını kontrol et.', 'audio-capture': 'Mikrofon bulunamadı. Takılı olduğundan emin ol.', mesgul: 'Mikrofon açılamadı; başka bir program kullanıyor olabilir. Onu kapatıp tekrar dene.', sessiz: 'Mikrofon açık ama hiç ses gelmiyor. Ayarlar sayfasındaki “Mikrofonu dene” bölümünden başka mikrofon seç.', yok: 'Bu tarayıcıda konuşma tanıma yok. Chrome ya da Edge ile aç; kayıt ve dinleme yine çalışır.' }[e] || (e ? 'Konuşma tanıma durdu (' + e + '). Tekrar dene.' : ''));
let stream = null;
A.rec = async o => { /* kayıt: {stop(): Promise<{url, sec}>} */
  o = o || {}; if (!stream || !stream.active) stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, ...(A.micId() ? { deviceId: { ideal: A.micId() } } : {}) } });
  const m = new MediaRecorder(stream), b = [], t0 = Date.now(); m.ondataavailable = e => e.data.size && b.push(e.data); m.start();
  let tepe = null, cx = null, tk = 0; try { cx = new AudioContext(); const an = cx.createAnalyser(), f = new Float32Array(1024); cx.createMediaStreamSource(stream).connect(an); tk = setInterval(() => { if (cx.state !== 'running') return; an.getFloatTimeDomainData(f); let x = 0; for (const y of f) x = Math.max(x, Math.abs(y)); tepe = Math.max(tepe || 0, x); o.level && o.level(x); }, 100); } catch (e) { }
  const birak = () => { clearInterval(tk); if (cx) { cx.close().catch(() => { }); cx = null; } };
  return { track: stream.getAudioTracks()[0], stop: () => new Promise(r => { birak(); m.onstop = () => { const s = (Date.now() - t0) / 1000; if (!o.nocount) A.add('p', s); r({ url: URL.createObjectURL(new Blob(b, { type: m.mimeType })), sec: s, tepe }); }; try { m.stop(); } catch (e) { r(null); } }) };
};
A.micOff = () => { if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } };
const pb = new Audio(); A.playUrl = u => new Promise(r => { A.stop(); pb.src = u; pb.onended = () => r(true); pb.onerror = () => r(false); pb.play().catch(() => r(false)); });
A.stopUrl = () => pb.pause();

/* ---------- Metinler ---------- */
A.T = {}; D.texts.forEach(t => { A.T[t.id] = t; }); A.course = D.course.map((u, i) => ({ ...u, i, no: D.course.slice(0, i).filter(x => x.lv === u.lv).length + 1 })); A.texts = A.course.flatMap(u => u.x.map(id => A.T[id])); A.RO = t => /^(BK|BC|OS)$/.test(t.src); /* yalnız okuma metni */ A.RD = t => A.RO(t) || /^(OZ|AS)$/.test(t.src); A.ord = k => A.course.flatMap(u => u[k]);
A.plain = t => t.L.flatMap(([, us]) => us.map(u => u[0])).join(' ');
A.units = t => t.L.flatMap(([s, us], i) => us.map((u, j) => ({ s, u, i, j })));
A.wc = t => t.n || (t.n = A.plain(t).split(/\s+/).length);
A.cover = t => { /* bilinen kelime oranı ve bilinmeyenler */
  const seen = {}; let n = 0, k = 0; const cap = {}; const ms = [...A.plain(t).matchAll(/[A-Za-z][A-Za-z'’-]*/g)].map(m => m[0]); ms.forEach(x => { const l = x.toLowerCase(); if (x[0] === x[0].toLowerCase()) cap[l] = 1; });
  ms.forEach(x => { const l = x.toLowerCase(); const r = A.look(x); if (!r) return; if (!r.o && !r.g && !cap[l]) return; n++; const kn = r.parts ? r.parts.every(q => q.o ? A.known(q.o) : A.S.k[q.w] === 1) : r.o ? A.known(r.o) : r.g ? A.S.k[r.w] === 1 || (A.S.c['x:' + r.w] || [0])[0] >= 2 : false; if (kn) k++; else if (!seen[r.w]) seen[r.w] = { n: 1, r, x }; else seen[r.w].n++; });
  return { pct: n ? k / n : 1, unk: Object.values(seen).sort((a, b) => b.n - a.n) };
};
A.tstat = id => A.S.t[id] || (A.S.t[id] = {});
const low = h => h && h.length >= 5 && h.reduce((x, y) => x + y, 0) / h.length < 0.7; /* son 10 deneme */
A.weakUnits = () => D.grammar.filter(g => low((A.S.g[g.id] || {}).h));
A.weakSounds = () => D.speak.sounds.map((s, i) => i).filter(i => low(A.S.sn[i]));
A.hist = (box, k, v) => { const h = box[k] || []; h.push(v ? 1 : 0); box[k] = h.slice(-10); A.save(); return box[k]; };
A.leech = () => Object.keys(A.S.c).filter(id => A.S.c[id][2] >= 2 && A.S.c[id][0] < 4 && A.item(id));
})();
