// Saf mantık: DOM, ağ ve saat yok. Aynı girdi her zaman aynı sonucu verir.
import { KONULAR, KURUMLAR, ACIL } from './kurallar.js';

const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export const sadelestir = (s) => String(s ?? '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (h) => HARF[h]).replace(/[^a-z0-9]+/g, ' ').trim();

const eslesir = (metin, kok) => (kok[0] === '=' ? new RegExp(`\\b${kok.slice(1)}\\b`) : new RegExp(`\\b${kok}`)).test(metin);

export function yolTuruBul(metin) {
  const m = sadelestir(metin);
  if (/\b(cadde|bulvar|meydan|ana yol|anayol)/.test(m)) return 'ana';
  if (/\b(sokak|sokag|ara yol)/.test(m)) return 'sokak';
  return null;
}

/** Metni konulara göre puanlar. Fark azsa karar vermez, adayları kullanıcıya sorar. */
export function yonlendir(metin, { konu: secilen, yolTuru } = {}) {
  const m = sadelestir(metin);
  const acil = ACIL.find(([r]) => r.test(m));
  const temel = { acil: acil ? { hat: acil[1], not: acil[2] } : null };
  if (!secilen && m.length < 5) return { ...temel, durum: 'kisa', adaylar: [] };

  const puanlar = KONULAR.map((k) => {
    const bulunan = k.kelime.filter(([kok]) => eslesir(m, kok));
    return { id: k.id, puan: bulunan.reduce((t, [, p]) => t + p, 0), bulunan: bulunan.map(([kok]) => kok.replace('=', '')) };
  }).filter((p) => p.puan > 0).sort((a, b) => b.puan - a.puan);

  let id = secilen;
  if (!id) {
    const [bir, iki] = puanlar;
    if (!bir || bir.puan < 2) return { ...temel, durum: 'bilinmiyor', adaylar: puanlar.map((p) => p.id) };
    if (iki && bir.puan - iki.puan < 1) return { ...temel, durum: 'belirsiz', adaylar: puanlar.slice(0, 3).map((p) => p.id) };
    id = bir.id;
  }
  const konu = KONULAR.find((k) => k.id === id);
  if (!konu) return { ...temel, durum: 'bilinmiyor', adaylar: [] };
  let kurum = konu.kurum;
  if (konu.soru === 'yolTuru') {
    const t = yolTuru || yolTuruBul(metin);
    if (!t) return { ...temel, durum: 'soru', soru: 'yolTuru', konu: id, adaylar: [id] };
    kurum = t === 'ana' ? 'buyuksehir' : 'ilce';
  }
  return { ...temel, durum: 'tamam', konu: id, kurum, neden: konu.neden, kelimeler: puanlar.find((p) => p.id === id)?.bulunan ?? [] };
}

export function kurumBilgisi(kurum, ilce) {
  const k = KURUMLAR[kurum];
  return { ...k, ad: k.ad.replace('{ilce}', ilce), makam: k.makam.replace('{ILCE}', ilce.toLocaleUpperCase('tr')) };
}

/** 3071 s. Kanun m.4: ad soyad, imza ve adres yoksa dilekçe incelenmez (m.6). */
export function eksikler(f) {
  const e = [];
  if (sadelestir(f.metin).length < 15) e.push(['metin', 'Sorunu bir iki cümleyle anlat']);
  if (!f.ilce) e.push(['ilce', 'İlçe seç']);
  if (sadelestir(f.yer).length < 5) e.push(['yer', 'Sorunun yerini yaz (mahalle, sokak, bina no)']);
  if (sadelestir(f.ad).split(' ').filter(Boolean).length < 2) e.push(['ad', 'Ad ve soyadını yaz']);
  if (sadelestir(f.adres).length < 10) e.push(['adres', 'İkamet ya da iş adresini yaz']);
  return e;
}

export const gunEkle = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const gunFarki = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
export const trTarih = (iso) => iso.split('-').reverse().join('.');

export function sureDurumu(kayit, bugun) {
  if (kayit.durum === 'cozuldu') return { tur: 'bitti', yazi: 'Çözüldü' };
  if (!kayit.gonderim) return { tur: 'taslak', yazi: 'Henüz gönderilmedi' };
  const kalan = gunFarki(bugun, gunEkle(kayit.gonderim, 30));
  if (kalan < 0) return { tur: 'gecti', kalan, yazi: `Süre ${-kalan} gün önce doldu` };
  return { tur: kalan <= 5 ? 'yakin' : 'bekliyor', kalan, yazi: kalan === 0 ? 'Son gün bugün' : `${kalan} gün kaldı` };
}

export function dilekce(f, bugun) {
  const konu = KONULAR.find((k) => k.id === f.konu);
  const k = kurumBilgisi(f.kurum, f.ilce);
  const anlatim = f.metin.trim().replace(/([^.!?…])$/, '$1.');
  const dayanak = k.ozel
    ? 'Başvurumun kayda alınmasını ve sonucunun tarafıma bildirilmesini'
    : '3071 sayılı Dilekçe Hakkının Kullanılmasına Dair Kanun’un 7. maddesi uyarınca otuz gün içinde tarafıma gerekçeli cevap verilmesini';
  return [k.makam, '', `Konu: ${konu.ad} (${f.ilce}, ${f.yer.trim()})`, '',
    `${f.ilce} ilçesi, ${f.yer.trim()} adresinde yaşanan sorun şöyledir:`, '', anlatim, '',
    `Yukarıda belirttiğim yerde inceleme yapılarak ${konu.talep}, ${dayanak} arz ederim. ${trTarih(bugun)}`, '',
    `Ad Soyad: ${f.ad.trim()}`, 'İmza:', `Adres: ${f.adres.trim()}`].join('\n');
}

export function hatirlatma(kayit, bugun) {
  const k = kurumBilgisi(kayit.kurum, kayit.ilce);
  const konu = KONULAR.find((x) => x.id === kayit.konu);
  return [k.makam, '', `Konu: ${trTarih(kayit.gonderim)} tarihli başvurum hakkında`, '',
    `${trTarih(kayit.gonderim)} tarihinde ${kayit.ilce} ilçesi, ${kayit.yer} adresindeki “${konu.ad.toLocaleLowerCase('tr')}” sorunu için kurumunuza başvurdum${kayit.no ? ` (başvuru no: ${kayit.no})` : ''}. Bugüne kadar tarafıma cevap ulaşmamıştır.`, '',
    `Başvurumun ${k.ozel ? '' : '3071 sayılı Kanun’un 7. maddesi uyarınca '}sonuçlandırılarak tarafıma bilgi verilmesini arz ederim. ${trTarih(bugun)}`, '',
    `Ad Soyad: ${kayit.ad}`, 'İmza:', `Adres: ${kayit.adres}`].join('\n');
}
