// Bir oyun odası: kim bağlı, hangi aşamadayız, kime ne gösterilir.
// Gizlilik kuralı: bir istemciye yalnızca ekranında görebileceği bilgi gönderilir.
// Perdeye ve telefonlara hayattaki başka bir oyuncunun rolü asla gitmez.
import { randomBytes } from 'node:crypto';
import { SINIR, ayarTemizle, rolListesi } from '../ortak/ayar.js';
import * as K from './kurallar.js';

export const SURE = {
  rol: 60_000, gece1: 60_000, gece2: 30_000,
  enAzGece: 6_000, // gece çok çabuk biterse kimin ne yaptığı anlaşılır
  kopuk: 20_000, // telefonu kısa süre kapanan oyuncu beklenir
  lobiKopuk: 10 * 60_000, // lobide bu kadar dönmeyen çıkarılır
};
const jetonYap = () => randomBytes(16).toString('hex');

export class Oda {
  // gonder(baglanti, nesne) çağrılır; simdi testte değiştirilebilir
  constructor(kod, ayar, gonder, simdi = Date.now) {
    this.kod = kod; this.gonder = gonder; this.simdi = simdi;
    this.ayar = ayarTemizle(ayar);
    this.jeton = jetonYap();
    this.perde = null;
    this.oyuncular = []; // { no, ad, jeton, bag, kopma, koltuk }
    this.siradakiNo = 1;
    this.faz = 'lobi'; this.bolum = 1; this.g = null;
    this.hazir = new Set(); this.s1 = new Map(); this.s2 = new Map(); this.oylar = new Map();
    this.basladi = 0; this.bitis = null; this.bitisNo = 0;
    this.sonHareket = simdi();
  }

  // ---------- bağlantılar
  perdeBagla(bag, jeton) {
    if (jeton !== this.jeton) return false;
    if (this.perde && this.perde !== bag) this.gonder(this.perde, { t: 'baska' });
    this.perde = bag; this.perdeKopma = null; bag.sonGorunum = null;
    this.yayinla(); return true;
  }
  katil(bag, ad) {
    ad = String(ad ?? '').normalize('NFC').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim();
    ad = [...ad].slice(0, 10).join('').trim();
    if (!ad) return { hata: 'Adını yaz.' };
    if (this.faz !== 'lobi') return { hata: 'Bu odada oyun başladı. Bitince katılabilirsin.' };
    if (this.oyuncular.length >= SINIR.kisi[1]) return { hata: 'Oda dolu. En çok 50 kişi oynayabilir.' };
    const es = ad.toLocaleLowerCase('tr');
    if (this.oyuncular.some((p) => p.ad.toLocaleLowerCase('tr') === es)) return { hata: 'Bu ad alınmış. Başka bir ad yaz.' };
    const p = { no: this.siradakiNo++, ad, jeton: jetonYap(), bag, kopma: null, koltuk: null };
    this.oyuncular.push(p);
    this.yayinla();
    return { oyuncu: p };
  }
  don(bag, jeton) {
    const p = this.oyuncular.find((x) => x.jeton === jeton);
    if (!p) return null;
    if (p.bag && p.bag !== bag) this.gonder(p.bag, { t: 'baska' });
    p.bag = bag; p.kopma = null; bag.sonGorunum = null;
    this.yayinla(); return p;
  }
  koptu(bag) {
    if (this.perde === bag) { this.perde = null; this.perdeKopma = this.simdi(); }
    const p = this.oyuncular.find((x) => x.bag === bag);
    if (p) { p.bag = null; p.kopma = this.simdi(); this.yayinla(); }
  }
  cikar(no, neden) {
    if (this.faz !== 'lobi') return;
    const i = this.oyuncular.findIndex((p) => p.no === no);
    if (i < 0) return;
    const [p] = this.oyuncular.splice(i, 1);
    if (p.bag) this.gonder(p.bag, { t: 'cikti', neden });
    this.yayinla();
  }
  kapat(neden) {
    [this.perde, ...this.oyuncular.map((p) => p.bag)].forEach((b) => b && this.gonder(b, { t: 'kapandi', ...(neden ? { neden } : {}) }));
    this.perde = null; this.oyuncular = []; this.kapandi = true;
  }
  bos() { return !this.perde && !this.oyuncular.some((p) => p.bag); }

  // ---------- aşamalar
  sureKur(ms) { this.bitis = ms == null ? null : this.simdi() + ms; this.bitisNo++; }
  gec(faz, ms) { this.faz = faz; this.basladi = this.simdi(); this.sureKur(ms); }

  basla() {
    if (this.faz !== 'lobi') return 'Oyun zaten başladı.';
    const simdi = this.simdi();
    const l = this.oyuncular.filter((p) => p.bag || simdi - p.kopma < 60_000);
    if (l.length < SINIR.kisi[0]) return 'Başlamak için en az 5 kişi gerekir.';
    this.oyuncular.filter((p) => !l.includes(p)).forEach((p) => this.cikar(p.no));
    l.forEach((p, i) => { p.koltuk = i; });
    this.g = K.yeniOyun(l.map((p) => p.ad), rolListesi(this.ayar, l.length));
    this.hazir.clear();
    this.gec('rol', SURE.rol);
    this.yayinla();
    return null;
  }
  geceyeGec() {
    K.geceBasla(this.g);
    this.s1 = new Map(); this.s2 = new Map(); this.bolum = 1;
    this.gec('gece', SURE.gece1);
  }
  bolumKapat() {
    if (this.bolum === 1) {
      K.avBelirle(this.g, this.s1);
      if (K.ikinciBolumVar(this.g)) { this.bolum = 2; this.basladi = this.simdi(); this.sureKur(SURE.gece2); return; }
    }
    K.geceBitir(this.g, this.s1, this.s2);
    this.gec('safak', null);
  }
  oylamayaGec() { this.oylar = new Map(); this.gec('oylama', this.ayar.osure * 1000); }
  oylamaKapat() { K.oySay(this.g, this.oylar); this.gec('acma', null); }

  // Yöneticinin düğmesi. Çift basmaya karşı hangi aşamadan ilerlediğini de söyler.
  ilerle(faz, tur, bolum) {
    if (faz !== this.faz || (this.g && tur !== this.g.tur)) return;
    // Gecenin iki bölümü aynı faz ve turu taşır; çift basış Cadı'nın sırasını atlatmasın
    if (faz === 'gece' && bolum !== this.bolum) return;
    switch (faz) {
      case 'rol': this.geceyeGec(); break;
      case 'gece': this.bolumKapat(); break;
      case 'safak': if (this.g.bitti) this.gec('son', null); else this.gec('tartisma', this.ayar.tsure * 1000); break;
      case 'tartisma': this.oylamayaGec(); break;
      case 'oylama': this.oylamaKapat(); break;
      case 'acma': K.surgunEt(this.g); this.gec('surgun', null); break;
      case 'surgun': if (this.g.bitti) this.gec('son', null); else this.geceyeGec(); break;
      case 'son': this.g = null; this.oyuncular.forEach((p) => { p.koltuk = null; }); this.gec('lobi', null); break;
      default: return;
    }
    this.yayinla();
  }
  sureEkle(sn) {
    if (this.faz !== 'tartisma' || !Number.isFinite(sn)) return;
    this.sureKur(Math.min(600_000, this.bitis - this.simdi() + Math.max(5, Math.min(120, sn)) * 1000));
    this.yayinla();
  }
  ayarYap(a) { if (this.faz === 'lobi') { this.ayar = ayarTemizle(a); this.yayinla(); } }

  // ---------- oyuncu hareketleri
  hazirOl(p) { if (this.faz === 'rol' && p.koltuk != null) { this.hazir.add(p.koltuk); this.kontrol(); this.yayinla(); } }
  sec(p, m) {
    if (this.faz !== 'gece' || p.koltuk == null || m.tur !== this.g.tur || m.bolum !== this.bolum) return;
    const s = this.bolum === 1 ? this.s1 : this.s2;
    if (s.has(p.koltuk)) return;
    const x = K.secimDenetle(this.g, p.koltuk, this.bolum, m);
    if (!x) return;
    s.set(p.koltuk, x); this.kontrol(); this.yayinla();
  }
  oy(p, m) {
    if (this.faz !== 'oylama' || p.koltuk == null || m.tur !== this.g.tur || this.oylar.has(p.koltuk)) return;
    if (!K.oyDenetle(this.g, p.koltuk, m.hedef)) return;
    this.oylar.set(p.koltuk, m.hedef); this.kontrol(); this.yayinla();
  }
  can(p) { if (this.faz === 'tartisma' && p.koltuk != null && K.canCal(this.g, p.koltuk)) { this.gec('surgun', null); this.yayinla(); } }

  // ---------- zaman
  // Seçim yapması beklenen koltuklar
  beklenen() {
    if (this.faz === 'rol') return this.g.o.map((p) => p.id);
    if (this.faz === 'gece') return this.g.o.filter((p) => p.yas).map((p) => p.id);
    if (this.faz === 'oylama') return this.g.o.filter((p) => K.oyVerebilir(this.g, p.id)).map((p) => p.id);
    return [];
  }
  verenler() { return this.faz === 'rol' ? this.hazir : this.faz === 'oylama' ? this.oylar : this.bolum === 1 ? this.s1 : this.s2; }
  // Saniyede iki kez ve her seçimden sonra çağrılır. Aşama değiştiyse true döner.
  kontrol() {
    const t = this.simdi();
    if (this.faz === 'lobi') {
      this.oyuncular.filter((p) => !p.bag && t - p.kopma > SURE.lobiKopuk).forEach((p) => this.cikar(p.no));
      return false;
    }
    if (!['rol', 'gece', 'oylama', 'tartisma'].includes(this.faz)) return false;
    let tamam = this.bitis != null && t >= this.bitis;
    if (!tamam && this.faz !== 'tartisma') {
      const v = this.verenler();
      const koltukta = new Map(this.oyuncular.filter((p) => p.koltuk != null).map((p) => [p.koltuk, p]));
      const eksik = this.beklenen().filter((k) => { if (v.has(k)) return false; const p = koltukta.get(k); return p.bag || t - p.kopma < SURE.kopuk; });
      tamam = !eksik.length && (this.faz !== 'gece' || t - this.basladi >= SURE.enAzGece);
    }
    if (!tamam) return false;
    const f = this.faz;
    if (f === 'rol') this.geceyeGec(); else if (f === 'gece') this.bolumKapat(); else if (f === 'oylama') this.oylamaKapat(); else this.oylamayaGec();
    return true;
  }
  vur() { if (this.kontrol()) this.yayinla(); }

  // ---------- görünümler
  ortak() {
    const g = this.g, f = this.faz;
    const v = { faz: f, tur: g ? g.tur : 0, bitisNo: this.bitisNo, kod: this.kod };
    if (!g) return v;
    const kart = (i) => ({ id: i, ad: g.o[i].ad, rol: g.o[i].rol });
    v.yasayan = K.yasayanlar(g).length;
    if (f === 'gece') v.bolum = this.bolum;
    if (f === 'safak') v.sabah = { olen: g.sabah.olen.map(kart), kurtulan: g.sabah.kurtulan };
    if (f === 'tartisma') { v.sus = g.sus; v.titrek = g.titrek; }
    if (f === 'surgun') v.surgun = { giden: g.oylama.giden.map(kart), can: g.oylama.can, soytari: g.oylama.giden.filter((i) => g.soytari.includes(i)), enCok: g.oylama.sira.slice(0, 3).map((i) => ({ ad: g.o[i].ad, s: g.oylama.say[i] })) };
    if (f !== 'lobi') v.bitti = f === 'son' || f === 'safak' || f === 'surgun' ? g.bitti : null;
    return v;
  }
  perdeGorunum() {
    const g = this.g, f = this.faz, v = this.ortak();
    v.ayar = this.ayar;
    if (!g) { v.oyuncular = this.oyuncular.map((p) => ({ no: p.no, ad: p.ad, yas: true, bagli: !!p.bag })); return v; }
    const bagli = new Set(this.oyuncular.filter((p) => p.bag).map((p) => p.koltuk));
    // Rol yalnızca ölülerde ve oyun bittiğinde gider
    v.oyuncular = g.o.map((p) => ({ no: p.id, ad: p.ad, yas: p.yas, bagli: bagli.has(p.id), ...(f === 'son' ? { rol: p.rol } : {}) }));
    const say = {}; g.o.forEach((p) => { say[p.ilk] = (say[p.ilk] || 0) + 1; });
    v.dagilim = say;
    if (['rol', 'gece', 'oylama'].includes(f)) { const b = this.beklenen(), s = this.verenler(); v.karar = b.filter((k) => s.has(k)).length; v.kararTop = b.length; }
    if (f === 'acma') v.oylama = { oylar: g.oylama.oylar, surgun: g.oylama.surgun };
    if (f === 'son') v.soytari = g.soytari.map((i) => g.o[i].ad);
    return v;
  }
  oyuncuGorunum(p) {
    const g = this.g, f = this.faz, v = this.ortak(), ad = (i) => ({ id: i, ad: g.o[i].ad });
    v.ad = p.ad; v.kisi = this.oyuncular.length;
    if (!g || p.koltuk == null) return v;
    const me = g.o[p.koltuk];
    v.ben = { id: me.id, rol: me.rol, yas: me.yas };
    if (K.vampMi(me)) v.ben.ekip = g.o.filter((x) => x.id !== me.id && K.vampMi(x)).map((x) => ({ ad: x.ad, yas: x.yas }));
    if (f === 'rol') v.hazir = this.hazir.has(me.id);
    if (f === 'gece') {
      const s = this.bolum === 1 ? this.s1 : this.s2, q = K.gorev(g, me.id, this.bolum);
      v.secti = s.has(me.id) || !q;
      if (q) {
        v.gorev = { soru: q.soru, alt: q.alt, kac: q.kac, istege: !!q.istege, adaylar: q.adaylar.map(ad) };
        if (q.cadi) v.gorev.cadi = { sifa: q.cadi.sifa.map(ad), zehir: q.cadi.zehir.map(ad) };
        // Vampirler birbirinin ısırma seçimini canlı görür
        if (q.ekip) v.gorev.ekip = q.ekip.map((i) => { const x = this.s1.get(i), isirir = K.isiranlar(g).some((y) => y.id === i); return { ad: g.o[i].ad, secim: x && isirir ? g.o[x.hedef[0]]?.ad ?? null : null }; });
      }
    }
    if (f === 'safak') v.mesaj = g.sabah.mesaj[me.id] || [];
    if (f === 'tartisma') { v.susAd = g.sus.map((i) => g.o[i].ad); v.titrekAd = g.titrek == null ? null : g.o[g.titrek].ad; v.can = me.yas && me.rol === 'canci' && me.hak; }
    if (f === 'oylama') { v.hak = K.oyVerebilir(g, me.id); v.mezardan = v.hak && !me.yas; v.verdi = this.oylar.has(me.id); v.adaylar = v.hak ? g.o.filter((x) => x.yas && x.id !== me.id).map((x) => ad(x.id)) : []; }
    if (f === 'son') v.kazandim = K.kazandiMi(g, me.id);
    return v;
  }
  yayinla() {
    this.sonHareket = this.simdi();
    const yolla = (bag, o) => {
      const j = JSON.stringify(o);
      if (bag.sonGorunum === j) return; // değişmeyen ekrana tekrar gönderme
      bag.sonGorunum = j;
      this.gonder(bag, { t: 'durum', o, kalan: this.bitis == null ? null : Math.max(0, this.bitis - this.simdi()) });
    };
    if (this.perde) yolla(this.perde, this.perdeGorunum());
    this.oyuncular.forEach((p) => p.bag && yolla(p.bag, this.oyuncuGorunum(p)));
  }
}
