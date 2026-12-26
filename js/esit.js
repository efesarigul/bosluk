/* Boşluk: cihazlar arası eşitleme. İlerleme, kişinin kendi GitHub hesabındaki gizli "bosluk-ilerleme" deposunda durur.
   Anahtar yalnız bu cihazda saklanır ve yalnız api.github.com adresine gider. claude.ai üzerinde çalışmaz; orada kendi eşitlemesi var. */
(function () {
'use strict';
if (A.cloud || !window.CompressionStream) return;
const { $, esc, V } = A, API = 'https://api.github.com', DEPO = 'bosluk-ilerleme', DOSYA = 'ilerleme.json.gz', KEY = 'bosluk.esit';
const local = A.store; let m = null, isle = null, tekrar = false, tm = 0, no = 0, durum = '';
try { m = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { }
const yaz = () => { try { m ? localStorage.setItem(KEY, JSON.stringify(m)) : localStorage.removeItem(KEY); } catch (e) { } };
const goster = () => { const x = $('#esd'); if (x) x.textContent = metin(); };
const metin = () => durum || (isle ? 'Eşitleniyor…' : m && m.son ? `Son eşitleme: ${new Date(m.son).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}${m.kirli ? '. Gönderilecek yeni çalışma var.' : ''}` : '');
A.store = { load: () => local.load(), async save(s) { s.ts = Date.now(); no++; if (m && !m.kirli) { m.kirli = 1; yaz(); } await local.save(s); if (m) { clearTimeout(tm); tm = setTimeout(esitle, 8000); } } };

class Hata extends Error { constructor(k) { super(k); this.k = k; } }
const SOZ = { 401: 'Anahtar geçersiz ya da süresi dolmuş. Yeni bir anahtar oluşturup buraya yapıştır.', 403: 'GitHub isteği geri çevirdi. Anahtarın Contents izni “Read and write” olmalı.', yok: `Anahtar “${DEPO}” deposunu görmüyor. Oluştururken bu depoyu seçtiğinden emin ol.`, acik: `“${DEPO}” deposu herkese açık. İlerlemen görünmesin diye bağlanmadım; depoyu gizli yap.`, bozuk: 'Ortak kayıt okunamadı. Üzerine yazmadım; ilerlemen bu cihazda duruyor.', ag: 'İnternet yok ya da GitHub’a ulaşılamadı. İlerlemen bu cihazda; bağlantı gelince eşitlenir.' };
const soz = e => SOZ[e && e.k] || 'Eşitleme yapılamadı. İlerlemen bu cihazda; birazdan yeniden denenir.';
const cagir = async (yol, o, k) => { let r; try { r = await fetch(API + yol, Object.assign({ cache: 'no-store' }, o, { headers: Object.assign({ Authorization: 'Bearer ' + (k || m.k), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, o && o.headers) })); } catch (e) { throw new Hata('ag'); } if (r.status === 401) throw new Hata(401); if (r.status === 403 || r.status === 429) throw new Hata(403); return r; };
const akis = async (b, s) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
const paket = async s => { const u = await akis(JSON.stringify(s), new CompressionStream('gzip')); let x = ''; for (let i = 0; i < u.length; i += 8192) x += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(x); };
const ac = async t => { try { const s = JSON.parse(new TextDecoder().decode(await akis(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)), new DecompressionStream('gzip')))); if (!A.valid(s)) throw 0; return s; } catch (e) { throw new Hata('bozuk'); } };
const yolu = () => `/repos/${m.d}/contents/${DOSYA}`;
const bos = s => !s.placed && !Object.keys(s.c).length && !Object.keys(s.t).length && !Object.keys(s.d).some(k => Object.values(s.d[k]).some(Boolean));

async function al() { /* ortak kaydı getirip buradakiyle birleştir */
  const r = await cagir(yolu(), m.etag ? { headers: { 'If-None-Match': m.etag } } : {}); if (r.status === 304) return; if (r.status === 404) { m.sha = ''; m.etag = ''; m.kirli = 1; return; } if (!r.ok) throw new Hata(r.status);
  const j = await r.json(), u = await ac(j.content || ''); const s = A.S, ilk = !m.son;
  if (ilk) { if (bos(s)) { s.ts = 0; s.rz = u.rz; } else s.rz = u.rz = Math.max(s.rz || 0, u.rz || 0); } /* ilk bağlantıda iki tarafın çalışması da kalır */
  const once = JSON.stringify([s.c, s.d, s.lv, s.placed, s.t, s.g]); const y = A.merge(s, u); y.ts = Math.max(s.ts || 0, u.ts || 0); A.S = y; if (ilk && !bos(s)) m.kirli = 1;
  await local.save(y); m.sha = j.sha; m.etag = r.headers.get('etag') || ''; yaz(); A.theme(); if (once !== JSON.stringify([y.c, y.d, y.lv, y.placed, y.t, y.g]) && !location.hash.slice(2)) V['']();
}
async function gonder() {
  const n = no, body = JSON.stringify(Object.assign({ message: 'İlerleme', content: await paket(A.S) }, m.sha ? { sha: m.sha } : {})); const r = await cagir(yolu(), { method: 'PUT', body, keepalive: body.length < 6e4 });
  if (r.status === 409 || r.status === 422) return false; if (r.status === 404) throw new Hata('yok'); if (!r.ok) throw new Hata(r.status);
  m.sha = (await r.json()).content.sha; m.etag = ''; if (n === no) m.kirli = 0; return true;
}
function esitle() { /* aynı anda bir tek eşitleme çalışır */
  clearTimeout(tm); if (!m) return Promise.resolve(); if (isle) { tekrar = true; return isle; }
  isle = (async () => { durum = ''; goster(); try { for (let i = 0; ; i++) { await al(); if (!m.kirli || await gonder()) break; if (i > 4) throw new Hata('cakisma'); m.etag = ''; await A.wait(300 + Math.random() * 700); } m.son = Date.now(); } catch (e) { durum = soz(e); if (m) m.hata = e.k; if (e && e.k === undefined) console.error(e); isle = null; yaz(); goster(); throw e; } isle = null; if (m) delete m.hata; yaz(); goster(); if (tekrar) { tekrar = false; if (m.kirli) tm = setTimeout(sessiz, 3000); } })();
  return isle;
}
const sessiz = () => esitle().catch(() => { });
A.esit = { bagli: () => !!m, simdi: esitle };
document.addEventListener('visibilitychange', () => { if (!m) return; if (document.hidden) { if (m.kirli) A.flush().then(sessiz); } else sessiz(); });
addEventListener('online', sessiz); setInterval(() => { if (m && !document.hidden && navigator.onLine) sessiz(); }, 60000);
const basla = A.start; A.start = async () => { await basla(); sessiz(); };

async function bagla(k) {
  const eski = m; const u = await cagir('/user', {}, k); if (!u.ok) throw new Hata(u.status); const d = (await u.json()).login + '/' + DEPO; const r = await cagir('/repos/' + d, {}, k); if (r.status === 404) throw new Hata('yok'); if (!r.ok) throw new Hata(r.status); if (!(await r.json()).private) throw new Hata('acik');
  if (isle) await isle.catch(() => { }); m = { k, d, sha: '', etag: '', son: eski && eski.d === d ? eski.son : 0, kirli: eski && eski.d === d ? eski.kirli : 0 }; try { await esitle(); } catch (e) { m = eski; yaz(); throw e; }
}
const YENI = `https://github.com/settings/personal-access-tokens/new?name=Bosluk&description=${encodeURIComponent('Boşluk ilerlemesi')}&expires_in=366&contents=write`;
V.esit = () => {
  let sure = 0; const form = `<form id="ef" class="narrow"><input type="text" name="username" autocomplete="username" value="bosluk" hidden><label for="ek"><strong>Anahtar</strong></label><input id="ek" class="ekin" type="password" name="password" autocomplete="current-password" placeholder="github_pat_…" autocapitalize="off" spellcheck="false" required><div class="next"><button class="btn">Bağla</button></div><p id="esh" role="status"></p></form>`;
  A.show(m ? `<h1>Cihazlar arası eşitleme</h1><p>Bu cihaz bağlı. Çalıştıkça ilerlemen gönderilir; uygulamayı açtığında öbür cihazlardaki çalışman gelir.</p><p class="soft" id="esd" role="status">${esc(metin())}</p><div class="next"><button class="btn" data-a="es">Şimdi eşitle</button></div>
  ${m.hata === 401 || m.hata === 403 || m.hata === 'yok' ? '<h2>Yeni anahtar</h2><p><a href="' + YENI + '" target="_blank" rel="noopener">GitHub’da yeni anahtar oluştur</a>, sonra buraya yapıştır.</p>' + form : ''}
  <h2>Başka cihaz ekle</h2><p>Öbür cihazda bu sayfayı aç ve aynı anahtarı yapıştır.</p><p class="links"><button class="btn2" data-a="cp">Anahtarı kopyala</button></p><p class="soft">Anahtar parola gibidir: parola yöneticinde sakla, kimseye gönderme. Yalnız gizli “${DEPO}” deposuna erişir.</p>
  <p class="links"><button class="lnk" data-a="ay">Bu cihazı ayır</button></p>`
  : `<h1>Cihazlar arası eşitleme</h1><p>Telefon, tablet ve bilgisayarda aynı yerden devam etmek için her cihazı bir kez bağla.</p><p>İlk cihazda bir anahtar oluşturursun; öbürlerinde yalnız aynı anahtarı yapıştırırsın.</p>
  <h2>1. Anahtarı oluştur</h2><ol><li><a href="${YENI}" target="_blank" rel="noopener">GitHub’da anahtar sayfasını aç</a>.</li><li><strong>Repository access</strong> bölümünde <strong>Only select repositories</strong>’i seç, listeden <strong>${DEPO}</strong>’yi işaretle.</li><li><strong>Permissions</strong> bölümünde <strong>Contents</strong> izninin <strong>Read and write</strong> olduğuna bak.</li><li><strong>Generate token</strong>’a bas, çıkan anahtarı kopyala.</li></ol>
  <h2>2. Buraya yapıştır</h2>${form}<p class="soft">Bu cihazda çalıştıysan o da korunur, öbür cihazdakiyle birleşir. Anahtar bu cihazda saklanır ve yalnız GitHub’a gönderilir.</p>`, {
    es: () => sessiz(), cp: async () => { try { await navigator.clipboard.writeText(m.k); A.toast('Anahtar kopyalandı.'); } catch (e) { A.toast('Kopyalanamadı.'); } },
    ay: async (v, b) => { if (!sure++) { b.textContent = 'Emin misin? İlerlemen bu cihazda kalır, ama artık eşitlenmez'; return; } if (isle) await isle.catch(() => { }); clearTimeout(tm); m = null; durum = ''; yaz(); V.esit(); }
  }, 'narrow');
  const f = $('#ef'); if (f) f.addEventListener('submit', async e => { e.preventDefault(); const k = $('#ek').value.trim(), b = $('button', f); if (!k) return; b.disabled = true; $('#esh').textContent = 'Bağlanıyor…'; try { await bagla(k); A.toast('Bağlandı. İlerlemen eşitlendi.'); if (location.hash === '#/esit') V.esit(); } catch (x) { durum = ''; b.disabled = false; if ($('#esh')) $('#esh').textContent = soz(x); } });
};
})();
