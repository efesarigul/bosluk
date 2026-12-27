/* Boşluk: seviye ölçümü.
   1) Kelime: UVLT, sıklık sırasına göre binlik katlar. 2) Kural: seviye başına 12 soru. 3) B2 için ayrıca LexTALE.
   Sonuç bu ölçülerin en düşüğüdür. */
(function () {
'use strict';
const { $, $$, esc, LV, V } = A, S = () => A.S, SURUM = 2, YER = 'bosluk.olcum', GECER = 10, KURAL = 12;
/* Milton ve Alexiou 2009: en sık 5000 kelimeden kaçı biliniyor; A2 en az 1500, B1 en az 2750, B2 en az 3250 */
const SINIR = [1500, 2750, 3250];
A.olcum = {
  /* boş bırakılan 0; yanlış, altı seçenekte şans payı kadar düşer (doğru - yanlış / 5) */
  kat: c => Math.max(0, c.d - c.y / 5),
  kelime: K => { const n = Math.round(K.reduce((s, c) => s + A.olcum.kat(c) / 30 * 1000, 0)); return { n, sv: SINIR.filter(x => n >= x).length }; },
  oturdu: (c, i) => c.d >= (i < 3 ? 29 : 24), /* Webb ve ark. 2017 */
  kural: R => { const i = R.findIndex(x => x < GECER); return i < 0 ? R.length : i; },
  lex: L => { const s = L.slice(3), y = x => { const z = s.filter(q => q[1] === x); return z.filter(q => q[0] === x).length / z.length * 100; }; return Math.round((y(1) + y(0)) / 2 * 10) / 10; }, /* [cevap, doğrusu]; ilk üçü ısınma */
  sonuc: z => { const k = A.olcum.kelime(z.K).sv, g = Math.min(k, A.olcum.kural(z.R)); return g === 3 && !(z.lx >= 60) ? 2 : g; },
  sor: li => { /* her konudan en çok bir soru; elverdikçe yazarak yanıtlanan */
    const G = A.shuffle(D.grammar.filter(g => g.lv === LV[li])), yz = q => q.k === 'g' && q.p.includes('___') && q.p.includes('('), sc = q => q.k === 'm' && q.p.includes('___') && q.a.length > 2;
    const a = G.filter(g => g.q.some(yz)).map(g => A.pick(g.q.filter(yz))), b = G.filter(g => !g.q.some(yz) && g.q.some(sc)).map(g => A.pick(g.q.filter(sc))); const n = Math.max(6, KURAL - b.length); const r = a.slice(0, n).concat(b).slice(0, KURAL);
    return A.shuffle(r.length < KURAL ? r.concat(a.slice(n, n + KURAL - r.length)) : r);
  }
};
A.olcEski = () => !!S().placed && !(S().olc && S().olc.v >= SURUM);
const oku = () => { try { const z = JSON.parse(localStorage.getItem(YER)); return z && z.v === SURUM && Date.now() - z.t < 2 * A.DAY ? z : null; } catch (e) { return null; } };
const yaz = z => { try { z ? localStorage.setItem(YER, JSON.stringify(z)) : localStorage.removeItem(YER); } catch (e) { } };
const tus = () => A.keys(e => { if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; const b = $$('.opts button')[+e.key - 1]; if (b) b.click(); });

V.olc = () => {
  let z = oku(); const M = D.olcme;
  const intro = () => { const once = S().placed, yar = z;
    A.show(`<h1>Seviyeni ölçelim</h1><p>Önce kelime, ardından kural. Kolaydan zora gider ve sana zor gelmeye başladığı yerde durur; bu yüzden 5 ile 20 dakika arası sürer.</p><p>Bilmediğini <em>boş bırak</em>. Tahmin sonucu yükseltmez, yanlış cevap puan düşürür. Sözlüğe bakma.</p>${once ? '<p class="soft">Kartların, bitirdiğin dersler ve serin olduğu gibi kalır. Test yalnız seviyeni değiştirir.</p>' : ''}<div class="next"><button class="btn" data-a="${yar ? 'dv' : 'go'}">${yar ? 'Kaldığın yerden sürdür' : 'Başla'}</button><p class="soft links">${yar ? '<button class="lnk" data-a="go">Baştan başla</button>' : ''}<button class="lnk" data-a="skip">${once ? 'Şimdi değil' : 'Atla, A1\'den başla'}</button></p></div><p class="cred">Kelime soruları: Updated Vocabulary Levels Test (Webb, Sasao ve Ballance 2017). <a href="#/kaynak">Seviye nasıl hesaplanıyor?</a></p>`, {
      go: () => { z = { v: SURUM, t: Date.now(), K: [], c: [], R: [], q: null, r: [], L: [] }; ornek(); }, dv: () => adim(), skip: () => { if (!S().placed) { S().placed = 1; S().lv = 'A1'; A.save(); } A.go(''); } }, 'narrow'); };
  const ornek = () => A.show(`<h1>Nasıl yapılıyor?</h1><p>Üç İngilizce tanım, altı kelime var. Her tanıma uyan kelimeye dokun. Üç kelime boşta kalır.</p><div class="esl en"><p><span>land with water all around it</span><b>island</b></p><p><span>part of your body used for eating and talking</span><b>mouth</b></p><p><span>piece of music</span><b>song</b></p></div><p class="soft">Kelimeler: <span class="en">game, island, mouth, movie, song, yard</span></p><div class="next"><button class="btn" data-a="go">Anladım, başla</button></div>`, { go: () => adim() }, 'narrow');
  const adim = () => { yaz(z);
    const son = z.K[z.K.length - 1], bitti = z.K.length === 5 || (son && A.olcum.kat(son) < 10) || (z.K.length && A.olcum.kelime(z.K).sv === 3); if (!bitti) return kelime();
    const hd = A.olcum.kelime(z.K).sv; if (A.olcum.kural(z.R) === z.R.length && z.R.length < hd) return kural();
    if (hd === 3 && A.olcum.kural(z.R) === 3 && z.L.length < M.lex.length) return z.L.length ? lex() : lexG(); end(); };

  const kelime = () => { const b = z.K.length, n = z.c.length, [W, T] = M.uvlt[b][n], sec = [null, null, null]; let on = 0;
    const ciz = () => { A.show(`<div class="bar" style="--p:${((b + n / 10) / 6).toFixed(3)}"></div><p class="soft count">Kelime · ${b + 1}. bin · ${n + 1} / 10</p><div class="esl en">${T.map((t, i) => `<button data-a="s" data-v="${i}" class="${i === on ? 'on' : ''}" aria-pressed="${i === on}"><span>${esc(t[0])}</span><b>${sec[i] == null ? '<i class="hole"></i>' : esc(W[sec[i]])}</b></button>`).join('')}</div><div class="opts en kw">${W.map((w, i) => `<button data-a="w" data-v="${i}" class="${sec.includes(i) ? 'x' : ''}">${esc(w)}</button>`).join('')}</div><div class="next"><button class="btn" data-a="ok">${sec.every(x => x != null) ? 'Devam' : sec.some(x => x != null) ? 'Kalanını bilmiyorum, devam' : 'Hiçbirini bilmiyorum, devam'}</button></div>`, {
      s: i => { on = +i; sec[on] = null; ciz(); },
      w: i => { i = +i; const e = sec.indexOf(i); if (e >= 0) { sec[e] = null; on = e; } else { sec[on] = i; const k = sec.indexOf(null); if (k >= 0) on = k; } ciz(); },
      ok: () => { const d = sec.filter((x, i) => x === T[i][1]).length; z.c.push([d, sec.filter(x => x != null).length - d]); if (z.c.length === 10) { z.K.push({ d: z.c.reduce((a, x) => a + x[0], 0), y: z.c.reduce((a, x) => a + x[1], 0) }); z.c = []; } adim(); } }, 'narrow'); tus(); };
    ciz(); };

  const kural = () => { const li = z.R.length; if (!z.q) { z.q = A.olcum.sor(li); z.r = []; yaz(z); } const i = z.r.length, q = z.q[i];
    const ver = ok => { z.r.push(ok ? 1 : 0); if (z.r.length === z.q.length) { z.R.push(z.r.reduce((a, x) => a + x, 0)); z.q = null; } adim(); };
    const bas = `<div class="bar" style="--p:${(5 / 6 + (li + i / KURAL) / 24).toFixed(3)}"></div><p class="soft count">Kural · ${LV[li]} · ${i + 1} / ${z.q.length}</p>`, tr = q.tr ? `<p class="soft">${esc(q.tr)}</p>` : '';
    if (q.k === 'g') { A.show(`${bas}<p class="en ask s">${esc(q.p).replace('___', '<input class="hole" id="in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="en" aria-label="Boşluğu doldur" style="width:9em">')}</p>${tr}<p class="soft">Ayraçtaki kelimeyi doğru biçime sok.</p><div class="next"><button class="btn" data-a="ok">Devam</button><p class="soft links"><button class="lnk" data-a="no">Bilmiyorum</button></p></div>`, { ok: () => { const v = $('#in').value.trim(); if (!v) return $('#in').focus(); ver(q.a.some(a => A.eq(v, a) || A.eq(v, q.p.replace('___', a)))); }, no: () => ver(false) }, 'narrow'); $('#in').focus(); $('#in').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); A.acts.ok(); } }); return; }
    const op = A.shuffle(q.a.map((a, k) => [a, k === 0])); A.show(`${bas}<p class="en ask s">${esc(q.p).replace('___', '<i class="hole"></i>')}</p>${tr}<div class="opts en">${op.map(([a, c], k) => `<button data-a="a" data-v="${c ? 1 : 0}"><kbd>${k + 1}</kbd>${esc(a)}</button>`).join('')}<button class="dk" data-a="a" data-v="0"><kbd>${op.length + 1}</kbd>Bilmiyorum</button></div>`, { a: v => ver(+v) }, 'narrow'); tus(); };

  const lexG = () => A.show(`<h1>Son adım: bu kelime var mı?</h1><p>63 kelime göreceksin. Bir kısmı gerçek, bir kısmı uydurma. Gerçek bir İngilizce kelimeyse <em>Evet</em>, değilse ya da <strong>emin değilsen</strong> <em>Hayır</em> de. Anlamını tam bilmesen de var olduğundan eminsen Evet diyebilirsin.</p><p class="soft">İngiliz yazımı kullanılır: colour, realise. Süre sınırı yok.</p><div class="next"><button class="btn" data-a="go">Başla</button></div><p class="cred">LexTALE (Lemhöfer ve Broersma 2012).</p>`, { go: lex }, 'narrow');
  const lex = () => { const i = z.L.length; A.show(`<div class="bar" style="--p:${(0.96 + i / M.lex.length / 25).toFixed(3)}"></div><p class="soft count">Bu kelime var mı? · ${i + 1} / ${M.lex.length}</p><p class="en ask">${esc(M.lex[i][0])}</p><div class="opts kw"><button data-a="a" data-v="1"><kbd>1</kbd>Evet</button><button data-a="a" data-v="0"><kbd>2</kbd>Hayır</button></div>`, { a: v => { z.L.push([+v, M.lex[i][1]]); adim(); } }, 'narrow'); tus(); };

  const end = () => { if (z.L.length) z.lx = A.olcum.lex(z.L); const k = A.olcum.kelime(z.K), sv = A.olcum.sonuc(z), kr = A.olcum.kural(z.R), eski = S().placed > 1 ? S().lv : '', t = Date.now();
    S().lv = LV[sv]; S().lvt = S().placed = t; S().size = k.n; S().olc = { v: SURUM, t, K: z.K, R: z.R, lx: z.lx == null ? null : z.lx, n: k.n, lv: LV[sv], eski }; yaz(null); A.save();
    const neden = sv < k.sv ? (kr <= sv ? `Kelimen ${LV[k.sv]} için yetiyor, ama ${LV[kr]} kurallarında ${z.R[kr]} / ${KURAL} yaptın; geçmek için ${GECER} gerekiyordu.` : `Kelime ve kural B2 için yetti, ama son testte %${String(z.lx).replace('.', ',')} aldın; B2 için en az %60 gerekiyor.`) : sv === 3 ? 'Kelime, kural ve son test aynı yeri gösteriyor. Uygulamanın en üst basamağı bu.' : `Seni burada tutan kelime sayısı: ${LV[sv + 1]} için en sık 5000 kelimenin yaklaşık ${SINIR[sv]} tanesi gerekiyor.`;
    const ck = z.K.findIndex((c, i) => !A.olcum.oturdu(c, i));
    A.show(`<h1>Seviyen ${LV[sv]}</h1><p>En sık 5000 kelimenin yaklaşık <strong>${k.n}</strong> tanesini tanıyorsun. ${neden}</p>${eski && eski !== LV[sv] ? `<p>Önceki seviyen ${esc(eski)} idi. Kartların, bitirdiğin dersler ve serin yerinde duruyor.</p>` : ''}<h2>Kelime katların</h2><div class="lvs">${z.K.map((c, i) => `<p><b>${i + 1}. bin</b><i style="--p:${(c.d / 30).toFixed(3)}"></i><span>${c.d} / 30</span></p>`).join('')}</div>${ck >= 0 ? `<p class="soft">Önce ${ck + 1}. bini sağlamlaştır. Testi hazırlayanlar bir katı tamam saymak için ilk üç binde 29, sonrasında 24 doğru istiyor.</p>` : ''}${z.R.length ? `<h2>Kurallar</h2><div class="lvs">${z.R.map((x, i) => `<p><b>${LV[i]}</b><i style="--p:${(x / KURAL).toFixed(3)}"></i><span>${x} / ${KURAL}</span></p>`).join('')}</div>` : ''}<p class="soft">Bu test okurken tanıdığın kelimeyi ve kuralı ölçer; dinleme ve konuşma seviyen farklı olabilir. Resmî bir belge yerine geçmez.</p><div class="next"><a class="btn" href="#/">Yoluna devam et</a><p class="soft links"><a href="#/kelime/tara">Bilmediğin kelimeleri bul</a><a href="#/kaynak">Nasıl hesaplandı?</a></p></div>`, {}, 'narrow'); };
  intro();
};
})();
