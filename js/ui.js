/* Boşluk: ekran iskeleti, ana sayfa, seviye ölçümü, kelime çalışması. */
(function () {
'use strict';
const { $, $$, esc, LV } = A; const S = () => A.S;
const V = A.V = {}; /* rota -> görünüm */
const view = $('#v');
const IC = { bugun: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', kelime: '<rect x="3" y="7" width="13" height="13" rx="2.5"/><path d="M8 4h10.500A2.500 2.500 0 0 1 21 6.500V16M7 16l2.500-5.500L12 16M8 14.200h3"/>', kural: '<path d="M4 6h16M4 12h5M15 12h5M4 18h10"/><path d="M10 14.500h4" stroke-width="3"/>', dinle: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.500" height="6.500" rx="2"/><rect x="16.500" y="14" width="4.500" height="6.500" rx="2"/>', konus: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>', oku: '<path d="M12 6.500C10 5 7 4.500 3.500 4.800v13.400c3.500-.3 6.500.2 8.500 1.800 2-1.600 5-2.100 8.500-1.800V4.800C17 4.500 14 5 12 6.500zM12 6.500V20"/>', bosluk: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="3.500"/>', ok: '<path d="M5 12.500l4.500 4.500L19 7.500" stroke-width="3"/>', x: '<path d="M6 6l12 12M18 6L6 18" stroke-width="2.600"/>' };
A.ico = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const NAV = [['', 'Bugün'], ['kelime', 'Kelime'], ['kural', 'Kural'], ['dinle', 'Dinle'], ['konus', 'Konuş'], ['oku', 'Oku'], ['bosluk', 'Boşluklarım']];
$('#nav').innerHTML = NAV.map(([k, t]) => `<a href="#/${k}" data-k="${k}">${A.ico(k || 'bugun')}<span>${t}</span></a>`).join('');
let leave = null; A.onLeave = f => { leave = f; };
let keyFn = null; A.keys = f => { keyFn = f; };
A.go = h => { h = '#/' + encodeURI(h); if (location.hash === h) route(); else location.hash = h; };
A.show = (html, acts, cls) => { view.className = cls || ''; view.innerHTML = html; A.acts = acts || {}; dress(); return view; };
/* Ders ekranı: üstte çıkış ve ilerleme, altta tek eylem; cevap sonucu alttaki panelde durur */
function dress() {
  const bar = $('.bar', view), k = document.body.dataset.s; document.body.classList.toggle('ders', !!bar); if (!bar) return;
  const top = document.createElement('div'); top.className = 'top'; top.innerHTML = `<a class="cls" href="#/${k === 'olc' ? '' : k}" aria-label="Dersten çık">${A.ico('x')}</a>`; bar.replaceWith(top); top.append(bar);
  const fb = $(':scope > .fb', view), nx = $(':scope > .next', view); if (fb && nx) { const g = fb.classList.contains('good'); nx.classList.add('res', g ? 'yes' : 'try'); const w = $(':scope > .why', view); if (w) nx.prepend(w); nx.prepend(fb); }
}
/* Bölüm girişleri: başlık, açıklama ve ilk eylem tek alanda */
function hero() { if (view.classList.contains('narrow') || view.classList.contains('home')) return; const nx = $(':scope > .next', view), h = $(':scope > h1', view); if (!nx || !h) return; const s = document.createElement('section'); s.className = 'hero'; h.before(s); while (s.nextSibling && s.nextSibling !== nx) s.append(s.nextSibling); s.append(nx); }
view.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && view.contains(b)) { const f = A.acts[b.dataset.a]; if (f) { e.preventDefault(); f(b.dataset.v, b, e); } } });
addEventListener('keydown', e => { if (keyFn && !e.ctrlKey && !e.metaKey && !e.altKey) keyFn(e); });
function route() {
  if (leave) { const f = leave; leave = null; try { f(); } catch (e) { } } keyFn = null; A.stop(); A.stopUrl(); A.micOff(); A.speakAs = 'l'; closeW();
  const p = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/'), k = p[0]; const f = V[k] || V[''];
  document.body.dataset.s = k || 'bugun'; $$('#nav a').forEach(a => { const on = a.dataset.k === (k === 'yaz' || k === 'kaynak' || k === 'ayar' || k === 'kur' || k === 'esit' || k === 'mikrofon' ? 'bosluk' : k === 'yol' ? '' : k); a.toggleAttribute('aria-current', on); if (on) a.setAttribute('aria-current', 'page'); });
  f(...p.slice(1)); if (p.length === 1) hero(); scrollTo(0, 0);
}
addEventListener('hashchange', route);
addEventListener('bosluk-ai', () => { if (/^(#\/konus|)$/.test(location.hash)) route(); });
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#/"]'); if (a && !e.ctrlKey && !e.metaKey && e.button === 0) { e.preventDefault(); A.go(decodeURIComponent(a.getAttribute('href').slice(2))); } });
let tt; A.toast = m => { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => { t.hidden = true; }, 3200); };
A.min = s => Math.floor(s / 60);
A.theme = () => { if (A.cloud) return; const t = S().set.theme; if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; };

/* ---------- Kelime penceresi: metinde dokunulan her kelime ---------- */
const pop = $('#pop'); function closeW() { pop.hidden = true; $$('.w.on').forEach(x => x.classList.remove('on')); }
A.wrap = s => esc(s).replace(/[A-Za-z][A-Za-z'’]*(?:-[A-Za-z]+)*/g, m => /^(amp|lt|gt|quot)$/.test(m) ? m : `<span class="w">${m}</span>`);
A.wordPop = (raw, ctx) => {
  const r = A.look(raw); if (!r) return; const o = r.o, tr = o ? o.t : r.g || '', id = o ? o.id : 'x:' + r.w; const has = S().c[id] || S().want.includes(id);
  pop.innerHTML = `<button class="x" data-p="x" aria-label="Kapat">Kapat</button><p class="en big">${esc(r.w)}</p>${o ? `<p class="soft">${esc(o.l)} · ${esc(pos(o.p))}</p>` : ''}<p class="tr">${tr ? esc(tr) : 'Bu kelimenin Türkçesi listede yok.'}</p>${o && o.d ? `<p class="en def">${esc(o.d)}</p>` : ''}
  <div class="row"><button data-p="say">Dinle</button>${tr ? `<button data-p="add" ${has ? 'disabled' : ''}>${has ? 'Listende' : 'Kelimelerime ekle'}</button>` : ''}<a href="https://dictionary.cambridge.org/dictionary/english-turkish/${encodeURIComponent(r.w)}" target="_blank" rel="noopener">Sözlükte aç</a></div>`;
  pop.hidden = false; pop.onclick = e => { const a = e.target.dataset.p; if (a === 'x') closeW(); if (a === 'say') A.say(r.w); if (a === 'add') { if (!o) S().x[r.w] = { t: tr, s: ctx || '' }; else if (S().k[o.w] === 1 || A.known(o)) S().k[o.w] = 0; A.want(id); e.target.disabled = true; e.target.textContent = 'Listende'; } };
};
document.addEventListener('click', e => { const w = e.target.closest('.w'); if (w) { closeW(); w.classList.add('on'); const u = w.closest('[data-u]'); A.wordPop(w.textContent, u ? u.textContent.trim() : ''); } else if (!e.target.closest('#pop')) closeW(); });
const PS = { 'n.': 'isim', 'v.': 'fiil', 'adj.': 'sıfat', 'adv.': 'zarf', 'prep.': 'edat', 'conj.': 'bağlaç', 'pron.': 'zamir', 'det.': 'belirteç', 'number': 'sayı', 'exclam.': 'ünlem', 'modal v.': 'kip fiili', 'auxiliary v.': 'yardımcı fiil', 'indefinite article': 'tanımlık', 'definite article': 'tanımlık' };
const pos = A.pos = p => [...new Set(String(p || '').split(/[,;\/]\s*/).map(x => PS[x.trim()] || x.trim()))].slice(0, 3).join(', ');

/* ---------- Bugün ---------- */
A.nextText = () => { const li = Math.min(3, LV.indexOf(S().lv)); const list = A.texts.filter(t => t.au); const done = t => (S().t[t.id] || {}).q != null; let from = 0; if (S().placed) from = list.findIndex(t => t.lv === LV[li]); return list.slice(Math.max(0, from)).find(t => !done(t)) || list.find(t => !done(t)) || list[0]; };
A.nextRead = () => { const ts = A.texts.filter(A.RD), done = t => (S().t[t.id] || {}).rd != null; const from = S().placed ? Math.max(0, ts.findIndex(t => t.lv === LV[Math.min(3, LV.indexOf(S().lv))])) : 0; return ts.slice(from).find(t => !done(t)) || ts.find(t => !done(t)) || ts[from]; }; /* kurs sırasında ilk okunmamış metin */
A.nextUnit = () => { const w = A.weakUnits()[0]; const li = LV.indexOf(S().lv); const nd = g => !(S().g[g.id] && S().g[g.id].n >= 8); return D.grammar.find(g => LV.indexOf(g.lv) >= li && nd(g)) || D.grammar.find(nd) || w || D.grammar[0]; };
function plan() {
  const d = A.day(), G = A.GOAL, due = A.dueCards().length, nw = A.newLeft(), p = k => Math.min(1, (d[k] || 0) / G[k]);
  const o = []; const tx = A.nextText(), rt = A.nextRead(), un = A.nextUnit();
  if (due) o.push(['w', p('w') * 0.6, `${due} kelimeyi hatırla`, 'kelime/calis']); else if (nw) o.push(S().lv !== 'A1' && !S().want.length ? ['w', p('w'), 'Bilmediğin kelimeleri bul (2 dakika)', 'kelime/tara'] : ['w', p('w'), `${nw} yeni kelime öğren`, 'kelime/calis']);
  o.push(['l', p('l'), `“${tx.t}” bölümünü dinle`, 'dinle/' + tx.id]); o.push(['p', p('p'), 'Sesli çalış: gölgele ve anlat', 'konus/tur']); o.push(['s', p('s'), A.dueErr().length ? `${A.dueErr().length} yanlışını düzelt` : `“${un.t}” kuralını çalış`, A.dueErr().length ? 'bosluk/kapat' : 'kural/' + un.id]); o.push(['r', p('r'), `“${rt.t}” metnini oku`, 'oku/' + rt.id]);
  return o.filter(x => x[1] < 1).sort((a, b) => a[1] - b[1])[0];
}
V[''] = () => {
  const d = A.day(), G = A.GOAL; const gap = (k, val, href, cap) => `<a class="gap" data-c="${k}" href="#/${href}" style="--p:${Math.min(1, (d[k] || 0) / G[k]).toFixed(3)}" aria-label="${cap}: ${val}"><b>${val || ''}</b><small>${cap}</small></a>`;
  const n = plan(), gaps = A.leech().length + A.weakUnits().length + Object.keys(S().e).length;
  const C = course(), ci = Math.max(0, C.findIndex(u => u.on)), cur = C[ci];
  A.show(`<section class="hero today" data-c="${n ? n[0] : 's'}"><p class="day en">Today I have remembered ${gap('w', d.w, 'kelime', 'kelime')} words, fixed ${gap('s', d.s, 'kural', 'kural')} sentences, listened for ${gap('l', A.min(d.l), 'dinle', 'dinle')} minutes, spoken for ${gap('p', A.min(d.p), 'konus', 'konuş')} minutes and read ${gap('r', d.r, 'oku', 'oku')} words.</p>
  <div class="next">${!S().placed ? `<a class="btn" href="#/olc">Önce seviyeni ölç (4 dakika)</a><p class="soft">Yolun buna göre başlayacak. Atlarsan A1'den başlarsın.</p>` : n ? `<a class="btn" href="#/${n[3]}">${esc(n[2])}</a>` : `<p class="done">Bugünün beş boşluğu doldu.</p><a class="btn" href="#/bosluk/kapat">Bir tur daha: boşluk kapat</a>`}</div></section>
  <div class="hm"><div class="road">${unitH(cur, true)}${C[ci + 1] ? unitH(C[ci + 1]) : ''}<p class="links"><a class="btn2" href="#/yol">Bütün üniteler</a></p></div>
  <aside class="side">${A.seriKutu()}<p class="quick"><a href="#/hizli">5 dakikam var</a>${gaps ? `<a href="#/bosluk">Kapatılacak ${gaps} boşluk</a>` : ''}<a href="#/yaz">Yazma ödevi</a>${A.esit && !A.esit.bagli() ? '<a href="#/esit">Öbür cihazlarla eşitle</a>' : ''}${A.kur && !A.kurulu() ? '<a href="#/kur">Telefona kur</a>' : ''}</p></aside></div>`, {}, 'home');
};

/* Ders yolu: her ünite bir kural, onunla aynı seviyeden bölümler, bir konuşma ve arada bir öykü */
let CR = null;
function course() {
  if (!CR) { CR = []; LV.forEach((l, li) => { const G = D.grammar.filter(g => g.lv === l), T = A.texts.filter(t => t.au && t.lv === l), rd = A.texts.filter(t => !t.au && A.RD(t) && t.lv === l); G.forEach((g, i) => { const tx = T.slice(Math.round(i * T.length / G.length), Math.round((i + 1) * T.length / G.length)); const r = rd.slice(Math.round(i * rd.length / G.length), Math.round((i + 1) * rd.length / G.length)); const st = tx.map(t => ['l', 'dinle', t.t, 'dinle/' + t.id, () => (S().t[t.id] || {}).q != null]); st.splice(1, 0, ['s', 'kural', g.t, 'kural/' + g.id, () => (S().g[g.id] || {}).n >= 8]); if (tx[0]) st.push(['p', 'konus', 'Gölgele: ' + tx[0].t, 'konus/golge/' + tx[0].id, () => (S().t[tx[0].id] || {}).sh > 0]); r.forEach(r => st.push(['r', 'oku', r.t, 'oku/' + r.id, () => (S().t[r.id] || {}).rd != null])); CR.push({ n: CR.length + 1, li, g, st }); }); }); }
  const lo = S().placed ? LV.indexOf(S().lv) : 0; let f = false; CR.forEach(u => { u.dn = u.st.filter(s => s[4]()).length; u.on = false; }); const c = CR.find(u => u.li >= lo && u.dn < u.st.length) || CR.find(u => u.dn < u.st.length); if (c) c.on = true; return CR;
}
const WAVE = [0, 1, 2, 1, 0, 1, 2];
function unitH(u, now) {
  const nx = now ? u.st.findIndex(s => !s[4]()) : -1;
  return `<section class="unit"><header><p class="soft">${LV[u.li]} · Ünite ${u.n}</p><h2>${esc(u.g.t)}</h2><p>${esc(u.g.s)}</p></header><ol>${u.st.map((s, i) => { const ok = s[4](); return `<li style="--x:${WAVE[i % 7]}"><a data-c="${s[0]}" class="${ok ? 'ok' : i === nx ? 'now' : ''}" href="#/${s[3]}"><i>${A.ico(ok ? 'ok' : s[1])}</i><span><b>${esc(s[2])}</b><small>${ok ? 'Tamamlandı' : i === nx ? 'Sıradaki adım' : { l: 'Dinle', s: 'Kural', p: 'Konuş', r: 'Oku' }[s[0]]}</small></span></a></li>`; }).join('')}</ol></section>`;
}
V.yol = id => { const C = course(); if (C[id - 1]) return A.show(`<p class="soft"><a href="#/yol">Bütün üniteler</a></p><div class="road">${unitH(C[id - 1], true)}</div>`, {}, 'narrow'); const dn = C.filter(u => u.dn === u.st.length).length; A.show(`<h1>${C.length} ünite, ${dn} tanesi bitti</h1><p>Kilit yok: istediğin üniteden girebilirsin. İşaretli olan sana önerilen yer.</p>${[0, 1, 2, 3].map(l => `<section class="grp"><h2>${LV[l]}</h2><div class="cols">${C.filter(u => u.li === l).map(u => `<a class="it pr ${u.on ? 'cur' : ''}" style="--p:${(u.dn / u.st.length).toFixed(2)}" href="#/yol/${u.n}"><strong>${u.n}. ${esc(u.g.t)}</strong><span>${esc(u.g.s)}</span><em>${u.dn}/${u.st.length} adım</em></a>`).join('')}</div></section>`).join('')}`); };
V.hizli = () => { const due = A.dueCards().length; if (due >= 5 || A.newLeft()) return A.go('kelime/calis/8'); A.go('bosluk/kapat'); };

/* ---------- Seviye ölçümü ---------- */
V.olc = () => {
  const PSEUDO = 0; let li = 0, res = [], qn = 0, block = [], ok = 0; const N = 10; const lvw = i => A.freq.filter(o => o.li === i && o.t.length < 34);
  const intro = () => { A.show(`<h1>Seviyeni ölçelim</h1><p>Kolaydan zora kelimeler çıkacak, sonra birkaç kural sorusu. Bilmediğinde tahmin etme, <em>Bilmiyorum</em> de. Doğru sıralama buna bağlı.</p><div class="next"><button class="btn" data-a="go">Başla</button><p class="soft links"><button class="lnk" data-a="skip">Atla, A1'den başla</button></p></div>`, { go: () => start(0), skip: () => { S().placed = 1; S().lv = 'A1'; A.save(); A.go(''); } }, 'narrow'); };
  const start = i => { li = i; ok = 0; qn = 0; const all = lvw(i); block = A.shuffle(all).slice(0, N); ask(); };
  const ask = () => { const o = block[qn]; if (!o) { res[li] = Math.max(0, ok / N); if (ok / N >= 0.6 && li < 4) return start(li + 1); return gram(); }
    const wr = A.shuffle(lvw(li).filter(x => x.p === o.p && !A.sameGloss(x.t, o.t) && x !== o)).slice(0, 3); const op = A.shuffle([o, ...wr]);
    A.show(`<div class="bar" style="--p:${((li + qn / N) / 6).toFixed(3)}"></div><p class="soft count">Kelime ${LV[li]} · ${qn + 1} / ${N}</p><p class="en ask">${esc(o.w)}</p><div class="opts">${op.map((x, i) => `<button data-a="a" data-v="${x === o ? 1 : 0}"><kbd>${i + 1}</kbd>${esc(x.t)}</button>`).join('')}<button class="dk" data-a="a" data-v="0"><kbd>5</kbd>Bilmiyorum</button></div>`, { a: v => { if (+v) ok++; else S().k[o.w] = 0; if (+v) S().k[o.w] = 1; qn++; ask(); } }, 'narrow'); A.keys(e => { const b = $$('.opts button')[+e.key - 1]; if (b) b.click(); }); };
  const gram = () => { const qs = []; ['A1', 'A2', 'B1'].forEach(l => { A.shuffle(D.grammar.filter(g => g.lv === l)).slice(0, 5).forEach(g => { const q = g.q.find(x => x.k === 'm'); if (q) qs.push([l, q]); }); }); let i = 0; const sc = { A1: [0, 0], A2: [0, 0], B1: [0, 0] };
    const nx = () => { const x = qs[i]; if (!x) return end(sc); const [l, q] = x, op = A.shuffle(q.a.map((a, k) => [a, k === 0])); A.show(`<div class="bar" style="--p:${(5 / 6 + i / qs.length / 6).toFixed(3)}"></div><p class="soft count">Kural · ${i + 1} / ${qs.length}</p><p class="en ask s">${esc(q.p).replace('___', '<i class="hole"></i>')}</p>${q.tr ? `<p class="soft">${esc(q.tr)}</p>` : ''}<div class="opts en">${op.map(([a, c], k) => `<button data-a="a" data-v="${c ? 1 : 0}"><kbd>${k + 1}</kbd>${esc(a)}</button>`).join('')}<button class="dk" data-a="a" data-v="0"><kbd>${op.length + 1}</kbd>Bilmiyorum</button></div>`, { a: v => { sc[l][1]++; sc[l][0] += +v; i++; nx(); } }, 'narrow'); A.keys(e => { const b = $$('.opts button')[+e.key - 1]; if (b) b.click(); }); }; nx(); };
  const end = sc => { const cnt = LV.map((l, i) => A.words.filter(o => o.li === i).length); const p = i => res[i] == null ? 0 : Math.max(0, res[i]); const size = Math.round(cnt.reduce((s, n, i) => s + n * p(i), 0) / 50) * 50;
    let w = 0; for (let i = 0; i < 4; i++) if (p(i) >= 0.8) w = i + 1; const gr = ['A1', 'A2', 'B1'].findIndex(l => sc[l][1] && sc[l][0] / sc[l][1] < 0.6); const gi = gr < 0 ? 3 : gr; const lv = Math.min(3, w, gi + 1);
    S().lv = LV[lv]; S().placed = Date.now(); S().size = size; A.save();
    A.show(`<h1>Başlangıç noktan ${LV[lv]}</h1><p>Uygulamadaki ${A.words.length} sık kelimenin yaklaşık <strong>${size}</strong> tanesini biliyorsun. ${gi < 3 ? `Kurallarda ilk zorlandığın yer ${['A1', 'A2', 'B1'][gi]}.` : 'Kural sorularını rahat geçtin.'}</p><p class="soft">Bu kısa bir tarama, resmî bir sınav değil. Seviyeyi Boşluklarım sayfasından istediğin an değiştirebilirsin.</p><div class="next">${lv ? '<a class="btn" href="#/kelime/tara">Bilmediğin kelimeleri bul</a>' : '<a class="btn" href="#/kelime/calis">İlk kelimelere başla</a>'}<p class="soft links"><a href="#/">Ana sayfa</a></p></div>`, {}, 'narrow'); };
  intro();
};

/* ---------- Kelime ---------- */
V.kelime = (sub, arg) => {
  if (sub === 'calis') return study(+arg || 0); if (sub === 'tara') return sweep(A.topics[arg]); if (sub === 'liste') return list(arg); if (sub === 'konu' && A.topics[arg]) return topic(A.topics[arg]);
  const due = A.dueCards().length, nw = A.newLeft(), n = Object.keys(S().c).length, tom = A.dueCards(A.dayStart() + A.DAY + 1000).length - due, op = A.open(A.isNew).slice(0, 2).map(x => x[0]);
  A.show(`<h1>${due ? `${due} kelime geri dönmeni bekliyor` : nw ? 'Tekrarın yok, yenilere yer var' : 'Bugünlük kelimen tamam'}</h1><p>${due && nw ? `Ardından ${nw} yeni kelime gelecek. ` : !due && nw ? `Bugün ${nw} yeni kelime alabilirsin. ` : due > 80 ? 'Tekrar borcu birikti; erimeden yeni kelime açılmıyor. ' : ''}${tom > 0 ? `Yarın ${tom} tekrar var. ` : ''}${op.length ? `Yeni kelimeler “${op.map(t => esc(t.t)).join('” ve “')}” ${op.length > 1 ? 'konularından' : 'konusundan'} geliyor.` : ''}</p>
  <div class="next">${due || nw ? `<a class="btn" href="#/kelime/calis">Başla</a>` : `<button class="btn" data-a="more">5 kelime daha aç</button>`}</div>
  <div class="ways"><a href="#/kelime/tara"><strong>Boşluk taraması</strong><span>Kelimeler hızla akar, bilmediklerin sıraya girer. İki dakikada 30 kelime.</span></a><a href="#/kelime/liste/obek"><strong>Öbek fiiller</strong><span>give up, look after, run out of. Konuşmanın yarısı bunlar.</span></a><a href="#/kelime/liste/kalip"><strong>Birlikte gezen kelimeler</strong><span>“make a decision” denir, “do a decision” denmez.</span></a></div>
  <form class="find" data-f><label for="q">Kelime ara</label><input id="q" type="search" autocomplete="off" placeholder="İngilizce ya da Türkçe"></form><div id="fr"></div>${n ? `<p class="soft">Kartların: ${n}. Bir kelime 10 dakika, 1, 3, 7, 16, 35 ve 90 gün aralıklarla geri gelir.</p>` : ''}${LV.map(l => { const ts = A.topics.filter(t => t.l === l); return `<section class="grp"><h2>${l} · ${ts.length} konu, ${ts.reduce((s, t) => s + t.w.length, 0)} kelime</h2>${l === 'B2+' ? '<p class="soft">Kurs kitaplarının konu listelerinde yok, ama İngilizcede sık geçiyor.</p>' : ''}<div class="cols">${ts.map(t => { const k = t.w.filter(A.known).length; return `<a class="it pr ${op.includes(t) ? 'cur' : ''}" style="--p:${(k / t.w.length).toFixed(2)}" href="#/kelime/konu/${t.i}"><strong>${esc(t.t)}</strong><span class="en">${esc(t.w.slice(0, 4).map(o => o.w).join(', '))}…</span><em>${k}/${t.w.length}</em></a>`; }).join('')}</div></section>`; }).join('')}`, { more: () => { A.day().n = Math.max(0, (A.day().n || 0) - 5); A.save(); A.go('kelime/calis'); }, add: (id, b) => { const o = A.item(id); if (id[0] === 'w') S().k[o.w] = 0; A.want(id); b.disabled = true; b.textContent = 'Sırada'; }, say: v => A.say(v) });
  $('#q').addEventListener('input', e => find(e.target.value)); $('.find').addEventListener('submit', e => e.preventDefault());
};
const rowW = o => `<div class="wr"><button class="en" data-a="say" data-v="${esc(o.w)}">${esc(o.w)}</button><span>${esc(o.t)}</span>${S().c[o.id] || S().want.includes(o.id) ? `<em class="soft">${S().c[o.id] ? 'kartın var' : 'sırada'}</em>` : `<button class="lnk" data-a="add" data-v="${esc(o.id)}">Ekle</button>`}</div>`;
function find(q) { q = q.trim().toLocaleLowerCase('tr'); const e = q.replace(/ı/g, 'i'); if (q.length < 2) { $('#fr').innerHTML = ''; return; } const r = [...A.words, ...A.phr].filter(o => o.w.toLowerCase().startsWith(e) || o.f.includes(e) || o.t.toLocaleLowerCase('tr').includes(q)).sort((a, b) => (b.w.toLowerCase() === e) - (a.w.toLowerCase() === e) || (b.w.toLowerCase().startsWith(e)) - (a.w.toLowerCase().startsWith(e)) || (a.r || 9e3) - (b.r || 9e3)).slice(0, 12); $('#fr').innerHTML = r.length ? r.map(rowW).join('') : '<p class="soft">Bu listede yok.</p>'; }
function list(k) { const g = k === 'obek' ? 'Öbek fiiller' : 'Kelime eşleşmeleri', it = A.phr.filter(o => o.grp === g); A.show(`<h1>${k === 'obek' ? 'Öbek fiiller' : 'Birlikte gezen kelimeler'}</h1><p>Dokununca okunur. Eklediğin kalıp bir sonraki kelime turunda çıkar.</p><div class="next"><button class="btn" data-a="all">İlk 10 taneyi sıraya koy</button></div><div class="wl">${it.map(rowW).join('')}</div>`, { say: v => A.say(v), add: (id, b) => { A.want(id); b.disabled = true; b.textContent = 'Sırada'; }, all: () => { it.filter(o => !S().c[o.id] && !S().want.includes(o.id)).slice(0, 10).forEach(o => A.want(o.id)); list(k); A.toast('Sıraya eklendi.'); } }); }

/* Kurs konusu: kelimeleri gör, sıraya koy ya da tara */
function topic(t) {
  const k = t.w.filter(A.known).length, nw = t.w.filter(o => A.isNew(o) && !S().want.includes(o.id)), un = t.w.filter(o => S().k[o.w] == null && !S().c[o.id] && !S().want.includes(o.id)).length, a = A.topics[t.i - 1], b = A.topics[t.i + 1], n = Math.min(10, nw.length);
  A.show(`<p class="soft count">${t.l} · ${esc(t.k)}</p><h1>${esc(t.t)}</h1><p>${t.w.length} kelime, ${k} tanesi tanıdık. Dokununca okunur.</p><div class="next">${n ? `<button class="btn" data-a="all">${n === nw.length ? `${n} kelimeyi` : `İlk ${n} kelimeyi`} sıraya koy</button>` : '<a class="btn" href="#/kelime/calis">Çalış</a>'}<p class="soft links">${un ? `<a href="#/kelime/tara/${t.i}">Önce bildiklerimi ayır</a>` : ''}<a href="#/kelime">Bütün konular</a></p></div><div class="wl">${t.w.map(rowW).join('')}</div><p class="links">${a ? `<a href="#/kelime/konu/${a.i}">Önceki: ${esc(a.t)}</a>` : ''}${b ? `<a href="#/kelime/konu/${b.i}">Sonraki: ${esc(b.t)}</a>` : ''}</p>`, { say: v => A.say(v), add: (id, el) => { S().k[A.item(id).w] = 0; A.want(id); el.disabled = true; el.textContent = 'Sırada'; }, all: () => { nw.slice(0, 10).forEach(o => A.want(o.id)); topic(t); A.toast('Sıraya eklendi.'); } });
}

/* Tarama: anlamı seç; bilinmeyen sıraya, bilinen kenara */
function sweep(tp) {
  const li = LV.indexOf(S().lv); const pool = (tp ? tp.w : A.freq).filter(o => S().k[o.w] == null && !S().c[o.id] && !S().want.includes(o.id) && (tp || o.li >= Math.max(0, li - 1))).slice(0, 220); const it = A.shuffle(pool).slice(0, 30).sort((a, b) => a.li - b.li); let i = 0, bad = [];
  const nx = () => { const o = it[i]; if (!o) return end(); const op = A.shuffle([o, ...A.shuffle(A.words.filter(x => x.li === o.li && x.p === o.p && x !== o && !A.sameGloss(x.t, o.t))).slice(0, 2)]); A.show(`<div class="bar" style="--p:${(i / it.length).toFixed(3)}"></div><p class="soft count">${i + 1} / ${it.length}</p><p class="en ask">${esc(o.w)}</p><div class="opts">${op.map((x, k) => `<button data-a="a" data-v="${x === o ? 1 : 0}"><kbd>${k + 1}</kbd>${esc(x.t)}</button>`).join('')}<button class="dk" data-a="a" data-v="0"><kbd>4</kbd>Bilmiyorum</button></div>`, { a: v => { if (+v) S().k[o.w] = 1; else { S().k[o.w] = 0; A.want(o.id); bad.push(o); } i++; A.save(); nx(); } }, 'narrow'); A.keys(e => { const b = $$('.opts button')[+e.key - 1]; if (b) b.click(); }); };
  const end = () => A.show(`<h1>${bad.length ? `${bad.length} boşluk buldun` : 'Bu turda boşluk yok'}</h1><p>${bad.length ? 'Hepsi kelime sırasının başına geçti. Yeni kelime hakkın kadarı bugün, kalanı sonraki günlerde gelecek.' : 'Bildiklerin kenara ayrıldı, önüne bir daha çıkmayacak.'}</p><div class="wl">${bad.map(rowW).join('')}</div><div class="next">${bad.length ? '<a class="btn" href="#/kelime/calis">Şimdi çalış</a>' : '<button class="btn" data-a="re">Bir tur daha</button>'}</div>`, { re: () => sweep(tp), say: v => A.say(v) }, 'narrow'); it.length ? nx() : end();
}

/* Çalışma turu */
function study(limit) {
  const due = A.dueCards().slice(0, limit || 40), nw = A.nextNew(Math.min(A.newLeft(), limit ? Math.max(0, Math.min(4, limit - due.length)) : 10)); const Q = [];
  const D0 = due.map(id => ({ o: A.item(id), k: 'r', first: true })); let step = Math.max(1, Math.floor((D0.length + 1) / (nw.length + 1))); let di = 0; nw.forEach(o => { for (let j = 0; j < step && di < D0.length; j++) Q.push(D0[di++]); Q.push({ o, k: 'n' }); }); while (di < D0.length) Q.push(D0[di++]);
  if (!Q.length) { A.show(`<h1>Şu an tekrar yok</h1><p>Yeni kelime hakkın da bugün doldu.</p><div class="next"><a class="btn" href="#/kelime/tara">Boşluk taraması yap</a><p class="soft links"><a href="#/">Ana sayfa</a></p></div>`, {}, 'narrow'); return; }
  const tot = Q.length; let done = 0, okc = 0, badl = new Set(), newc = 0;
  const later = (x, n) => Q.splice(Math.min(Q.length, n), 0, x);
  const head = () => `<div class="bar" style="--p:${(done / Math.max(tot + newc, 1)).toFixed(3)}"></div>`;
  const nx = () => { const x = Q.shift(); if (!x) return end(); if (x.k === 'n') return intro(x); ask(x); };
  const intro = x => { const o = x.o, s = o.s[0]; const c = s && A.cloze(o, s[0]); A.show(`${head()}<p class="soft count">Yeni ${o.id[0] === 'p' ? 'kalıp' : 'kelime'}</p><p class="en ask">${esc(o.w)}</p><p class="tr big">${esc(o.t)}</p>${o.d ? `<p class="en def">${esc(o.d)}</p>` : ''}${s && s[0] ? `<p class="en sent">${c ? esc(c[0]) + `<b>${esc(c[1])}</b>` + esc(c[2]) : esc(s[0])}</p><p class="soft">${esc(s[1])}</p>` : ''}<div class="next"><button class="btn" data-a="ok">Tamam, birazdan sor</button><p class="soft links"><button class="lnk" data-a="say">Tekrar dinle</button><button class="lnk" data-a="kn">Zaten biliyorum</button></p></div>`, { say: () => A.say(o.w), ok: () => { S().c[o.id] = [0, Date.now(), 0, 0]; A.day().n = (A.day().n || 0) + 1; S().want = S().want.filter(i => i !== o.id); A.save(); newc++; later({ o, k: 'r', first: false, hint: 1, again: 1 }, 3); nx(); }, kn: () => { S().k[o.w] = 1; S().c[o.id] = [5, A.dayStart() + 35 * A.DAY, 0, 1]; S().want = S().want.filter(i => i !== o.id); A.save(); const m = A.nextNew(12).find(q => !Q.some(y => y.o === q)); if (m) Q.unshift({ o: m, k: 'n' }); nx(); } }, 'narrow'); A.say(o.w); A.keys(e => { if (e.key === 'Enter') { e.preventDefault(); A.acts.ok(); } }); };
  const ask = x => {
    const o = x.o, c = S().c[o.id] || [0, 0, 0, 0], reps = c[3], s = o.s.length ? o.s[reps % o.s.length] : null; let pre, form, post, mode = x.hint ? 'c' : ['c', 't', 'l'][reps % 3]; if (mode === 'l' && !A.canSay()) mode = 'c';
    if (o.gap) { form = o.ans; pre = null; } else { const z = s && A.cloze(o, s[0]); if (z) [pre, form, post] = z; else mode = 't'; }
    if (mode === 'l' && (o.gap || o.id[0] === 'x')) mode = 'c'; let tries = 0, hard = 0; const hint = x.hint || c[2] > 1 ? form || o.w : '';
    const w0 = (form || o.w), inp = w => `<input class="hole" id="in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="en" aria-label="Boşluğu doldur" style="width:${Math.max(3, w.length * 0.62 + 1.2)}em" ${hint ? `placeholder="${esc(w[0])}"` : ''}>`;
    let body, target = w0;
    if (o.gap) { let first = true; body = `<p class="en sent">${esc(o.gap).replace(/___/g, () => { if (first) { first = false; return inp(o.ans); } return '<i class="hole"></i>'; })}</p><p class="tr">${esc(o.t)}</p><p class="soft">${esc(s[1])}</p>`; }
    else if (mode === 'l') body = `<p class="soft">Duyduğun cümledeki eksik kelimeyi yaz.</p><p class="en sent">${esc(pre)}${inp(form)}${esc(post)}</p><p class="soft"><button class="lnk" data-a="say">Tekrar dinle</button></p>`;
    else if (mode === 't') { target = o.w; body = `<p class="tr big">${esc(o.t)}</p><p class="soft">${esc(o.p ? pos(o.p) : '')}${o.d ? ` · <span class="en">${esc(o.d)}</span>` : ''}</p><p class="en ask">${inp(o.w)}</p>`; }
    else body = `<p class="en sent">${esc(pre)}${inp(form)}${esc(post)}</p><p class="tr">${esc(o.t)}</p>${s[1] ? `<p class="soft">${esc(s[1])}</p>` : ''}`;
    A.show(`${head()}<form id="fm">${body}<p id="fb" class="fb" aria-live="polite"></p><div class="next"><button class="btn">Kontrol et</button><p class="soft links"><button type="button" class="lnk" data-a="dk">Hatırlamıyorum</button></p></div></form>`, { say: () => A.say(s[0]), dk: () => fin(0, '') }, 'narrow'); const I = $('#in'); I.focus(); if (mode === 'l') A.say(s[0]);
    $('#fm').addEventListener('submit', e => { e.preventDefault(); const v = I.value.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' '); if (!v) return; const T = target.toLowerCase().replace(/’/g, "'"); if (v === T || A.norm(v) === A.norm(T)) return fin(hard ? 1 : 2, v);
      const say = m => { $('#fb').textContent = m; hard = 1; I.select(); }; if (tries++ < 2) { if ((o.f.includes(v) || v === o.w.toLowerCase()) && v !== T) return say('Kelime doğru, bu cümledeki biçimi farklı. Bir daha dene.'); const l = A.look(v); if (l && l.o && l.o !== o && A.sameGloss(l.o.t, o.t)) return say(`Anlamı uyuyor, aranan başka bir kelime. ${T[0].toUpperCase()} ile başlıyor.`); if (T.length > 3 && A.lev(v, T) === 1 && tries === 1) return say('Çok yakın, bir harfi kontrol et.'); } fin(0, v); });
    const fin = (r, v) => { A.keys(null); const isF = x.first; A.grade(S().c, o.id, r, isF); if (r) { A.add('w', 1); okc++; if (x.again) later({ o, k: 'r', first: false }, 6); else done++; } else { badl.add(o); later({ o, k: 'r', first: false, hint: 1 }, 4); }
      const full = o.gap || !s || !s[0] ? (s ? s[0] : '') : s[0]; const z = s && !o.gap && A.cloze(o, s[0]); A.show(`${head()}<p class="fb ${r ? 'good' : 'bad'}">${r === 2 ? 'Doğru' : r === 1 ? 'Doğru, ama yardımla' : v ? `<s class="en">${esc(v)}</s> yazdın` : 'Hatırlayamadın, sorun değil'}</p><p class="en ask">${esc(o.w)}</p><p class="tr">${esc(o.t)}</p>${full ? `<p class="en sent">${z ? esc(z[0]) + `<b>${esc(z[1])}</b>` + esc(z[2]) : esc(full)}</p><p class="soft">${esc(s[1])}</p>${s[2] ? `<p class="cred">Cümle: ${esc(s[3] || '')}${s[4] && s[4] !== s[3] ? ', çeviri ' + esc(s[4]) : ''}, <a href="https://tatoeba.org/en/sentences/show/${esc(s[2])}" target="_blank" rel="noopener">Tatoeba</a></p>` : ''}` : ''}<div class="next"><button class="btn" data-a="go">Devam</button>${!r ? '<p class="soft">Birazdan yine soracağım.</p>' : `<p class="soft">${x.again ? 'Tur bitmeden ipucusuz bir kez daha soracağım.' : when(S().c[o.id][1])}</p>`}</div>`, { go: nx }, 'narrow'); A.say(full || o.w); $('.btn').focus(); };
  };
  const when = t => { const d = Math.round((t - A.dayStart()) / A.DAY); return d <= 0 ? 'Bugün yine gelecek.' : d === 1 ? 'Yarın yine gelecek.' : `${d} gün sonra yine gelecek.`; };
  const end = () => { const b = [...badl]; A.show(`<h1>${okc} hatırlama</h1><p>${newc ? `${newc} yeni kelime yarın ilk tekrarına gelecek. ` : ''}${b.length ? 'Takıldıkların:' : 'Takıldığın kelime olmadı.'}</p><div class="wl">${b.map(rowW).join('')}</div><div class="next"><a class="btn" href="#/">Bitir</a><p class="soft links"><a href="#/kelime">Kelime sayfası</a></p></div>`, { say: v => A.say(v) }, 'narrow'); };
  nx();
}
A.start = async () => { await A.load(); A.theme(); if (A.boot) { if (!A.S.placed) A.show('<p class="soft">İlerlemen getiriliyor…</p>'); else route(); await A.boot(); if (A.S.ts) A.save(); if (!$('.home') && !location.hash.slice(2)) route(); else if (!location.hash.slice(2)) V[''](); else if (!$('h1,.ask')) route(); } else route(); };
})();
