import test from 'node:test';
import assert from 'node:assert/strict';
import { yonlendir, eksikler, dilekce, hatirlatma, sureDurumu, sadelestir, gunEkle } from '../motor.js';
import { KONULAR, KURUMLAR } from '../kurallar.js';
import { oran } from './eval.js';

const f = { metin: 'Sokak lambası iki haftadır yanmıyor', ilce: 'İlkadım', yer: 'Bahçelievler Mah. 12. Sokak', ad: 'Deneme Kişi', adres: 'Bahçelievler Mah. 12. Sokak No 3', konu: 'elektrik', kurum: 'elektrik' };

test('altın set eşiği: en az %85', () => assert.ok(oran >= 0.85, `oran ${oran}`));
test('Türkçe büyük/küçük harf ve aksan sadeleşir', () => assert.equal(sadelestir('ÇUKUR, IŞIK İğne!'), 'cukur isik igne'));
test('kural tablosu tutarlı', () => {
  assert.equal(new Set(KONULAR.map((k) => k.id)).size, KONULAR.length);
  for (const k of KONULAR) {
    assert.ok(k.kurum === null ? k.soru : KURUMLAR[k.kurum], k.id);
    for (const [kok] of k.kelime) assert.match(kok, /^=?[a-z0-9 ]+$/, `ascii olmayan kök: ${kok}`);
  }
});
test('kullanıcının seçimi tahminin önüne geçer', () => assert.equal(yonlendir('çöpler alınmıyor', { konu: 'park' }).konu, 'park'));
test('yol türü kurumu değiştirir', () => {
  assert.equal(yonlendir('kaldırım çökmüş', { yolTuru: 'ana' }).kurum, 'buyuksehir');
  assert.equal(yonlendir('kaldırım çökmüş', { yolTuru: 'sokak' }).kurum, 'ilce');
});
test('m.4 alanları eksikse dilekçe hazır sayılmaz', () => {
  assert.deepEqual(eksikler(f), []);
  assert.deepEqual(eksikler({ ...f, ad: 'Deneme', adres: '' }).map(([a]) => a), ['ad', 'adres']);
});
test('kamu kurumuna dilekçede 3071 var, özel şirkette yok', () => {
  assert.match(dilekce({ ...f, konu: 'cop', kurum: 'ilce' }, '2026-12-23'), /İLKADIM BELEDİYE BAŞKANLIĞINA[\s\S]*3071 sayılı[\s\S]*23\.12\.2026/);
  assert.doesNotMatch(dilekce(f, '2026-12-23'), /3071/);
});
test('30 günlük süre doğru sayılır', () => {
  const k = { gonderim: '2026-12-01', durum: 'bekliyor' };
  assert.equal(gunEkle('2026-12-01', 30), '2026-12-31');
  assert.equal(sureDurumu(k, '2026-12-23').kalan, 8);
  assert.equal(sureDurumu(k, '2026-12-31').yazi, 'Son gün bugün');
  assert.equal(sureDurumu(k, '2027-01-02').tur, 'gecti');
  assert.equal(sureDurumu({ ...k, durum: 'cozuldu' }, '2027-01-02').tur, 'bitti');
});
test('hatırlatma dilekçesi ilk tarihi ve numarayı içerir', () =>
  assert.match(hatirlatma({ ...f, kurum: 'ilce', konu: 'cop', gonderim: '2026-12-01', no: 'A-17' }, '2027-01-02'), /01\.12\.2026[\s\S]*A-17/));
