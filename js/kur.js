/* Boşluk: telefona kurma ve internetsiz kullanım. claude.ai üzerinde ve bu bilgisayardaki sürümde (localhost) çalışmaz. */
(function () {
'use strict';
const { $, esc, LV, V } = A; const SES = 'bosluk-ses';
A.kur = !A.cloud && 'serviceWorker' in navigator && 'caches' in window && /^http/.test(location.protocol) && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
if (!A.kur) return;
let sor = null, hazir = false, suren = '', dur = false;
const acik = A.kurulu = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const yenile = () => { if (location.hash === '#/kur') V.kur(); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); sor = e; yenile(); });
addEventListener('appinstalled', () => { sor = null; A.toast('Boşluk kuruldu.'); yenile(); });
navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { hazir = true; yenile(); }, () => { });
const mb = n => Math.max(1, Math.round(n / 1e6)) + ' MB', tam = p => new URL(p, document.baseURI).href;
const grup = () => LV.map(l => { const f = [...new Set(A.texts.filter(t => t.lv === l && t.au).map(t => t.au))].filter(p => D.ses[p]); return [l, f]; }).filter(g => g[1].length);
const var_ = async () => new Set((await (await caches.open(SES)).keys()).map(r => r.url));
const top_ = f => f.reduce((s, p) => s + D.ses[p], 0);
async function indir(l) {
  suren = l; dur = false; const c = await caches.open(SES), v = await var_(), f = grup().find(g => g[0] === l)[1].filter(p => !v.has(tam(p))); let i = 0, hata = '';
  try { navigator.storage && navigator.storage.persist && await navigator.storage.persist(); } catch (e) { }
  yenile();
  for (const p of f) { if (dur) break; try { const r = await fetch(p, { cache: 'no-store' }); if (!r.ok) throw 0; if (!await c.match(tam(p))) await c.put(tam(p), r); } catch (e) { hata = e && e.name === 'QuotaExceededError' ? 'Telefonda yer kalmadı.' : 'İndirme durdu. İnternetini kontrol edip yeniden bas; kaldığı yerden sürer.'; break; } i++; const b = $('#ses-' + l); if (b) b.textContent = `İniyor: ${i} / ${f.length}`; }
  suren = ''; yenile(); A.toast(hata || (dur ? 'İndirme durduruldu.' : `${l} sesleri bu cihazda.`));
}
V.kur = async () => {
  const v = await var_().catch(() => new Set()); if (location.hash !== '#/kur') return; const ios = /iPhone|iPad/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); let sure = '';
  A.show(`<h1>Telefon ve internetsiz kullanım</h1>
  <h2>Ana ekrana ekle</h2>${acik() ? '<p>Uygulama kurulu ve kendi penceresinde açık.</p>' : sor ? '<p>Boşluk kendi simgesiyle, tarayıcı çubuğu olmadan açılır.</p><div class="next"><button class="btn" data-a="kur">Telefona kur</button></div>' : ios ? '<ol><li>Safari’de <strong>Paylaş</strong> düğmesine dokun.</li><li><strong>Ana Ekrana Ekle</strong>’yi seç.</li><li><strong>Ekle</strong>’ye dokun, sonra uygulamayı simgesinden aç.</li></ol><p class="soft">Sesleri indirmeden önce ekle: iPhone, simgeden açılan uygulamanın verisini Safari’dekinden ayrı tutar.</p>' : '<ol><li>Chrome’da üç noktaya dokun.</li><li><strong>Yükle</strong> ya da <strong>Ana ekrana ekle</strong> seçeneğine dokun.</li><li>Onayla. Zaten kuruluysa bu seçenek çıkmaz.</li></ol>'}
  <h2>İnternetsiz</h2><p>${hazir ? 'Kelimeler, kurallar, metinler ve ödevler bu cihazda. İnternet olmadan da açılır.' : 'Uygulama bu cihaza kaydediliyor. İlk seferde sayfayı kapatma.'} Dinlediğin kayıt kendiliğinden saklanır; yola çıkmadan önce bir seviyenin bütün seslerini indirebilirsin.</p>
  <div class="krs">${grup().map(([l, f]) => { const y = f.filter(p => !v.has(tam(p))); return `<div class="kr"><strong>${l}</strong><span class="soft" id="ses-${l}">${suren === l ? 'İniyor…' : y.length ? `${f.length - y.length} / ${f.length} kayıt burada, kalan ${mb(top_(y))}` : `${f.length} kaydın hepsi burada`}</span>${suren === l ? '<button class="btn2" data-a="dur">Durdur</button>' : y.length ? `<button class="btn2" data-a="in" data-v="${l}" ${suren ? 'disabled' : ''}>İndir</button>` : ''}</div>`; }).join('')}</div>
  ${v.size && !suren ? '<p><button class="lnk" data-a="sil">İndirilen sesleri sil</button></p>' : ''}
  <p class="soft">Konuşma tanıma çoğu telefonda internet ister. ${A.esit && A.esit.bagli() ? 'İnternetsiz çalıştıkların bağlantı gelince eşitlenir.' : 'İlerlemen yalnız bu cihazda durur.'}</p><p class="soft links">${A.esit ? '<a href="#/esit">Cihazlar arası eşitleme</a>' : ''}<a href="#/ayar">Ayarlar ve yedek</a></p>`, {
    kur: async () => { const s = sor; if (!s) return; sor = null; s.prompt(); await s.userChoice; yenile(); }, in: l => { if (!suren) indir(l); }, dur: () => { dur = true; },
    sil: async (x, b) => { if (!sure) { sure = 1; b.textContent = 'Emin misin? Sesler yalnız bu cihazdan silinir'; return; } await caches.delete(SES); yenile(); }
  }, 'narrow');
};
})();
