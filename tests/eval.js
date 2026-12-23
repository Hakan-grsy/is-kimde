// npm run eval → altın seti koşar, tabloyu yazar. Eşik: %85
import { readFileSync } from 'node:fs';
import { yonlendir } from '../motor.js';
const set = JSON.parse(readFileSync(new URL('./golden.json', import.meta.url), 'utf8'));
export const sonuc = set.map((x) => {
  const r = yonlendir(x.s);
  const ok = x.durum ? r.durum === x.durum : r.konu === x.konu && r.kurum === x.kurum;
  return { ...x, r, ok: ok && (x.acil ?? null) === (r.acil?.hat ?? null) };
});
export const oran = sonuc.filter((s) => s.ok).length / sonuc.length;
if (process.argv[1]?.endsWith('eval.js')) {
  for (const s of sonuc.filter((x) => !x.ok)) console.log('YANLIŞ:', s.s, '→', s.r.durum, s.r.konu, s.r.kurum, s.r.adaylar, s.r.acil?.hat);
  console.log(`${sonuc.filter((s) => s.ok).length}/${sonuc.length} doğru (%${(oran * 100).toFixed(1)})`);
}
