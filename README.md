# İş Kimde?

Samsun'da mahallendeki bir sorunu kendi cümlenle yazarsın; uygulama işin hangi kurumda olduğunu bulur, dilekçeni hazırlar ve cevap süresini takip eder. YZM301 Ödev 3: Yeni Deprem Üretmek.

- **Canlı:** https://hakan-grsy.github.io/is-kimde/
- **Demo videosu:** https://youtu.be/fIx5yASWvfo

| Kurum | Dilekçe | Takip |
|---|---|---|
| ![Sorumlu kurum](ekran/kurum.jpg) | ![Dilekçe](ekran/dilekce.jpg) | ![Süre takibi](ekran/takip.jpg) |

## Hangi deprem?

Y Combinator'ın Winter 2027 [Request for Startups](https://www.ycombinator.com/rfs) listesindeki **"AI for City Hall"** maddesi: izin, denetim ve 311 başvurularını yapay zekâyla hızlandırmak.

**Yerelleştirme.** ABD'de vatandaş tek numarayı (311) arar. Samsun'da ise aynı sokaktaki çukur ilçe belediyesinin, caddedeki çukur büyükşehirin, yanmayan lamba elektrik dağıtım şirketinin işidir. İlk engel "kime yazacağım?" sorusudur. Uygulama bu soruyu çözer.

## Ne yapar?

1. **Yönlendirir.** 10 konu, 17 ilçe. Emin değilse tahmin etmez, sorar: "Sorun nasıl bir yolda?"
2. **Dayanağını gösterir.** Örneğin 5216 s. Kanun m.7/1-g.
3. **Dilekçeyi yazar.** 3071 s. Kanun m.4'ün istediği ad soyad ve adres eksikse uyarır. Yazdırılır ya da kopyalanır.
4. **Süreyi takip eder.** 30 gün dolduğunda hatırlatma dilekçesi hazırlar.
5. **Acili ayırır.** Gaz kokusu, yangın veya kopuk telde önce telefonu gösterir.

Uygulama dilekçeyi kuruma **göndermez**; bunu kullanıcı yapar. Bilgiler tarayıcıdan çıkmaz.

## Kurulum

Node 20 veya üstü yeterli, paket kurulumu yok.

```bash
npm start      # http://localhost:4173
npm test       # 9 test
npm run eval   # 32 cümlelik altın set
```

## Mimari

| Dosya | Görev |
|---|---|
| `kurallar.js` | Konular, anahtar kökler, kurumlar, yasal dayanaklar |
| `motor.js` | Yönlendirme, dilekçe, süre hesabı. Saf fonksiyonlar |
| `app.js` | Arayüz ve `localStorage` |

Yönlendirme bilerek dil modeli kullanmaz: ücretsizdir, çevrimdışı çalışır, aynı cümleye hep aynı cevabı verir ve kişisel veriyi dışarı göndermez. Bedeli, kalıp dışı cümlelerde konuyu kullanıcıya sormasıdır.

## Ölçüm

Altın sette **31/32** (%96,9). Yanlış: "Direkten kopuk tel sarkıyor" cümlesinde 112 uyarısı çıkıyor ama konu bulunamıyor. Kuralı sete göre ayarlamamak için olduğu gibi bırakıldı.

Sınırları:
- Cümleleri kuralları yazan aynı araç yazdı; gerçek kullanıcı cümlelerinde oran daha düşük çıkabilir.
- 5216 m.7'nin 2004 Resmî Gazete metni, 3071'in mevzuat.gov.tr metni esas alındı. Sonraki değişiklikler ve belediyeler arası görev devirleri kontrol edilmedi.
- Zabıta ve sokak hayvanlarında yetki paylaşımlıdır; uygulama en olası kurumu gösterir.
- Hukuki danışmanlık değildir.

## Yapay zekâ beyanı

Konu seçimi, kod, testler ve bu README 23 Aralık 2026'da **Claude Code** ile yapıldı.
