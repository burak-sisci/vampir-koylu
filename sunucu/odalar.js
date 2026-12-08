// Bütün odalar bellekte durur. Sunucu yeniden başlarsa açık oyunlar biter.
import { randomInt } from 'node:crypto';
import { Oda } from './oda.js';

const KELIME = ['KAN', 'KURT', 'HAN', 'GECE', 'KULE', 'SARP', 'TUZ', 'MUM'];
const EN_COK_ODA = 300, BOS_ODA = 30 * 60_000, EN_UZUN = 12 * 3600_000;
// Tek bir yerden (aynı Wi-Fi) gelen sınırlar. Bir partide herkes aynı IP'den bağlanır, o yüzden geniş tutulur.
export const IP_SINIR = { oda: 5, yanlis: 60, yanlisPencere: 10 * 60_000 };
const KIMSESIZ = 5 * 60_000; // perdesi gitmiş, hiç oyuncusu olmamış oda

// Telefonda küçük harf, boşluk, tire eksikliği gibi yazımlar da kabul edilir
export function kodDuzelt(k) {
  const m = /^([A-Z]+)(\d+)$/.exec(String(k ?? '').toLocaleUpperCase('tr').replace(/İ/g, 'I').replace(/[^A-Z0-9]/g, ''));
  return m ? m[1] + '-' + m[2] : '';
}

export class Odalar {
  constructor(gonder, simdi = Date.now) { this.m = new Map(); this.gonder = gonder; this.simdi = simdi; this.yanlislar = new Map(); }
  // Dönüş: oda ya da { hata }
  kur(ayar, ip = '') {
    if (ip && [...this.m.values()].filter((o) => o.ip === ip && !o.kapandi).length >= IP_SINIR.oda) return { hata: 'Bu ağdan çok fazla oda açık. Kullanmadığın odaları kapat.' };
    if (this.m.size >= EN_COK_ODA) return { hata: 'Şu an çok fazla oda açık. Birazdan yeniden dene.' };
    let kod; do { kod = KELIME[randomInt(KELIME.length)] + '-' + randomInt(100, 1000); } while (this.m.has(kod));
    const o = new Oda(kod, ayar, this.gonder, this.simdi);
    o.ip = ip;
    this.m.set(kod, o); return o;
  }
  bul(kod) { return this.m.get(kodDuzelt(kod)) || null; }
  // Yanlış kod denemeleri bağlantı başına değil IP başına sayılır; yeni bağlantı açmak sayacı sıfırlamaz
  yanlisSay(ip) {
    const t = this.simdi(), y = this.yanlislar.get(ip);
    if (!y || t - y.bas > IP_SINIR.yanlisPencere) this.yanlislar.set(ip, { bas: t, n: 1 }); else y.n++;
  }
  yanlisCok(ip) { const y = this.yanlislar.get(ip); return !!y && this.simdi() - y.bas <= IP_SINIR.yanlisPencere && y.n > IP_SINIR.yanlis; }
  // Sunucu kapanırken bütün odaları sebebini söyleyerek kapat
  hepsiniKapat(neden) { for (const o of this.m.values()) if (!o.kapandi) o.kapat(neden); this.m.clear(); }
  sil(o) { if (!o.kapandi) o.kapat(); this.m.delete(o.kod); }
  vur() {
    const t = this.simdi();
    for (const [ip, y] of this.yanlislar) if (t - y.bas > IP_SINIR.yanlisPencere) this.yanlislar.delete(ip);
    for (const o of this.m.values()) {
      const kimsesiz = !o.perde && o.oyuncular.length === 0 && o.perdeKopma != null && t - o.perdeKopma > KIMSESIZ;
      if (o.kapandi || kimsesiz || (o.bos() && t - o.sonHareket > BOS_ODA) || t - o.sonHareket > EN_UZUN) { this.sil(o); continue; }
      try { o.vur(); } catch (e) { console.error('oda', o.kod, e); }
    }
  }
}
