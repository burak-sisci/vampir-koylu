import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../sunucu/kurallar.js';
import { ROLLER, ROL, KLASIK, rolDagit, vampirSayisi, vampirTavan, yerlestir } from '../ortak/roller.js';
import { ayarTemizle, rolListesi } from '../ortak/ayar.js';

// Rolleri verilen sırayla oturtur
function oyun(...roller) {
  const g = K.yeniOyun(roller.map((r, i) => r + i), roller);
  g.o.forEach((p, i) => { p.rol = p.ilk = roller[i]; p.sifa = p.zehir = roller[i] === 'cadi'; p.hak = roller[i] === 'canci' || roller[i] === 'mezarci'; });
  return g;
}
const s = (o) => new Map(Object.entries(o).map(([k, v]) => [Number(k), { hedef: [].concat(v.h ?? v), mod: v.mod || '' }]));
function gece(g, s1, s2 = {}) { K.geceBasla(g); const a = s(s1), b = s(s2); K.avBelirle(g, a); return K.geceBitir(g, a, b); }

test('vampir ısırır, doktor korur, aynı kişi üst üste korunamaz', () => {
  const g = oyun('vampir', 'doktor', 'koylu', 'koylu', 'koylu');
  let r = gece(g, { 0: 2, 1: 2 });
  assert.deepEqual(r.olen, []); assert.equal(r.kurtulan, true);
  K.geceBasla(g);
  assert.ok(!K.gorev(g, 1, 1).adaylar.includes(2));
  assert.equal(K.secimDenetle(g, 1, 1, { hedef: [2] }), null);
  g.tur--; r = gece(g, { 0: 2, 1: 3 });
  assert.deepEqual(r.olen, [2]);
});
test('vampirler kendi aralarında çoğunlukla seçer', () => {
  const g = oyun('vampir', 'vampir', 'kont', 'koylu', 'koylu', 'koylu', 'koylu', 'koylu');
  assert.deepEqual(gece(g, { 0: 4, 1: 4, 2: 5 }).olen, [4]);
});
test('kâhin vampiri görür, Kont’u göremez', () => {
  const g = oyun('vampir', 'kont', 'kahin', 'koylu', 'koylu', 'koylu');
  assert.match(gece(g, { 2: 0 }).mesaj[2][0], /bir vampir\.$/);
  assert.match(gece(g, { 2: 1 }).mesaj[2][0], /vampir görünmüyor/);
});
test('ozan vampiri uyutursa av olmaz', () => {
  const g = oyun('vampir', 'ozan', 'koylu', 'koylu', 'koylu');
  const r = gece(g, { 0: 2, 1: 0 });
  assert.deepEqual(r.olen, []); assert.match(r.mesaj[0][0], /ninni/);
});
test('avcı ölürken okunu kullanır', () => {
  const g = oyun('vampir', 'avci', 'koylu', 'koylu', 'koylu', 'koylu');
  assert.deepEqual(gece(g, { 0: 1, 1: 0 }).olen, [1, 0]); assert.equal(g.bitti, 'kasaba');
});
test('cadı kurbanı görür, şifa ve zehir birer kez', () => {
  const g = oyun('vampir', 'vampir', 'cadi', 'koylu', 'koylu', 'koylu', 'koylu');
  K.geceBasla(g); const a = s({ 0: 3, 1: 3 }); K.avBelirle(g, a);
  assert.ok(K.ikinciBolumVar(g));
  assert.deepEqual(K.gorev(g, 2, 2).cadi.sifa, [3]);
  assert.deepEqual(K.gorev(g, 3, 2).bos, true);
  assert.deepEqual(K.geceBitir(g, a, s({ 2: { h: 3, mod: 'sifa' } })).olen, []);
  assert.deepEqual(K.gorev(g, 2, 2).cadi.sifa, []);
  assert.deepEqual(gece(g, { 0: 3, 1: 3 }, { 2: { h: 0, mod: 'zehir' } }).olen, [3, 0]);
  assert.equal(g.o[2].zehir, false);
});
test('lanetli ısırılınca vampir olur', () => {
  const g = oyun('vampir', 'lanetli', 'koylu', 'koylu', 'koylu', 'koylu');
  const r = gece(g, { 0: 1 });
  assert.deepEqual(r.olen, []); assert.equal(g.o[1].rol, 'vampir');
});
test('sarımsakçı saldıranı öğrenir, aynacı tarafları karşılaştırır', () => {
  const g = oyun('vampir', 'sarimsakci', 'aynaci', 'koylu', 'koylu', 'koylu');
  const r = gece(g, { 0: 3, 1: 3, 2: [0, 4] });
  assert.match(r.mesaj[1][0], /vampir0/); assert.match(r.mesaj[2][0], /farklı/);
});
test('yarasa susturur, tek vampir kalınca ısırır', () => {
  let g = oyun('vampir', 'yarasa', 'koylu', 'koylu', 'koylu', 'koylu');
  gece(g, { 0: 2, 1: 3 }); assert.deepEqual(g.sus, [3]);
  g.o[0].yas = false;
  assert.deepEqual(gece(g, { 1: 3 }).olen, [3]); assert.deepEqual(g.sus, []);
});
test('kurt yalnızca çift gecelerde avlanır', () => {
  const g = oyun('vampir', 'kurt', 'koylu', 'koylu', 'koylu', 'koylu', 'koylu');
  assert.deepEqual(gece(g, { 1: 2 }).olen, []); assert.deepEqual(gece(g, { 1: 2 }).olen, [2]);
});
test('mezarcının seçtiği ölü oy verir', () => {
  const g = oyun('vampir', 'mezarci', 'koylu', 'koylu', 'koylu', 'koylu', 'koylu');
  gece(g, { 0: 2 }); assert.equal(K.oyVerebilir(g, 2), false);
  gece(g, { 1: 2 }); assert.equal(K.oyVerebilir(g, 2), true); assert.equal(g.o[1].hak, false);
});
test('başkanın oyu iki sayılır, eşitlikte kimse gitmez, soytarı kazanır', () => {
  const g = oyun('vampir', 'baskan', 'soytari', 'koylu', 'koylu', 'koylu');
  K.geceBasla(g);
  assert.deepEqual(K.oySay(g, new Map([[1, 0], [3, 2], [4, 2]])).surgun, []);
  K.oySay(g, new Map([[1, 2], [3, 0]])); assert.deepEqual(K.surgunEt(g), [2]);
  assert.deepEqual(g.soytari, [2]); assert.equal(K.kazandiMi(g, 2), true); assert.equal(g.bitti, null);
});
test('çan sürgünü iptal eder ve bir kez çalar', () => {
  const g = oyun('vampir', 'canci', 'koylu', 'koylu', 'koylu'); K.geceBasla(g);
  assert.equal(K.canCal(g, 2), false); assert.equal(K.canCal(g, 1), true); assert.equal(K.canCal(g, 1), false);
});
test('hayaletlerin çoğunluğu ışığı titretir', () => {
  const g = oyun('vampir', 'koylu', 'koylu', 'koylu', 'koylu', 'koylu', 'koylu');
  g.o[5].yas = g.o[6].yas = false; gece(g, { 5: 3, 6: 3 }); assert.equal(g.titrek, 3);
});
test('roller: her kişi sayısında dağıtım, vampir sınırı, klasik kadro', () => {
  for (let n = 5; n <= 50; n++) {
    for (const a of [{ tip: 'klasik' }, { tip: 'genis' }, { tip: 'genis', secili: ROLLER.map((r) => r.id) }, { tip: 'genis', secili: [] }, { tip: 'klasik', vsay: 24 }]) {
      const l = rolListesi(ayarTemizle(a), n), v = l.filter((r) => ROL[r].takim === 'vampir').length;
      assert.equal(l.length, n); assert.ok(v >= 1 && v <= vampirTavan(n));
      if (a.tip === 'klasik') assert.ok(l.every((r) => KLASIK.includes(r)));
      if (!a.vsay) assert.equal(v, vampirSayisi(n));
      if (a.secili && !a.secili.length) assert.ok(l.every((r) => r === 'vampir' || r === 'koylu'));
    }
    assert.equal(yerlestir(n).p.length, n);
  }
  assert.ok(rolDagit(16, ROLLER.map((r) => r.id), true).length === 16);
});
test('bozuk ayarlar temizlenir', () => {
  assert.deepEqual(ayarTemizle({ tip: 'x', tsure: 1e9, osure: 'a', vsay: -5, secili: ['kahin', 'uydurma'] }), { tip: 'genis', secili: ['vampir', 'koylu', 'kahin'], vsay: 1, tsure: 600, osure: 30 });
  assert.equal(ayarTemizle(null).tsure, 90);
});
