// Yönlendirme bilgisi: tek doğruluk kaynağı. Anahtar kelimeler sadeleştirilmiş (ascii) kök olarak yazılır.
// "=su" tam kelime, "cukur" kelime başı eşleşmesi demektir. [kök, ağırlık]
export const ILCELER = ['19 Mayıs', 'Alaçam', 'Asarcık', 'Atakum', 'Ayvacık', 'Bafra', 'Canik', 'Çarşamba', 'Havza', 'İlkadım', 'Kavak', 'Ladik', 'Salıpazarı', 'Tekkeköy', 'Terme', 'Vezirköprü', 'Yakakent'];

export const KURUMLAR = {
  buyuksehir: { ad: 'Samsun Büyükşehir Belediyesi', makam: 'SAMSUN BÜYÜKŞEHİR BELEDİYE BAŞKANLIĞINA' },
  ilce: { ad: '{ilce} Belediyesi', makam: '{ILCE} BELEDİYE BAŞKANLIĞINA' },
  saski: { ad: 'SASKİ Genel Müdürlüğü', makam: 'SASKİ GENEL MÜDÜRLÜĞÜNE', hat: '185' },
  elektrik: { ad: 'Elektrik dağıtım şirketi (YEDAŞ)', makam: 'YEŞİLIRMAK ELEKTRİK DAĞITIM A.Ş. GENEL MÜDÜRLÜĞÜNE', hat: '186', ozel: true },
  gaz: { ad: 'Doğal gaz dağıtım şirketi', makam: 'DOĞAL GAZ DAĞITIM ŞİRKETİ MÜDÜRLÜĞÜNE', hat: '187', ozel: true }
};

export const KONULAR = [
  { id: 'yol', ad: 'Yol ve kaldırım', kurum: null,
    kelime: [['cukur', 3], ['asfalt', 3], ['kaldirim', 3], ['yol boz', 3], ['yol cok', 3], ['yol coktu', 3], ['parke tas', 2], ['kasis', 2], ['yol', 1], ['kazi', 1]],
    soru: 'yolTuru', neden: '5216 s. Kanun m.7/1-g: meydan, bulvar, cadde ve ana yollar büyükşehirin; bunların dışında kalan sokaklar ilçe belediyesinin işidir.',
    talep: 'yolun/kaldırımın onarılarak güvenli hâle getirilmesini' },
  { id: 'cop', ad: 'Çöp toplama', kurum: 'ilce',
    kelime: [['cop', 3], ['konteyner', 3], ['atik', 2], ['moloz', 3], ['pislik', 1], ['kotu kok', 1], ['temizlen', 1]],
    neden: '5216 s. Kanun m.7/2-b: katı atıkları toplayıp aktarma istasyonuna taşımak ilçe belediyesinin görevidir.',
    talep: 'atıkların düzenli toplanmasını ve alanın temizlenmesini' },
  { id: 'su', ad: 'Su ve kanalizasyon', kurum: 'saski',
    kelime: [['=su', 2], ['=sular', 2], ['=sulari', 2], ['=suyu', 2], ['=suyumuz', 2], ['kanaliz', 4], ['rogar', 4], ['logar', 4], ['su boru', 3], ['su kes', 3], ['su patla', 3], ['musluk', 3], ['yagmur suyu', 3], ['mazgal', 4], ['sayac', 1], ['=lagim', 4], ['tikan', 1]],
    neden: '5216 s. Kanun m.7/1-r: su ve kanalizasyon hizmeti büyükşehirindir; Samsun’da bunu bağlı kuruluşu SASKİ yürütür.',
    talep: 'arızanın giderilmesini' },
  { id: 'elektrik', ad: 'Elektrik ve sokak lambası', kurum: 'elektrik',
    kelime: [['elektrik', 4], ['sokak lamba', 5], ['lamba', 3], ['aydinlat', 4], ['trafo', 4], ['karanlik', 2], ['voltaj', 3], ['direk', 1], ['diregi', 1]],
    neden: 'Dağıtım şebekesi ve genel aydınlatma arızalarına elektrik dağıtım şirketi bakar; belediye değil.',
    talep: 'arızanın giderilmesini' },
  { id: 'gaz', ad: 'Doğal gaz', kurum: 'gaz',
    kelime: [['dogalgaz', 5], ['dogal gaz', 5], ['gaz kok', 5], ['gaz kac', 5], ['gaz say', 3]],
    neden: 'Doğal gaz şebekesinden bölgenin dağıtım şirketi sorumludur.',
    talep: 'gerekli kontrol ve onarımın yapılmasını' },
  { id: 'ulasim', ad: 'Toplu taşıma ve trafik', kurum: 'buyuksehir',
    kelime: [['otobus', 4], ['tramvay', 5], ['durak', 3], ['duragi', 3], ['minibus', 4], ['dolmus', 4], ['taksi', 4], ['trafik isig', 5], ['trafik lamba', 7], ['sinyalizasyon', 5], ['samkart', 4], ['sefer', 2]],
    neden: '5216 s. Kanun m.7/1-f ve p: toplu taşıma, durak ve trafik düzeni büyükşehirin görevidir.',
    talep: 'hizmetin düzenlenmesini ve aksaklığın giderilmesini' },
  { id: 'park', ad: 'Park ve yeşil alan', kurum: 'ilce',
    kelime: [['park', 2], ['oyun alan', 4], ['salincak', 4], ['kaydirak', 4], ['agac', 3], ['=cim', 2], ['cimler', 2], ['bank kir', 3], ['yesil alan', 4], ['spor alet', 4]],
    neden: '5216 s. Kanun m.7/2-d: park yapmak ilçe belediyesinin görevidir. Bölge parkları (m.7/1-m) ise büyükşehirindir.',
    talep: 'alanın bakımının yapılmasını' },
  { id: 'hayvan', ad: 'Sokak hayvanı', kurum: 'buyuksehir',
    kelime: [['kopek', 4], ['kopeg', 4], ['kedi', 4], ['sokak hayvan', 5], ['yarali hayvan', 5], ['barinak', 4], ['barinag', 4]],
    neden: '5216 s. Kanun m.7/1-m: hayvan barınakları büyükşehirin görevleri arasındadır. İlçe belediyeleri de sahada çalışabilir.',
    talep: 'hayvanların sağlığı ve çevre güvenliği için gerekli müdahalenin yapılmasını' },
  { id: 'zabita', ad: 'Zabıta: gürültü ve işgal', kurum: 'ilce',
    kelime: [['gurultu', 4], ['zabita', 5], ['seyyar', 4], ['isgal', 4], ['ruhsatsiz', 4], ['kacak yapi', 5], ['kacak insaat', 5], ['insaat', 2], ['fahis', 3]],
    neden: 'İlçe içindeki iş yeri, işgal ve gürültü denetimini ilçe zabıtası yapar. Büyükşehirin yetkili olduğu alanlarda büyükşehir zabıtası görevlidir (m.7/1-k).',
    talep: 'gerekli denetimin yapılmasını' },
  { id: 'mezarlik', ad: 'Mezarlık', kurum: 'buyuksehir',
    kelime: [['mezar', 5], ['kabristan', 5], ['defin', 4], ['cenaze', 4]],
    neden: '5216 s. Kanun m.7/1-s: mezarlık alanlarını kurmak ve işletmek büyükşehirin görevidir.',
    talep: 'alanın bakımının yapılmasını' }
];

// Bunlarda dilekçe değil telefon gerekir.
export const ACIL = [
  [/\bgaz (kok|kac|sizi)|\bdogal ?gaz (kok|kac|sizi)/, '187', 'Gaz kokusu varsa elektrik düğmelerine dokunma, camları aç, binayı boşalt ve dışarıdan ara.'],
  [/\b(yangin|yaniyor|alev)/, '112', 'Yangında dilekçe beklemez.'],
  [/\b(elektrik carp|kopuk tel|tel kop|kablo kop|kopuk kablo|acikta kablo|acik kablo)/, '112', 'Kabloya yaklaşma, çevredekileri uzak tut. Arıza hattı 186.'],
  [/\b(saldiriyor|saldirdi|isirdi)/, '112', 'Isırık varsa hemen sağlık kuruluşuna git; kuduz riski beklemez.'],
  [/\b(yarali var|coktu altinda|gocuk)/, '112', 'Can güvenliği söz konusu.']
];
