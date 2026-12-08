// Yayına çıkmadan önce bulunan sorunlar: bir daha elle yakalanmasın diye
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { Oda, SURE } from '../sunucu/oda.js';
import { Odalar, IP_SINIR } from '../sunucu/odalar.js';
import { oyunSunucusu } from '../sunucu/baglanti.js';

const bag = () => ({ gelen: [], o: null });
function cadiliOda() {
  // Cadı her dağıtımda çıkmaz; çıkana kadar yeniden kur
  for (let k = 0; k < 500; k++) {
    let t = 1e6;
    const oda = new Oda('KAN-137', { tip: 'genis', secili: ['cadi'] }, (b, m) => { if (m.t === 'durum') b.o = m.o; }, () => t);
    const perde = bag(); oda.perdeBagla(perde, oda.jeton);
    for (let i = 0; i < 8; i++) oda.katil(bag(), 'K' + i);
    oda.basla();
    if (oda.g.o.some((p) => p.rol === 'cadi')) return { oda, perde, ileri: (ms) => { t += ms; } };
  }
  throw new Error('cadı çıkmadı');
}

test('gece "Beklemeden geç"e çift basış Cadı\'nın sırasını atlatmaz', () => {
  const { oda, perde } = cadiliOda();
  oda.ilerle('rol', 0);
  assert.equal(oda.faz, 'gece'); assert.equal(perde.o.bolum, 1);
  const { faz, tur, bolum } = perde.o; // perdenin ekranındaki bilgi
  oda.ilerle(faz, tur, bolum); oda.ilerle(faz, tur, bolum); // çift basış
  assert.equal(oda.faz, 'gece'); assert.equal(oda.bolum, 2, 'Cadı sırası atlandı');
  oda.ilerle('gece', tur, 2); assert.equal(oda.faz, 'safak');
  // bölümü söylemeyen eski istek gece ilerletmez
  const b = cadiliOda(); b.oda.ilerle('rol', 0); b.oda.ilerle('gece', 1); assert.equal(b.oda.bolum, 1);
});

test('tek bir IP oda sınırını dolduramaz, başkaları oda kurabilir', () => {
  const od = new Odalar(() => {});
  for (let i = 0; i < IP_SINIR.oda; i++) assert.ok(!od.kur({}, '1.1.1.1').hata);
  assert.match(od.kur({}, '1.1.1.1').hata, /çok fazla oda/);
  assert.ok(!od.kur({}, '2.2.2.2').hata);
});

test('perdesi giden ve kimsenin katılmadığı oda 5 dakikada silinir; oyunculu oda kalır', () => {
  let t = 0; const od = new Odalar(() => {}, () => t);
  const bos = od.kur({}, 'a'), dolu = od.kur({}, 'a'), bekleyen = od.kur({}, 'a');
  const pb = bag(), pd = bag(), pk = bag();
  bos.perdeBagla(pb, bos.jeton); dolu.perdeBagla(pd, dolu.jeton); bekleyen.perdeBagla(pk, bekleyen.jeton);
  // perde ekranda 6 dakika kod gösterir, kimse gelmez: oda durmalı
  t = 6 * 60_000; od.vur(); assert.ok(od.bul(bekleyen.kod), 'perdesi bağlı oda silindi');
  // perde sayfayı yeniler: kısa kopma odayı silmemeli
  bekleyen.koptu(pk); t += 500; od.vur(); assert.ok(od.bul(bekleyen.kod), 'kısa kopmada oda silindi'); bekleyen.perdeBagla(pk, bekleyen.jeton);
  bos.koptu(pb); dolu.katil(bag(), 'Ali'); dolu.koptu(pd); dolu.koptu(dolu.oyuncular[0].bag);
  t += 5 * 60_000 + 1000; od.vur();
  assert.equal(od.bul(bos.kod), null); assert.ok(od.bul(dolu.kod)); assert.ok(od.bul(bekleyen.kod));
});

test('kapanışta perde ölü odanın ekranına dönmez', () => {
  const gelen = new Map(); const gonder = (b, m) => gelen.get(b).push(m.t);
  const od = new Odalar(gonder); const o = od.kur({}, 'a');
  const p = { }, t1 = { }; gelen.set(p, []); gelen.set(t1, []);
  o.perdeBagla(p, o.jeton); o.katil(t1, 'Ali');
  gelen.set(p, []);
  od.hepsiniKapat('Sunucu yenilendi');
  o.koptu(t1); // telefon kapandi alınca bağlantısını kapatır
  assert.deepEqual(gelen.get(p), ['kapandi']);
});

test('yanlış kod denemeleri IP başına sayılır, yeni bağlantı sayacı sıfırlamaz', () => {
  const s = oyunSunucusu(); s.dur();
  const yanit = [];
  for (let i = 0; i <= IP_SINIR.yanlis + 1; i++) {
    const b = { ip: '9.9.9.9', yolla: (x) => yanit.push(JSON.parse(x)) }; // her deneme yeni bağlantı
    s.mesaj(b, JSON.stringify({ t: 'katil', kod: 'YOK-' + (100 + i), ad: 'x' }));
  }
  assert.match(yanit.at(-1).yazi, /Çok fazla deneme/);
  // aynı ağdaki telefonların kayıtlı jetonla otomatik dönüşleri sayılmaz ve engellenmez
  const d = []; s.mesaj({ ip: '9.9.9.9', yolla: (x) => d.push(JSON.parse(x)) }, JSON.stringify({ t: 'don', kod: 'YOK-1', jeton: 'x' }));
  assert.equal(d[0].t, 'yok');
  // başka ağ etkilenmez
  const c = []; s.mesaj({ ip: '8.8.8.8', yolla: (x) => c.push(JSON.parse(x)) }, JSON.stringify({ t: 'katil', kod: 'YOK-100', ad: 'x' }));
  assert.match(c[0].yazi, /açık bir oda yok/);
});

// Windows'ta süreçlere sinyal gönderilemez (kill hemen sonlandırır); kapanış kısmı Linux'ta (Fly.io) koşar
const SINYAL = process.platform !== 'win32';
test('sunucu: /ws dışı yükseltme kapatılır' + (SINYAL ? ', kapanırken ekranlara sebep söylenir' : ' (kapanış sinyali Windows ortamında denenmez)'), { timeout: 20000 }, async () => {
  const port = 3900 + Math.floor(Math.random() * 90);
  const p = spawn(process.execPath, ['sunucu/index.js'], { env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    await new Promise((r, h) => { p.stdout.on('data', (d) => /hazır/.test(d) && r()); p.on('exit', () => h(new Error('sunucu açılmadı'))); });
    // /ws dışına upgrade: bağlantı hemen kapanmalı
    const kapandi = await new Promise((r) => {
      const s = net.connect(port, '127.0.0.1', () => s.write('GET /x HTTP/1.1\r\nHost: a\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n'));
      s.on('close', () => r(true)); setTimeout(() => { s.destroy(); r(false); }, 2000);
    });
    assert.ok(kapandi, '/ws dışı yükseltme açık kaldı');
    if (!SINYAL) return;
    // perde oda kurar, sonra sunucuya SIGTERM
    const { WebSocket } = await import('ws');
    const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
    const gelen = [];
    ws.on('message', (d) => gelen.push(JSON.parse(d)));
    await new Promise((r) => ws.on('open', r));
    ws.send(JSON.stringify({ t: 'kur', ayar: {} }));
    await new Promise((r) => { const i = setInterval(() => gelen.some((m) => m.t === 'perde') && (clearInterval(i), r()), 20); });
    const cikis = new Promise((r) => p.on('exit', r));
    p.kill('SIGTERM');
    await cikis;
    const k = gelen.find((m) => m.t === 'kapandi');
    assert.ok(k && /Sunucu yenilendi/.test(k.neden), 'kapanış sebebi gelmedi');
  } finally { p.kill(); }
});
