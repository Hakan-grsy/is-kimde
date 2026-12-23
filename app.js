import { KONULAR, ILCELER } from './kurallar.js';
import { yonlendir, kurumBilgisi, eksikler, dilekce, hatirlatma, sureDurumu, gunFarki } from './motor.js';

const $ = (id) => document.getElementById(id);
/** Kullanıcı metni her zaman textContent ile yazılır; innerHTML kullanılmaz. */
const el = (ad, ozellik = {}, ...cocuk) => {
  const e = document.createElement(ad);
  for (const [k, v] of Object.entries(ozellik)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k in e ? (e[k] = v) : e.setAttribute(k, v);
  e.append(...cocuk.filter((c) => c != null));
  return e;
};
const bugun = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const ANAHTAR = 'is-kimde:v1';
const oku = () => { try { const v = JSON.parse(localStorage.getItem(ANAHTAR)); return Array.isArray(v) ? v : []; } catch { return []; } };
let kayitlar = oku();
const sakla = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayitlar)); return true; } catch { bildir('Tarayıcı kaydı kabul etmedi. Gizli sekmede olabilirsin.'); return false; } };

let zaman;
function bildir(yazi) { $('bildirim').textContent = yazi; $('bildirim').classList.add('ac'); clearTimeout(zaman); zaman = setTimeout(() => $('bildirim').classList.remove('ac'), 2800); }
async function kopyala(yazi) { try { await navigator.clipboard.writeText(yazi); bildir('Metin kopyalandı'); } catch { bildir('Kopyalanamadı. Metni seçip elle kopyala.'); } }

let secim = {}, karar = null, sonDilekce = null;
const konuAdi = (id) => KONULAR.find((k) => k.id === id).ad;

for (const i of ILCELER) $('ilce').append(el('option', { value: i, textContent: i }));
for (const o of ['Sokak lambası iki haftadır yanmıyor', 'Caddede büyük bir çukur var', 'Çöp konteyneri boşaltılmıyor'])
  $('ornekler').append(el('button', { type: 'button', textContent: o, onclick: () => { $('metin').value = o; secim = {}; ciz(); } }));

function secenekler(soru, liste) {
  return el('div', { className: 'soru' }, el('p', { textContent: soru }),
    el('div', { className: 'secenek' }, ...liste.map(([yazi, uygula]) => el('button', { type: 'button', textContent: yazi, onclick: () => { uygula(); ciz(); $('sonuc').querySelector('button')?.focus(); } }))));
}
const tumKonular = () => KONULAR.map((k) => [k.ad, () => { secim = { konu: k.id }; }]);

function ciz() {
  $('cikti').hidden = true; $('hatalar').replaceChildren();
  karar = yonlendir($('metin').value, secim);
  const s = $('sonuc'); s.replaceChildren();
  if (karar.acil) s.append(el('div', { className: 'acil' }, el('a', { href: `tel:${karar.acil.hat}`, textContent: `Önce ${karar.acil.hat}’yi ara` }), el('p', { textContent: karar.acil.not })));
  const ilce = $('ilce').value;
  if (karar.durum === 'belirsiz') s.append(secenekler('Hangisi daha yakın?', [...karar.adaylar.map((id) => [konuAdi(id), () => { secim = { konu: id }; }]), ['Hiçbiri', () => { secim = { hepsi: true }; }]]));
  if (karar.durum === 'bilinmiyor') s.append(secenekler('Konuyu çıkaramadım. Sen seç:', tumKonular()));
  if (karar.durum === 'soru') s.append(secenekler('Sorun nasıl bir yolda?', [['Cadde, bulvar, meydan ya da ana yol', () => { secim.yolTuru = 'ana'; }], ['Sokak ya da ara yol', () => { secim.yolTuru = 'sokak'; }]]));
  const tamam = karar.durum === 'tamam';
  if (tamam && !ilce) s.append(el('p', { className: 'aciklama', textContent: 'Sorumlu kurumu görmek için ilçeni seç.' }));
  if (tamam && ilce) {
    const k = kurumBilgisi(karar.kurum, ilce);
    s.append(el('div', { className: 'tabela' }, el('div', {}, el('strong', { textContent: k.ad }), el('span', { textContent: konuAdi(karar.konu) + (k.hat ? ` · Hızlı bildirim: ${k.hat}` : '') }))),
      el('p', { className: 'aciklama', textContent: karar.neden }),
      el('button', { type: 'button', className: 'degistir', textContent: 'Konu bu değil', onclick: () => { s.replaceChildren(secenekler('Doğru konuyu seç:', tumKonular())); $('bilgiler').hidden = true; } }));
  }
  $('bilgiler').hidden = !(tamam && ilce);
}

let bekle;
$('metin').addEventListener('input', () => { secim = {}; clearTimeout(bekle); bekle = setTimeout(ciz, 250); });
$('ilce').addEventListener('change', ciz);

$('form').addEventListener('submit', (e) => {
  e.preventDefault(); clearTimeout(bekle);
  if (karar?.durum !== 'tamam') return ciz();
  const f = Object.fromEntries(['metin', 'ilce', 'yer', 'ad', 'adres'].map((a) => [a, $(a).value.trim()]));
  const eksik = eksikler(f);
  for (const a of Object.keys(f)) $(a).setAttribute('aria-invalid', eksik.some(([x]) => x === a));
  $('hatalar').replaceChildren(...eksik.map(([, y]) => el('li', { textContent: y })));
  if (eksik.length) return $(eksik[0][0]).focus();
  sonDilekce = { ...f, konu: karar.konu, kurum: karar.kurum };
  $('kagit').textContent = dilekce(sonDilekce, bugun());
  $('takibeAl').disabled = false; $('takibeAl').textContent = 'Takibe al';
  $('cikti').hidden = false; $('cikti').scrollIntoView({ block: 'start' });
});
for (const a of ['yer', 'ad', 'adres']) $(a).addEventListener('input', () => { $('cikti').hidden = true; $(a).removeAttribute('aria-invalid'); });

$('yazdir').addEventListener('click', () => window.print());
$('kopyala').addEventListener('click', () => kopyala($('kagit').textContent));
$('takibeAl').addEventListener('click', () => {
  kayitlar.unshift({ ...sonDilekce, id: crypto.randomUUID(), durum: 'bekliyor', gonderim: '', no: '' });
  if (!sakla()) { kayitlar.shift(); return; }
  $('takibeAl').disabled = true; $('takibeAl').textContent = 'Takipte'; listele(); bildir('Takip listesine eklendi');
});

function listele() {
  const acik = kayitlar.filter((k) => k.durum !== 'cozuldu').length;
  $('sayac').hidden = !acik; $('sayac').textContent = acik;
  if (!kayitlar.length) {
    $('liste').replaceChildren(el('div', { className: 'bos' }, 'Takipte başvuru yok.', el('br'), el('button', { className: 'ana', type: 'button', textContent: 'Sorun bildir', onclick: () => sekme('bildir') })));
    return;
  }
  $('liste').replaceChildren(...kayitlar.map((k) => {
    const s = sureDurumu(k, bugun());
    const guncelle = (yeni) => { Object.assign(k, yeni); sakla(); listele(); };
    const tarih = el('input', { type: 'date', value: k.gonderim, max: bugun(), onchange: (e) => guncelle({ gonderim: e.target.value > bugun() ? bugun() : e.target.value }) });
    const no = el('input', { value: k.no, maxLength: 60, onchange: (e) => guncelle({ no: e.target.value.trim() }) });
    return el('article', { className: `kayit ${s.tur}` },
      el('h2', { textContent: `${konuAdi(k.konu)} · ${kurumBilgisi(k.kurum, k.ilce).ad}` }),
      el('p', { textContent: `${k.yer}, ${k.ilce}` }),
      el('p', { className: 'sure', textContent: s.yazi }),
      k.gonderim && k.durum !== 'cozuldu' ? el('progress', { max: 30, value: Math.min(30, Math.max(0, gunFarki(k.gonderim, bugun()))), 'aria-label': 'Geçen gün' }) : null,
      k.durum !== 'cozuldu' ? el('div', { className: 'alan' }, el('label', {}, 'Gönderdiğin tarih', tarih), el('label', {}, 'Başvuru no (varsa)', no)) : null,
      el('div', { className: 'dugmeler' },
        s.tur === 'gecti' ? el('button', { type: 'button', className: 'ana', textContent: 'Hatırlatma dilekçesini kopyala', onclick: () => kopyala(hatirlatma(k, bugun())) }) : null,
        el('button', { type: 'button', textContent: 'Dilekçeyi kopyala', onclick: () => kopyala(dilekce(k, k.gonderim || bugun())) }),
        el('button', { type: 'button', textContent: k.durum === 'cozuldu' ? 'Yeniden aç' : 'Çözüldü', onclick: () => guncelle({ durum: k.durum === 'cozuldu' ? 'bekliyor' : 'cozuldu' }) }),
        el('button', { type: 'button', textContent: 'Sil', onclick: (e) => { if (e.target.dataset.emin) { kayitlar = kayitlar.filter((x) => x !== k); sakla(); listele(); } else { e.target.dataset.emin = 1; e.target.textContent = 'Silmeyi onayla'; } } })));
  }));
}

function sekme(ad) {
  for (const b of document.querySelectorAll('[data-sekme]')) b.dataset.sekme === ad ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  $('sekme-bildir').hidden = ad !== 'bildir'; $('sekme-takip').hidden = ad !== 'takip';
  if (ad === 'takip') listele();
  scrollTo(0, 0);
}
for (const b of document.querySelectorAll('[data-sekme]')) b.addEventListener('click', () => sekme(b.dataset.sekme));
document.querySelector('.marka').addEventListener('click', (e) => { e.preventDefault(); sekme('bildir'); });
listele();
