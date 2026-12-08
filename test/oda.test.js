import test from 'node:test';
import assert from 'node:assert/strict';
import { Oda, SURE } from '../sunucu/oda.js';
import { kodDuzelt } from '../sunucu/odalar.js';
import { ROL } from '../ortak/roller.js';
import { botDavran } from '../araclar/bot-davran.js';

function kur(n, ayar = {}) {
  let t = 1e6; const saat = { ilerle: (ms) => { t += ms; } };
  const gonder = (b, m) => { b.gelen.push(m); if (m.t === 'durum') b.o = m.o; };
  const oda = new Oda('KAN-137', ayar, gonder, () => t), bag = () => ({ gelen: [], o: null });
  const perde = bag(); oda.perdeBagla(perde, oda.jeton);
  const o = Array.from({ length: n }, (_, i) => { const b = bag(); b.p = oda.katil(b, 'Kişi ' + i).oyuncu; return b; });
  return { oda, perde, o, saat, bag };
}
// Hiçbir ekrana görmemesi gereken rol gitmemeli
function gizlilik({ oda, perde, o }) {
  const g = oda.g; if (!g) return;
  const sakli = (v, kimin) => {
    if (oda.faz === 'son') return;
    const ad = new Map(g.o.map((p) => [p.ad, p]));
    (function gez(x) {
      if (!x || typeof x !== 'object') return;
      if (x.rol && x.ad && ad.get(x.ad).yas) assert.fail(kimin + ' hayattaki ' + x.ad + ' rolünü gördü');
      if ('ilk' in x || 'ok' in x || 'jeton' in x) assert.fail(kimin + ' iç veri gördü');
      Object.values(x).forEach(gez);
    })(v);
  };
  sakli(perde.o, 'perde');
  o.forEach((b) => {
    if (!b.o.ben) return;
    sakli({ ...b.o, ben: null }, b.p.ad);
    const me = g.o[b.p.koltuk], vamp = ROL[me.rol].takim === 'vampir';
    assert.equal(!!b.o.ben.ekip, vamp); assert.equal(!!b.o.gorev?.ekip, vamp && oda.bolum === 1 && me.yas && oda.faz === 'gece');
    if (b.o.gorev?.cadi) assert.equal(me.rol, 'cadi');
  });
}
function oyna(d, en = 4000) {
  const { oda, perde, o, saat } = d;
  const gorulen = new Set();
  for (let i = 0; i < en && oda.faz !== 'son'; i++) {
    gorulen.add(oda.faz); gizlilik(d);
    if (['rol', 'gece', 'oylama'].includes(oda.faz)) o.forEach((b) => botDavran(b.o, (m) => { if (m.t === 'hazir') oda.hazirOl(b.p); else if (m.t === 'sec') oda.sec(b.p, m); else oda.oy(b.p, m); }));
    else if (oda.faz === 'tartisma') { const c = o.find((b) => b.o.can); if (c && Math.random() < .3) oda.can(c.p); else oda.ilerle('tartisma', oda.g.tur); }
    else oda.ilerle(perde.o.faz, perde.o.tur, perde.o.bolum);
    saat.ilerle(7000); oda.vur();
  }
  assert.equal(oda.faz, 'son'); gorulen.add('son');
  return gorulen;
}
test('5-50 kişi, her ayarda oyun sona erer ve roller sızmaz', () => {
  for (let n = 5; n <= 50; n += n < 12 ? 1 : 6) for (const ayar of [{ tip: 'klasik' }, { tip: 'genis' }, { tip: 'genis', secili: Object.keys(ROL), vsay: 3 }]) for (let k = 0; k < 6; k++) {
    const d = kur(n, ayar); assert.equal(d.oda.basla(), null);
    const f = oyna(d); assert.ok(f.has('rol') && f.has('gece') && f.has('safak'));
    assert.ok(d.perde.o.oyuncular.every((p) => p.rol)); assert.equal(typeof d.o[0].o.kazandim, 'boolean');
    d.oda.ilerle('son', d.oda.g.tur); assert.equal(d.oda.faz, 'lobi'); assert.equal(d.perde.o.oyuncular.length, n);
  }
});
test('5 kişiden azıyla başlamaz, oyun sürerken katılınmaz, ad tekrarlanmaz', () => {
  const d = kur(4); assert.match(d.oda.basla(), /en az 5/);
  assert.match(d.oda.katil(d.bag(), 'kişi 1').hata, /alınmış/); assert.match(d.oda.katil(d.bag(), '   ').hata, /Adını/);
  d.oda.katil(d.bag(), 'Çok uzun bir isim'); assert.equal(d.oda.oyuncular.at(-1).ad, 'Çok uzun b');
  assert.equal(d.oda.basla(), null); assert.match(d.oda.katil(d.bag(), 'Geç').hata, /başladı/);
});
test('telefon kopunca beklenir, sonra onsuz sürer; jetonla geri döner', () => {
  const d = kur(6, { tip: 'klasik' }); d.oda.basla(); d.oda.ilerle('rol', 0);
  const [k, ...kalan] = d.o; d.oda.koptu(k);
  d.saat.ilerle(SURE.enAzGece + 100);
  const bolum = () => d.oda.faz + d.oda.bolum, b0 = bolum();
  kalan.forEach((b) => botDavran(b.o, (m) => d.oda.sec(b.p, m)));
  assert.equal(bolum(), b0, 'kısa kopmada beklemeli');
  d.saat.ilerle(SURE.kopuk); d.oda.vur(); assert.notEqual(bolum(), b0);
  const yeni = d.bag(); assert.ok(d.oda.don(yeni, k.p.jeton)); assert.equal(yeni.o.ben.rol, d.oda.g.o[k.p.koltuk].rol);
  assert.equal(d.oda.don(d.bag(), 'yanlis'), null);
});
test('süreler: tartışma ve oylama ayara uyar, süre dolunca gelen oylar sayılır', () => {
  const d = kur(7, { tip: 'klasik', tsure: 45, osure: 20 }); d.oda.basla(); d.oda.ilerle('rol', 0);
  while (d.oda.faz === 'gece') d.oda.ilerle('gece', 1, d.oda.bolum);
  d.oda.ilerle('safak', 1); assert.equal(d.oda.faz, 'tartisma');
  d.saat.ilerle(44_000); d.oda.vur(); assert.equal(d.oda.faz, 'tartisma');
  d.oda.sureEkle(30); d.saat.ilerle(30_000); d.oda.vur(); assert.equal(d.oda.faz, 'tartisma');
  d.saat.ilerle(1500); d.oda.vur(); assert.equal(d.oda.faz, 'oylama');
  d.oda.oy(d.o[0].p, { tur: 1, hedef: 3 }); d.oda.oy(d.o[0].p, { tur: 1, hedef: 4 }); d.oda.oy(d.o[1].p, { tur: 1, hedef: 1 }); d.oda.oy(d.o[2].p, { tur: 9, hedef: 3 });
  d.saat.ilerle(19_000); d.oda.vur(); assert.equal(d.oda.faz, 'oylama');
  d.saat.ilerle(1500); d.oda.vur(); assert.equal(d.oda.faz, 'acma');
  assert.deepEqual(d.perde.o.oylama.oylar.map((x) => x.hedef), [3]); assert.ok(d.perde.o.oylama.oylar.every((x) => !('kim' in x)));
});
test('çift basış iki aşama atlatmaz, yabancı perde giremez', () => {
  const d = kur(6); d.oda.basla(); d.oda.ilerle('rol', 0); d.oda.ilerle('rol', 0); assert.equal(d.oda.faz, 'gece');
  assert.equal(d.oda.perdeBagla(d.bag(), 'x'), false);
});
test('oda kodu yazım farklarını kabul eder', () => {
  for (const k of ['kan-137', 'KAN137', ' kan 137 ', 'Kan–137']) assert.equal(kodDuzelt(k), 'KAN-137');
  assert.equal(kodDuzelt('137'), ''); assert.equal(kodDuzelt(null), '');
});
