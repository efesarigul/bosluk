/* Boşluk: günlük seri. Uygulamada geçen etkin süre 10 dakikayı bulunca gün sayılır; gün 04.00'te döner.
   Süre her cihaz için ayrı alanda (u:kimlik) durur, böylece eşitlenince toplanır. */
(function () {
'use strict';
const HEDEF = 600, BOSTA = 120e3, ADIM = 5000; let dev = '', son = Date.now(), once = Date.now(), kayit = Date.now();
try { dev = localStorage.getItem('bosluk.cihaz') || ''; if (!dev) { dev = Math.random().toString(36).slice(2, 8); localStorage.setItem('bosluk.cihaz', dev); } } catch (e) { dev = 'x'; }
const us = x => Object.keys(x || {}).filter(k => k.startsWith('u:'));
const gun = i => A.dayStart() - i * A.DAY + 12 * 36e5, veri = i => A.S.d[A.dayKey(gun(i))];
A.sure = x => us(x).reduce((s, k) => s + x[k], 0);
/* süre ölçülmeden önceki günler eski ölçüyle, yani yapılan alıştırmayla sayılır */
A.tam = x => !!x && (us(x).length ? A.sure(x) >= HEDEF : (x.w || 0) + (x.s || 0) + (x.l || 0) / 60 + (x.p || 0) / 60 + (x.r || 0) / 50 >= 5);
A.seri = () => { const bugun = A.tam(veri(0)); let n = bugun ? 1 : 0; for (let i = 1; A.tam(veri(i)); i++) n++; let en = 0, c = 0, p = 0; Object.keys(A.S.d).filter(k => A.tam(A.S.d[k])).sort().forEach(k => { const t = Date.parse(k + 'T12:00Z'); c = t - p === A.DAY ? c + 1 : 1; p = t; en = Math.max(en, c); }); return { n, bugun, en, dk: Math.min(10, Math.floor(A.sure(veri(0)) / 60)), p: Math.min(1, A.sure(veri(0)) / HEDEF) }; };
const ic = () => { const s = A.seri(); return `<h2>${s.n ? `${s.n} günlük seri` : 'Seri başlat'}</h2><div class="srb"><div class="srp" style="--p:${s.p.toFixed(3)}" role="img" aria-label="Bugün 10 dakikanın ${s.dk} dakikası"></div></div><p class="soft">${s.bugun ? 'Bugünün 10 dakikası tamam.' : `Bugün ${s.dk} / 10 dakika. ${s.n ? 'Doldurunca serin sürer.' : 'Doldurunca seri başlar.'}`}${s.en > s.n ? ` En uzun serin ${s.en} gün.` : ''}</p><p class="wk">${[6, 5, 4, 3, 2, 1, 0].map(i => { const f = A.tam(veri(i)); return `<span class="${f ? 'f' : ''}">${f ? A.ico('ok') : ''}<small>${['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'][new Date(gun(i)).getDay()]}</small></span>`; }).join('')}</p>`; };
A.seriKutu = () => `<section class="sr" id="sr">${ic()}</section>`;
/* toplam süre: bütün günler, bütün cihazlar */
const yaz = s => { const d = Math.floor(s / 60), h = Math.floor(d / 60); return h ? `${h} saat${d % 60 ? ` ${d % 60} dakika` : ''}` : `${d} dakika`; };
const tp = () => { const g = Object.keys(A.S.d).filter(k => A.sure(A.S.d[k]) > 0).sort(), t = g.reduce((s, k) => s + A.sure(A.S.d[k]), 0); return `<p class="tsay">${yaz(t)}</p><p class="soft">${g.length ? `${new Date(g[0] + 'T12:00').toLocaleDateString('tr', { day: 'numeric', month: 'long', year: 'numeric' })} gününden beri, ${g.length} günde. Bugün ${yaz(A.sure(veri(0)))}.` : 'Süre, uygulamayı kullandıkça burada birikecek.'}</p>`; };
A.toplamKutu = () => `<div id="tp">${tp()}</div>`;
const ses = () => !A.au.paused || !!(window.speechSynthesis && speechSynthesis.speaking);
const adim = () => {
  const t = Date.now(), g = Math.min(t - once, ADIM * 2); once = t; if (document.hidden || g <= 0) return; if (ses()) son = t; if (t - son > BOSTA) return;
  const d = A.day(), a = A.tam(d); d['u:' + dev] = Math.round(((d['u:' + dev] || 0) + g / 1000) * 10) / 10;
  const b = A.tam(d); if (b && !a) { A.toast(`10 dakika tamam. Serin ${A.seri().n} gün.`); } if ((b && !a) || t - kayit > 60e3) { kayit = t; A.save(); }
  const k = A.$('#sr'); if (k) k.innerHTML = ic(); const q = A.$('#tp'); if (q) q.innerHTML = tp();
};
['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart', 'input'].forEach(e => addEventListener(e, () => { son = Date.now(); }, { passive: true, capture: true }));
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (once > kayit) { kayit = once; A.flush(); } } else { once = son = Date.now(); } });
setInterval(adim, ADIM);
})();
