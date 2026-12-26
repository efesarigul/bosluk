/* Boşluk: cihazlar arası eşitleme. İki yol var:
   kod: hesap istemez; ilerleme kodla bu cihazda şifrelenir, sunucuya yalnız şifreli hâli gider (sunucu adresi SUNUCU).
   GitHub: ilerleme, kişinin kendi hesabındaki gizli "bosluk-ilerleme" deposunda durur; anahtar yalnız api.github.com adresine gider. claude.ai üzerinde çalışmaz; orada kendi eşitlemesi var. */
(function () {
'use strict';
if (A.cloud || !window.CompressionStream) return;
const SUNUCU = 'https://bosluk-esit.kap-aktarici.workers.dev';
const { $, esc, V } = A, API = 'https://api.github.com', DEPO = 'bosluk-ilerleme', DOSYA = 'ilerleme.json.gz', KEY = 'bosluk.esit';
const local = A.store; let m = null, isle = null, tekrar = false, tm = 0, no = 0, durum = '';
try { m = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { }
const yaz = () => { try { m ? localStorage.setItem(KEY, JSON.stringify(m)) : localStorage.removeItem(KEY); } catch (e) { } };
const goster = () => { const x = $('#esd'); if (x) x.textContent = metin(); };
const metin = () => durum || (isle ? 'Eşitleniyor…' : m && m.son ? `Son eşitleme: ${new Date(m.son).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}${m.kirli ? '. Gönderilecek yeni çalışma var.' : ''}` : '');
A.store = { load: () => local.load(), async save(s) { s.ts = Date.now(); no++; if (m && !m.kirli) { m.kirli = 1; yaz(); } await local.save(s); if (m) { clearTimeout(tm); tm = setTimeout(esitle, 8000); } } };

class Hata extends Error { constructor(k) { super(k); this.k = k; } }
const SOZ = { 401: 'Anahtar geçersiz ya da süresi dolmuş. Yeni bir anahtar oluşturup buraya yapıştır.', 403: 'GitHub isteği geri çevirdi. Anahtarın Contents izni “Read and write” olmalı.', yok: `Anahtar “${DEPO}” deposunu görmüyor. Oluştururken bu depoyu seçtiğinden emin ol.`, acik: `“${DEPO}” deposu herkese açık. İlerlemen görünmesin diye bağlanmadım; depoyu gizli yap.`, kodyok: 'Bu kodla bir kayıt bulunamadı. Kodu öbür cihazdaki gibi yazdığına bak.', kodbozuk: 'Kod 20 harf ve rakamdan oluşur. Eksik ya da fazla yazılmış.', 507: 'Sunucuda yer kalmadı. İlerlemen bu cihazda duruyor.', 413: 'Kayıt sunucu için fazla büyük. İlerlemen bu cihazda duruyor.', bozuk: 'Ortak kayıt okunamadı. Üzerine yazmadım; ilerlemen bu cihazda duruyor.', ag: 'İnternet yok ya da sunucuya ulaşılamadı. İlerlemen bu cihazda; bağlantı gelince eşitlenir.' };
const soz = e => SOZ[e && e.k] || 'Eşitleme yapılamadı. İlerlemen bu cihazda; birazdan yeniden denenir.';
const cagir = async (yol, o, k) => { let r; try { r = await fetch(API + yol, Object.assign({ cache: 'no-store' }, o, { headers: Object.assign({ Authorization: 'Bearer ' + (k || m.k), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, o && o.headers) })); } catch (e) { throw new Hata('ag'); } if (r.status === 401) throw new Hata(401); if (r.status === 403 || r.status === 429) throw new Hata(403); return r; };
const akis = async (b, s) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
const b64 = u => { let x = ''; for (let i = 0; i < u.length; i += 8192) x += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(x); };
const paket = async s => { const u = await akis(JSON.stringify(s), new CompressionStream('gzip')); return b64(m.t === 'kod' ? await kilitle(u) : u); };
const ac = async t => { try { let u = Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)); if (m.t === 'kod') u = await coz(u); const s = JSON.parse(new TextDecoder().decode(await akis(u, new DecompressionStream('gzip')))); if (!A.valid(s)) throw 0; return s; } catch (e) { throw new Hata('bozuk'); } };
/* kod: 20 karakter (100 bit). Kayıt numarası ve şifre anahtarı koddan ayrı ayrı türetilir; numaradan koda dönülemez. */
const HARF = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', ozet = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const yeniKod = () => [...crypto.getRandomValues(new Uint8Array(20))].map(b => HARF[b & 31]).join(''), kodYaz = k => k.match(/.{4}/g).join(' ');
const kodOku = s => s.toLocaleUpperCase('en').replace(/[İı]/g, '1').replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
const sifre = async () => crypto.subtle.importKey('raw', await ozet('bosluk/sifre/' + m.k), 'AES-GCM', false, ['encrypt', 'decrypt']);
const kilitle = async u => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await sifre(), u)), r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return r; };
const coz = async u => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, await sifre(), u.subarray(12)));
const sor = async (o, ek) => { let r; try { r = await fetch(SUNUCU + '/k/' + m.d + (ek || ''), Object.assign({ cache: 'no-store' }, o)); } catch (e) { throw new Hata('ag'); } return r; };
/* iki yolun ortak kapısı. cek: null değişmemiş, {yok}, ya da {veri, sha, etag}. koy: false çakışma, ya da yeni sha */
const cek = async () => {
  if (m.t === 'kod') { const r = await sor({}, m.etag ? '?v=' + m.sha : ''); if (r.status === 404) return { yok: 1 }; if (!r.ok) throw new Hata(r.status); const j = await r.json(); return j.veri === undefined ? null : { veri: j.veri, sha: j.v, etag: 'v' }; }
  const r = await cagir(yolu(), m.etag ? { headers: { 'If-None-Match': m.etag } } : {}); if (r.status === 304) return null; if (r.status === 404) return { yok: 1 }; if (!r.ok) throw new Hata(r.status); const j = await r.json(); return { veri: j.content || '', sha: j.sha, etag: r.headers.get('etag') || '' };
};
const koy = async veri => {
  if (m.t === 'kod') { const body = JSON.stringify({ v: m.sha || 0, veri }), r = await sor({ method: 'PUT', headers: { 'Content-Type': 'application/json' }, body, keepalive: body.length < 6e4 }); if (r.status === 409) return false; if (!r.ok) throw new Hata(r.status); return (await r.json()).v; }
  const body = JSON.stringify(Object.assign({ message: 'İlerleme', content: veri }, m.sha ? { sha: m.sha } : {})), r = await cagir(yolu(), { method: 'PUT', body, keepalive: body.length < 6e4 }); if (r.status === 409 || r.status === 422) return false; if (r.status === 404) throw new Hata('yok'); if (!r.ok) throw new Hata(r.status); return (await r.json()).content.sha;
};
const yolu = () => `/repos/${m.d}/contents/${DOSYA}`;
const bos = s => !s.placed && !Object.keys(s.c).length && !Object.keys(s.t).length && !Object.keys(s.d).some(k => Object.entries(s.d[k]).some(([a, b]) => b && !a.startsWith('u:')));

async function al() { /* ortak kaydı getirip buradakiyle birleştir */
  const j = await cek(); if (!j) return; if (j.yok) { if (m.katil) throw new Hata('kodyok'); m.sha = ''; m.etag = ''; m.kirli = 1; return; }
  const u = await ac(j.veri); delete m.katil; const s = A.S, ilk = !m.son;
  if (ilk) { if (bos(s)) { s.ts = 0; s.rz = u.rz; } else { s.rz = u.rz = Math.max(s.rz || 0, u.rz || 0); if (!s.placed && u.placed) s.ts = 0; } } /* ilk bağlantıda iki tarafın çalışması da kalır */
  const once = JSON.stringify([s.c, s.d, s.lv, s.placed, s.t, s.g]); const y = A.merge(s, u); y.ts = Math.max(s.ts || 0, u.ts || 0); A.S = y; if (ilk) m.kirli = 1;
  await local.save(y); m.sha = j.sha; m.etag = j.etag; yaz(); A.theme(); if (once !== JSON.stringify([y.c, y.d, y.lv, y.placed, y.t, y.g]) && !location.hash.slice(2)) V['']();
}
async function gonder() {
  const n = no, s = await koy(await paket(A.S)); if (s === false) return false; m.sha = s; m.etag = m.t === 'kod' ? 'v' : ''; if (n === no) m.kirli = 0; return true;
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

async function bagKod(k, katil) {
  const eski = m; if (isle) await isle.catch(() => { }); m = { t: 'kod', k, d: [...await ozet('bosluk/kayit/' + k)].map(b => b.toString(16).padStart(2, '0')).join(''), sha: 0, etag: '', son: 0, kirli: 0 }; if (katil) m.katil = 1; try { await esitle(); } catch (e) { m = eski; yaz(); throw e; }
}
async function bagla(k) {
  const eski = m; const u = await cagir('/user', {}, k); if (!u.ok) throw new Hata(u.status); const d = (await u.json()).login + '/' + DEPO; const r = await cagir('/repos/' + d, {}, k); if (r.status === 404) throw new Hata('yok'); if (!r.ok) throw new Hata(r.status); if (!(await r.json()).private) throw new Hata('acik');
  if (isle) await isle.catch(() => { }); m = { k, d, sha: '', etag: '', son: eski && eski.d === d ? eski.son : 0, kirli: eski && eski.d === d ? eski.kirli : 0 }; try { await esitle(); } catch (e) { m = eski; yaz(); throw e; }
}
const YENI = `https://github.com/settings/personal-access-tokens/new?name=Bosluk&description=${encodeURIComponent('Boşluk ilerlemesi')}&expires_in=366&contents=write`;
const ayir = () => { let sure = 0; return async (v, b) => { if (!sure++) { b.textContent = 'Emin misin? İlerlemen bu cihazda kalır, ama artık eşitlenmez'; return; } if (isle) await isle.catch(() => { }); clearTimeout(tm); m = null; durum = ''; yaz(); V.esit(); }; };
const gitSayfa = () => {
  const form = `<form id="ef" class="narrow"><input type="text" name="username" autocomplete="username" value="bosluk" hidden><label for="ek"><strong>Anahtar</strong></label><input id="ek" class="ekin" type="password" name="password" autocomplete="current-password" placeholder="github_pat_…" autocapitalize="off" spellcheck="false" required><div class="next"><button class="btn">Bağla</button></div><p id="esh" role="status"></p></form>`;
  A.show(m ? `<h1>Cihazlar arası eşitleme</h1><p>Bu cihaz bağlı. Çalıştıkça ilerlemen gönderilir; uygulamayı açtığında öbür cihazlardaki çalışman gelir.</p><p class="soft" id="esd" role="status">${esc(metin())}</p><div class="next"><button class="btn" data-a="es">Şimdi eşitle</button></div>
  ${m.hata === 401 || m.hata === 403 || m.hata === 'yok' ? '<h2>Yeni anahtar</h2><p><a href="' + YENI + '" target="_blank" rel="noopener">GitHub’da yeni anahtar oluştur</a>, sonra buraya yapıştır.</p>' + form : ''}
  <h2>Başka cihaz ekle</h2><p>Öbür cihazda bu sayfayı aç ve aynı anahtarı yapıştır.</p><p class="links"><button class="btn2" data-a="cp">Anahtarı kopyala</button></p><p class="soft">Anahtar parola gibidir: parola yöneticinde sakla, kimseye gönderme. Yalnız gizli “${DEPO}” deposuna erişir.</p>
  <p class="links"><button class="lnk" data-a="ay">Bu cihazı ayır</button></p>`
  : `<h1>Cihazlar arası eşitleme</h1><p>Telefon, tablet ve bilgisayarda aynı yerden devam etmek için her cihazı bir kez bağla.</p><p>İlk cihazda bir anahtar oluşturursun; öbürlerinde yalnız aynı anahtarı yapıştırırsın.</p>
  <h2>1. Anahtarı oluştur</h2><ol><li><a href="${YENI}" target="_blank" rel="noopener">GitHub’da anahtar sayfasını aç</a>.</li><li><strong>Repository access</strong> bölümünde <strong>Only select repositories</strong>’i seç, listeden <strong>${DEPO}</strong>’yi işaretle.</li><li><strong>Permissions</strong> bölümünde <strong>Contents</strong> izninin <strong>Read and write</strong> olduğuna bak.</li><li><strong>Generate token</strong>’a bas, çıkan anahtarı kopyala.</li></ol>
  <h2>2. Buraya yapıştır</h2>${form}<p class="soft">Bu cihazda çalıştıysan o da korunur, öbür cihazdakiyle birleşir. Anahtar bu cihazda saklanır ve yalnız GitHub’a gönderilir.</p>`, {
    es: () => sessiz(), cp: async () => { try { await navigator.clipboard.writeText(m.k); A.toast('Anahtar kopyalandı.'); } catch (e) { A.toast('Kopyalanamadı.'); } },
    ay: ayir()
  }, 'narrow');
  const f = $('#ef'); if (f) f.addEventListener('submit', async e => { e.preventDefault(); const k = $('#ek').value.trim(), b = $('button', f); if (!k) return; b.disabled = true; $('#esh').textContent = 'Bağlanıyor…'; try { await bagla(k); A.toast('Bağlandı. İlerlemen eşitlendi.'); if (location.hash === '#/esit') V.esit(); } catch (x) { durum = ''; b.disabled = false; if ($('#esh')) $('#esh').textContent = soz(x); } });
};
const kodSayfa = () => {
  const bagli = m && m.t === 'kod';
  A.show(bagli ? `<h1>Cihazlar arası eşitleme</h1><p>Bu cihaz bağlı. Çalıştıkça ilerlemen gönderilir; uygulamayı açtığında öbür cihazdaki çalışman gelir.</p><p class="soft" id="esd" role="status">${esc(metin())}</p>
  <h2>Öbür cihazı bağla</h2><ol><li>Tablette ya da telefonda Boşluk’u simgesinden aç.</li><li><strong>Öbür cihazlarla eşitle</strong>’ye dokun.</li><li>Bu kodu yaz:</li></ol><p class="kod">${kodYaz(m.k)}</p><p class="links"><button class="btn2" data-a="cp">Kodu kopyala</button><button class="btn2" data-a="es">Şimdi eşitle</button></p>
  <p class="soft">Kodu bir yere not et. Uygulama iki cihazdan da silinirse ilerlemeni yalnız bu kodla geri alabilirsin. Kodu bilen ilerlemeni görebilir ve değiştirebilir.</p><p class="links"><button class="lnk" data-a="ay">Bu cihazı ayır</button></p>`
  : `<h1>Cihazlar arası eşitleme</h1><p>Telefonda ve tablette aynı yerden devam et. Hesap açman gerekmez.</p>
  <h2>İlk cihazın mı?</h2><div class="next"><button class="btn" data-a="yeni">Kod oluştur</button></div>
  <h2>Kodun var mı?</h2><form id="kf"><label for="ki"><strong>Öbür cihazdaki kod</strong></label><input id="ki" class="ekin" name="kod" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD 1234 EFGH 5678 JKMN" required><div class="next"><button class="btn">Bağla</button></div></form><p id="kh" role="status"></p>
  <p class="soft">Bu cihazda çalıştıysan o da korunur, öbür cihazdakiyle birleşir. İlerlemen gönderilmeden önce kodunla şifrelenir.</p><p class="links"><button class="lnk" data-a="git">Bunun yerine GitHub ile bağla</button></p>`, {
    es: () => sessiz(), cp: async () => { try { await navigator.clipboard.writeText(kodYaz(m.k)); A.toast('Kod kopyalandı.'); } catch (e) { A.toast('Kopyalanamadı.'); } }, ay: ayir(), git: gitSayfa, yeni: (v, b) => dene(b, () => bagKod(yeniKod()))
  }, 'narrow');
  const dene = async (b, f) => { b.disabled = true; $('#kh').textContent = 'Bağlanıyor…'; try { await f(); A.toast('Bağlandı. İlerlemen eşitlendi.'); if (location.hash === '#/esit') V.esit(); } catch (x) { durum = ''; b.disabled = false; if ($('#kh')) $('#kh').textContent = soz(x); } };
  const f = $('#kf'); if (f) f.addEventListener('submit', e => { e.preventDefault(); const k = kodOku($('#ki').value); dene($('button', f), async () => { if (k.length !== 20) throw new Hata('kodbozuk'); await bagKod(k, true); }); });
};
V.esit = () => SUNUCU && !(m && m.t !== 'kod') ? kodSayfa() : gitSayfa();
})();
