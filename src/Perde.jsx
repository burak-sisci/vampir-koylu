// Perde: projeksiyona yansıyan büyük ekran. Oyunu yönetmez; sunucudan gelen durumu gösterir
// ve yöneticinin düğmelerini sunucuya iletir.
import { Component } from 'react';
import { ROLLER, ROL, SABIT, kural, yerlestir, enAz, vampirSayisi, vampirTavan, vampirEtkin } from '../ortak/roller.js';
import { SINIR, VARSAYILAN, kadroBul, rolListesi } from '../ortak/ayar.js';
import { EVPIX } from './cizim.js';
import { sesKur, sesDeger } from './ses.js';
import { Baglanti, kayit, dakika } from './baglanti.js';
import PerdeGorunum from './PerdeGorunum.jsx';
import './stil/perde.css';

const KAYIT = 'vk-perde',
  AYAR = 'vk-ayar';
const RENKLER = ['#FF4558', '#FFD23F', '#4FE3E8', '#B6F03C', '#D06BFF'];
const px = (v) => Math.round(v) + 'px';
const evet = (b) => (b ? 'true' : 'false');

const SON = {
  vampir: ['Vampirler kazandı', 'Kasabada ısırılacak kimse kalmadı sayılır.', '#FF6470', ['kont', 'vampir', 'yarasa']],
  kasaba: ['Kasaba kazandı', 'Son vampir de gitti. Bu gece pencereler açık uyunacak.', '#FFD23F', ['kahin', 'koylu', 'doktor']],
  kurt: ['Kurt Adam kazandı', 'Vampirlerle uğraşırken ulumayı kimse duymadı.', '#E5B79D', ['kurt']],
  kimse: ['Kimse kalmadı', 'Kasaba boş. Şatonun ışığı hâlâ yanıyor.', '#CFC4F2', ['mezarci']],
};
const GECIT = ROLLER.concat(ROLLER).map((r, i) => ({ ...r, gec: (i % 17) * -0.13 + 's' }));
const YARASALAR = [
  ['130px', '15s', '-2s', '72px'],
  ['300px', '19s', '-9s', '48px'],
  ['210px', '12s', '-5s', '60px'],
  ['60px', '23s', '-15s', '40px'],
  ['420px', '17s', '-12s', '54px'],
].map((a) => ({ top: a[0], sure: a[1], gec: a[2], w: a[3] }));
const KONFETI = Array.from({ length: 26 }, (_, i) => ({
  x: ((i * 61) % 100) + '%',
  c: RENKLER[i % 5],
  g: -((i * 0.37) % 4) + 's',
  s: 3.2 + (i % 5) * 0.5 + 's',
}));

export default class Perde extends Component {
  ses = sesKur('vk-ses');
  state = {
    ekran: 'acilis', // acilis | ayar | oda
    o: null, // sunucudan gelen oda durumu
    bitis: null,
    kalan: null, // geri sayım
    tik: 0,
    ov: 0,
    gecis: 0,
    oto: false,
    sirlar: false,
    ayar: { ...VARSAYILAN, ...(kayit.al(AYAR) || {}) },
    beklenen: 12,
    bakilan: null,
    hata: '',
    kopuk: false,
    eminMi: false,
    olcek: 1,
  };

  componentDidMount() {
    this.olcekle = () => this.setState({ olcek: Math.min(innerWidth / 1600, innerHeight / 900) });
    this.olcekle();
    addEventListener('resize', this.olcekle);
    this.ses.bagla();
    this.muzik('acilis');
    this.bag = new Baglanti({
      acilinca: () => {
        const k = kayit.al(KAYIT);
        if (k) this.bag.yolla({ t: 'perde', ...k });
      },
      mesaj: (m) => this.mesaj(m),
      durum: (b) => this.setState({ kopuk: !b }),
    });
    this.zaman = setInterval(() => this.vur(), 500);
    this.sayac = setInterval(() => this.geriSay(), 200);
  }
  componentWillUnmount() {
    removeEventListener('resize', this.olcekle);
    clearInterval(this.zaman);
    clearInterval(this.sayac);
    clearTimeout(this.hataSil);
    this.bag.kapat();
    this.ses.bitir();
  }

  // ---------- sunucudan gelenler
  mesaj(m) {
    if (m.t === 'perde') {
      kayit.yaz(KAYIT, { kod: m.kod, jeton: m.jeton });
      this.setState({ ekran: 'oda' });
    } else if (m.t === 'durum') this.durum(m.o, m.kalan);
    else if (m.t === 'hata') {
      this.setState({ hata: m.yazi });
      clearTimeout(this.hataSil);
      this.hataSil = setTimeout(() => this.setState({ hata: '' }), 6000);
    } else if (m.t === 'yok' || m.t === 'kapandi') {
      kayit.yaz(KAYIT, null);
      this.gec('acilis', { o: null, ...(m.neden ? { hata: m.neden } : {}) });
      if (m.neden) {
        clearTimeout(this.hataSil);
        this.hataSil = setTimeout(() => this.setState({ hata: '' }), 15000);
      }
    } else if (m.t === 'baska') {
      this.bag.kapat();
      this.setState({ hata: 'Bu oda başka bir pencerede açıldı.' });
    }
  }
  durum(o, kalan) {
    const e = this.state.o,
      yeniFaz = !e || e.faz !== o.faz || e.tur !== o.tur;
    const ek = { o, bitis: kalan == null ? null : performance.now() + kalan, kalan: kalan == null ? null : Math.ceil(kalan / 1000) };
    if (!e) {
      ek.ekran = 'oda';
      ek.ayar = o.ayar;
    }
    if (yeniFaz) {
      Object.assign(ek, { tik: 0, ov: 0, sirlar: false, gecis: 1 - this.state.gecis });
      this.muzik(o.faz, o);
      if (e) this.sahneSesi(o);
    } else if (o.faz === 'lobi' && o.oyuncular.length > e.oyuncular.length) this.ses.efekt('ev', o.oyuncular.length);
    else if (o.bolum !== e.bolum) {
      ek.tik = 0;
      this.ses.efekt('adim');
    }
    this.setState(ek);
  }

  // ---------- ses
  // Tartışmada müzik kısılır ki insanlar birbirini duysun
  muzik(f, o) {
    const p =
      {
        acilis: 'kasaba',
        ayar: 'kasaba',
        lobi: 'kasaba',
        rol: 'gece',
        gece: 'gece',
        safak: 'gun',
        tartisma: 'gun',
        oylama: 'oylama',
        acma: 'oylama',
        surgun: 'gun',
      }[f] || (o?.bitti === 'kasaba' ? 'kasaba' : 'gece');
    this.ses.cal(p, f === 'tartisma' ? 0.4 : f === 'safak' || f === 'surgun' ? 0.55 : 1);
  }
  sahneSesi(o) {
    const S = this.ses,
      f = o.faz,
      kartlar = (l) => l.forEach((_, i) => S.efekt('kart', i, 1.25 + i * 0.45));
    if (f === 'lobi' || f === 'rol' || f === 'acma') S.efekt('gecis');
    if (f === 'gece') S.efekt('uluma');
    if (f === 'safak') {
      if (o.sabah.olen.length) {
        S.efekt('olum');
        kartlar(o.sabah.olen);
      } else S.efekt('horoz');
    }
    if (f === 'tartisma') S.efekt('gong');
    if (f === 'oylama') S.efekt('tamtam');
    if (f === 'surgun') {
      if (o.surgun.can) S.efekt('can');
      else if (o.surgun.giden.length) {
        S.efekt('kapi');
        kartlar(o.surgun.giden);
      } else S.efekt('bos');
    }
    if (f === 'son') S.efekt(o.bitti === 'kasaba' ? 'zafer' : 'yenilgi');
  }

  // ---------- zaman
  geriSay() {
    const { bitis, kalan, o } = this.state;
    if (bitis == null) return;
    const k = Math.max(0, Math.ceil((bitis - performance.now()) / 1000));
    if (k === kalan) return;
    if ((o.faz === 'tartisma' || o.faz === 'oylama') && k <= 10 && k > 0) this.ses.efekt('bip', k > 3 ? 1 : 0);
    this.setState({ kalan: k });
  }
  vur() {
    const { o, ekran, oto } = this.state;
    if (!o || ekran !== 'oda' || o.faz === 'lobi') return;
    const t = this.state.tik + 1;
    if (o.faz === 'gece') {
      if (this.adim(t) !== this.adim(t - 1)) this.ses.efekt('adim');
      this.setState({ tik: t });
      return;
    }
    if (o.faz === 'acma') {
      const top = o.oylama.oylar.length;
      if (this.state.ov < top) {
        this.ses.efekt('oy', this.state.ov / top);
        this.setState((s) => ({ tik: 0, ov: Math.min(top, s.ov + Math.max(1, Math.ceil(top / 16))) }));
        return;
      }
      if (oto && t > 5) this.ilerle();
      else if (oto) this.setState({ tik: t });
      return;
    }
    // Otomatik kipte yalnızca bekleyen ekranlar geçilir; tartışma ve oylama kendi süresinde biter
    if (oto && (o.faz === 'safak' || o.faz === 'surgun')) {
      const kart = (o.sabah?.olen || o.surgun?.giden || []).length;
      if (t > 14 + kart) this.ilerle();
      else this.setState({ tik: t });
    }
  }
  adimlar() {
    const { o } = this.state,
      v = (r) => o.dagilim[r];
    if (o.bolum === 2) return ['En son cadı uyandı. Kazanı fokurduyor. Herkes bir kez daha seçsin.'];
    const l = ['Kasaba uyuyor. Telefonunu eline al, kimseye gösterme ve birini seç.', 'Şatonun kapısı gıcırdadı. Vampirler avını seçiyor.'];
    if (v('yarasa')) l.push('Bir kanat sesi. Yarasa birinin penceresine kondu.');
    if (v('ozan')) l.push('Uzaktan bir ninni geliyor. Birinin göz kapakları ağırlaştı.');
    if (v('kahin')) l.push('Kâhin küresini parlatıyor. Bir yüz belirmeye başladı.');
    if (v('doktor')) l.push('Doktor çantasını aldı, yola çıktı.');
    if (v('kurt') && o.tur % 2 === 0) l.push('Dolunay çıktı. Bu uluma köpek sesi değil.');
    l.push('Seçmeyenler kaldı. Telefonuna bak.');
    return l;
  }
  adim(t) {
    return Math.min(this.adimlar().length - 1, Math.floor(t / 8));
  }

  // ---------- yöneticinin düğmeleri
  gec(ekran, ek) {
    this.muzik(ekran === 'oda' ? 'lobi' : ekran);
    this.ses.efekt('gecis');
    this.setState((s) => ({ ekran, gecis: 1 - s.gecis, eminMi: false, ...(ek || {}) }));
  }
  ilerle() {
    const { o } = this.state;
    if (o.faz === 'lobi') this.bag.yolla({ t: 'basla' });
    else this.bag.yolla({ t: 'ilerle', faz: o.faz, tur: o.tur, bolum: o.bolum });
  }
  odaAc() {
    const { ayar, o } = this.state;
    this.ses.uyan();
    kayit.yaz(AYAR, ayar);
    if (o) {
      this.bag.yolla({ t: 'ayar', ayar });
      this.gec('oda');
    } else if (!this.bag.yolla({ t: 'kur', ayar })) this.setState({ hata: 'Sunucuya bağlanılamadı. Birkaç saniye sonra yeniden dene.' });
  }
  ayarYaz(ek) {
    this.setState((s) => ({ ayar: { ...s.ayar, ...ek } }));
  }
  karakterDegis(id, n) {
    const k = kadroBul(this.state.ayar, n),
      acik = k.includes(id);
    this.ses.uyan();
    this.ses.efekt(acik ? 'bos' : 'sec');
    this.ayarYaz({ secili: acik ? k.filter((x) => x !== id) : k.concat(id) });
    this.setState({ bakilan: id });
  }

  // Ayar ekranı, lobi özeti ve uyarılar
  ayarDeger(a, n) {
    const roller = rolListesi(a, n),
      say = {};
    roller.forEach((r) => {
      say[r] = (say[r] || 0) + 1;
    });
    const kadro = kadroBul(a, n),
      genis = a.tip === 'genis',
      elle = genis && !!a.secili;
    const oneri = vampirSayisi(n),
      tavan = vampirTavan(n),
      vSayi = vampirEtkin(n, a.vsay),
      fark = vSayi - oneri;
    const disari = elle ? kadro.filter((r) => ROL[r].takim !== 'vampir' && r !== 'koylu' && !say[r]).map((r) => ROL[r].ad) : [];
    // Kont ve Yarasa Terbiyecisi vampir sayısından yer alır
    const ozelV = genis ? ['kont', 'yarasa'].filter((r) => kadro.includes(r)) : [],
      vDisari = ozelV.filter((r) => !say[r]).map((r) => ROL[r].ad);
    const vUyari = vDisari.length ? vDisari.join(' ve ') + ' oyuna giremiyor. Bunun için en az ' + (ozelV.length + 1) + ' vampir gerekir.' : '';
    const uyari = disari.length
      ? n +
        ' kişide yer kalmayanlar: ' +
        disari.join(', ') +
        '. Seçtiğin kadro en az ' +
        enAz(kadro, a.vsay) +
        ' kişi ister.' +
        (vUyari ? ' ' + vUyari : '')
      : vUyari ||
        (!['kahin', 'aynaci', 'sarimsakci'].some((r) => kadro.includes(r))
          ? 'Bilgi toplayan karakter kalmadı. Kasaba vampirleri yalnızca konuşarak bulacak.'
          : '');
    const ozet =
      (genis ? 'Genişletilmiş' : 'Klasik') + ' oyun, ' + vSayi + ' vampir. Tartışma ' + dakika(a.tsure) + ', oylama ' + dakika(a.osure) + '.';
    return { say, kadro, genis, elle, oneri, tavan, vSayi, fark, disari, uyari, ozet };
  }
  ayarEkrani() {
    const s = this.state,
      a = s.ayar,
      katilan = s.o?.oyuncular.length || 0,
      n = Math.max(5, katilan >= 5 ? katilan : s.beklenen);
    const d = this.ayarDeger(a, n),
      bk = s.bakilan && ROL[s.bakilan];
    const olcu = (ad, v, [min, max], adim, yaz, koy) => {
      const yap = (x) => {
        if (!Number.isFinite(x)) return;
        x = Math.max(min, Math.min(max, x));
        if (x === v) return;
        this.ses.uyan();
        this.ses.efekt('ev', ((x - min) / Math.max(1, max - min)) * 40);
        koy(x);
      };
      return {
        ad,
        v,
        min,
        max,
        adim,
        deger: yaz(v),
        eksiAd: ad + ': azalt',
        artiAd: ad + ': artır',
        eksi: () => yap(v - adim),
        arti: () => yap(v + adim),
        degis: (e) => yap(parseInt(e.target.value, 10)),
      };
    };
    const kisi =
      katilan >= 5
        ? []
        : [
            olcu(
              'Beklenen kişi',
              n,
              SINIR.kisi,
              1,
              (v) => v,
              (x) => this.setState({ beklenen: x }),
            ),
          ];
    const tipYap = (tip) => () => {
      this.ses.uyan();
      this.ses.efekt('sec');
      this.ayarYaz({ tip });
    };
    return {
      ozet: d.ozet,
      elle: d.elle,
      uyari: d.uyari,
      klasik: !d.genis,
      genis: d.genis,
      klasikP: evet(!d.genis),
      genisP: evet(d.genis),
      tipYazi: d.genis
        ? 'On yedi karakter. Hangilerinin oyuna gireceğini sen seçersin.'
        : 'Bilinen altı karakter. İlk kez oynayanlar için en kolayı.',
      kadroYazi: !d.genis
        ? '6 karakter'
        : d.elle
          ? d.kadro.length + ' / ' + ROLLER.length + ' açık'
          : n + ' kişi için önerilen: ' + d.kadro.length + ' / ' + ROLLER.length,
      klasikKadro: ROLLER.filter((r) => !r.yeni),
      secmeler: ROLLER.map((r) => {
        const acik = d.kadro.includes(r.id),
          sabit = SABIT.includes(r.id);
        return {
          ...r,
          p: evet(acik),
          sabit,
          durum: r.id === 'koylu' ? 'kalan yer' : sabit ? 'hep var' : acik ? 'açık' : 'kapalı',
          etiket: r.ad + ', ' + r.takimAd + '. ' + r.guc,
          degis: () => this.karakterDegis(r.id, n),
          bak: () => {
            if (this.state.bakilan !== r.id) this.setState({ bakilan: r.id });
          },
        };
      }),
      bakYazi: bk ? bk.ad + ': ' + bk.guc : 'Açmak ya da kapatmak için karaktere bas. Vampir her oyunda vardır, boş kalan yerleri Köylüler doldurur.',
      olculer: [
        olcu('Tartışma süresi', a.tsure, SINIR.tsure, 15, dakika, (x) => this.ayarYaz({ tsure: x })),
        olcu('Oylama süresi', a.osure, SINIR.osure, 5, dakika, (x) => this.ayarYaz({ osure: x })),
        ...kisi,
        olcu(
          'Vampir sayısı',
          d.vSayi,
          [1, d.tavan],
          1,
          (v) => v,
          (x) => this.ayarYaz({ vsay: x }),
        ),
      ],
      vNot: d.fark ? 'Önerilen: ' + d.oneri + '. Seçimin ' + (d.fark > 0 ? 'fazla.' : 'az.') : n + ' kişi için önerilen sayı bu.',
      vNotRenk: d.fark ? 'var(--ikinci)' : 'var(--soluk)',
      vUygulaVar: d.fark !== 0,
      vUygula: () => {
        this.ses.efekt('gecis');
        this.ayarYaz({ vsay: null });
      },
      klasikYap: tipYap('klasik'),
      genisYap: tipYap('genis'),
      onerilen: () => {
        this.ses.efekt('gecis');
        this.ayarYaz({ secili: null });
      },
      odaAc: () => this.odaAc(),
      odaAcYazi: s.o ? 'Kaydet ve dön' : 'Odayı aç',
      geriYazi: !s.o ? 'Geri' : s.eminMi ? 'Emin misin?' : 'Odayı kapat',
      ayarGeri: () => {
        if (!s.o) this.gec('acilis');
        else if (s.eminMi) this.bag.yolla({ t: 'kapat' });
        else this.setState({ eminMi: true });
      },
    };
  }

  // Odanın içi: lobiden sona kadar bütün sahneler
  odaEkrani() {
    const s = this.state,
      o = s.o,
      f = o.faz,
      kisi = o.oyuncular,
      n = kisi.length;
    const yer = yerlestir(n),
      k = kural(o.yasayan ?? Math.max(5, n)),
      ad = (i) => kisi[i].ad,
      adlar = (l) => l.map(ad).join(', ');

    const oylar = f === 'acma' ? o.oylama.oylar : [],
      say = {};
    oylar.slice(0, s.ov).forEach((x) => {
      say[x.hedef] = (say[x.hedef] || 0) + x.agirlik;
    });
    const bittiSay = f === 'acma' && s.ov >= oylar.length;
    const sira = Object.keys(say)
        .map(Number)
        .sort((a, b) => say[b] - say[a]),
      enCok = sira.length ? say[sira[0]] : 1;
    const adimNo = f === 'gece' ? this.adim(s.tik) : 0;

    const w = Math.max(yer.b, 108);
    const evler = yer.p.map(([x, y], i) => {
      const p = kisi[i],
        oy = say[i] || 0,
        sn = [p.yas ? '' : 'olu'];
      if (!p.bagli) sn.push('kopuk');
      if (f === 'gece' && p.yas && i % 4 === (adimNo + 1) % 4) sn.push('avda');
      if (f === 'tartisma' && o.titrek === i) sn.push('titrek');
      if (bittiSay && o.oylama.surgun.includes(i)) sn.push('onde');
      return {
        no: p.no,
        ad: p.ad,
        sinif: sn.join(' '),
        x: px(x - w / 2),
        y: px(y - (yer.b + 26) / 2),
        w: px(w),
        b: px(yer.b),
        gec: '0s',
        p: EVPIX[(p.no * 7) % 15],
        duman: n <= 16 && p.yas && f !== 'gece',
        oyVar: oy > 0,
        oy,
        oyS: 'v' + (oy % 2),
        sus: f === 'tartisma' && o.sus.includes(i),
        rozet: f === 'son' && s.sirlar,
        r: p.rol && ROL[p.rol],
        rb: px(Math.max(36, yer.b * 0.5)),
        atVar: f === 'lobi',
        at: () => this.bag.yolla({ t: 'at', no: p.no }),
      };
    });

    const lobi = f === 'lobi' ? this.ayarDeger(o.ayar, Math.max(5, n)) : null,
      sayac = lobi ? lobi.say : o.dagilim;
    const liste = f === 'safak' ? o.sabah.olen : f === 'surgun' ? o.surgun.giden : [],
      cok = liste.length > 7,
      orta = liste.length > 3;
    let baslik = '',
      dugme = '',
      anlatici = '',
      kartBaslik = '',
      kartAlt = '',
      son = null;
    const tur = o.tur;
    if (f === 'lobi') {
      baslik = 'Kasaba toplanıyor';
      dugme = n < 5 ? 'En az 5 kişi' : 'Geceyi başlat';
      anlatici = 'Telefonundan ' + location.host + ' adresine gir ve ' + o.kod + ' kodunu yaz. Her oyuncuya bir ev düşer.';
    }
    if (f === 'rol') {
      baslik = 'Roller dağıtıldı';
      dugme = 'Geceye geç';
      anlatici = 'Rolün telefonuna geldi. Düğmeye basılı tutup bak, kimseye gösterme, sonra hazır olduğunu söyle.';
    }
    if (f === 'gece') {
      baslik = tur + '. gece';
      dugme = 'Beklemeden geç';
      anlatici = this.adimlar()[adimNo];
    }
    if (f === 'safak') {
      baslik = tur + '. sabah';
      dugme = o.bitti ? 'Sonucu gör' : 'Tartışmayı aç';
      kartBaslik = liste.length ? (liste.length === 1 ? 'Bir ev karanlık kaldı' : liste.length + ' ev karanlık kaldı') : 'Bu sabah herkes uyandı';
      kartAlt = o.sabah.kurtulan
        ? 'Gece birinin kapısı çalındı ama içeri giren olmadı.'
        : liste.length
          ? 'Ölenler artık konuşamaz. Hayalet olarak telefonlarından oyuna devam ederler.'
          : 'Kimse ölmedi. Nedenini bilen biri aranızda olabilir.';
      anlatici = liste.length ? 'Horoz öttü. Bazı pencereler bu sabah açılmadı.' : 'Horoz öttü ve bütün pencereler aydınlandı.';
    }
    if (f === 'tartisma') {
      baslik = tur + '. gün: tartışma';
      dugme = 'Oylamaya geç';
      anlatici = 'Konuşun. Kim susuyor, kim fazla konuşuyor? Süre bitince herkes telefonundan oy verecek.';
    }
    if (f === 'oylama') {
      baslik = tur + '. gün: oylama';
      dugme = 'Oylamayı bitir';
      anlatici = 'Telefonundan oyunu ver. Herkes verince ya da süre dolunca oylar açılacak.';
    }
    if (f === 'acma') {
      baslik = tur + '. gün: oylama';
      dugme = bittiSay ? 'Kararı açıkla' : 'Sayılıyor';
      anlatici = !bittiSay
        ? 'Oylar tek tek evlerin üzerine düşüyor.'
        : o.oylama.surgun.length
          ? 'Kasaba kararını verdi: ' + adlar(o.oylama.surgun) + '.'
          : oylar.length
            ? 'Oylar eşit. Kimse kapının önüne konmuyor.'
            : 'Kimse oy vermedi.';
    }
    if (f === 'surgun') {
      baslik = tur + '. gün: sürgün';
      dugme = o.bitti ? 'Sonucu gör' : 'Geceye geç';
      kartBaslik = liste.length
        ? liste.length === 1
          ? 'Kasabadan sürüldü'
          : liste.length + ' kişi kasabadan gitti'
        : o.surgun.can
          ? 'Çan çaldı, sürgün iptal'
          : 'Bugün kimse sürülmedi';
      const vs = liste.filter((x) => ROL[x.rol].takim === 'vampir').length;
      kartAlt = o.surgun.soytari.length
        ? 'Soytarı tam da bunu istiyordu. O kazandı, sizin oyununuz sürüyor.'
        : liste.length
          ? vs
            ? 'Gidenler arasında ' + (vs === 1 ? 'bir vampir' : vs + ' vampir') + ' vardı.'
            : 'Gidenlerin hiçbiri vampir değildi.'
          : 'Vampirler bir gece daha kazandı.';
      anlatici = o.bitti ? 'Meydanda kimse konuşmuyor. Her şey ortaya çıktı.' : 'Güneş batıyor. Evinize dönün ve kapıları kilitleyin.';
    }
    if (f === 'son') {
      son = SON[o.bitti];
      baslik = 'Oyun bitti';
      dugme = 'Yeni oyun';
      anlatici = s.sirlar ? 'Herkes kim olduğunu saklamayı bıraktı.' : son[1];
    }
    const gece = f === 'gece' || f === 'rol';
    return {
      kod: o.kod,
      kodSinif: f === 'lobi' ? 'b1' : 'b2',
      baslik,
      dugme,
      anlatici,
      yaziNo: (s.gecis + adimNo + (o.bolum || 0)) % 2,
      lobi: f === 'lobi',
      oyunda: f !== 'lobi',
      gece,
      tartisma: f === 'tartisma',
      oylama: f === 'oylama' || f === 'acma',
      son: f === 'son',
      panelVar: ['lobi', 'rol', 'gece', 'tartisma', 'oylama', 'acma'].includes(f) || (f === 'son' && s.sirlar),
      kartlarVar: f === 'safak' || f === 'surgun',
      sonUst: f === 'son' && !s.sirlar,
      dMezra: yer.d.id === 'mezra',
      dMeydan: yer.d.id === 'meydan',
      dYol: yer.d.id === 'yol',
      dSur: yer.d.id === 'sur',
      evler,
      n,
      duzenAd: yer.d.ad,
      dagilim: ROLLER.filter((r) => sayac[r.id]).map((r) => ({ r, s: sayac[r.id] })),
      kisiYazi: n < 5 ? (n ? 'kişi geldi, en az 5 gerekir' : 'kişi. Kapı açık, gelen yok') : 'kişi geldi',
      ozetLobi: lobi && lobi.ozet + (lobi.fark ? ' ' + Math.max(5, n) + ' kişi için önerilen: ' + lobi.oneri + ' vampir.' : ''),
      kuralYazi: lobi?.disari.length
        ? 'Yer kalmadı: ' +
          (lobi.disari.length > 3
            ? lobi.disari.slice(0, 2).join(', ') + ' ve ' + (lobi.disari.length - 2) + ' karakter daha'
            : lobi.disari.join(', ')) +
          '.'
        : 'Gecede en çok ' + k.av + ' kurban, günde en çok ' + k.surgun + ' sürgün.',
      kuralRenk: lobi?.disari.length ? 'var(--ikinci)' : 'var(--soluk)',
      oyKurali:
        k.surgun === 1
          ? 'En çok oyu alan bir kişi sürülür. Eşitlikte kimse gitmez.'
          : 'En çok oyu alan ' + k.surgun + ' kişi sürülür. Sınırda eşit kalanlar gitmez.',
      karar: o.karar,
      kararTop: o.kararTop,
      kararYazi: f === 'rol' ? 'kişi rolüne baktı ve hazır.' : 'kişi seçimini yaptı.',
      geceSure: dakika(s.kalan || 0),
      geceNot:
        f === 'rol'
          ? 'Rolünü gören herkes "Hazırım" desin. Herkes hazır olunca gece kendiliğinden başlar.'
          : 'Bu gece herkes birini seçiyor, gücü olmayanlar bile. Kimin ekrana dokunduğuna bakarak rol tahmin edemezsin.',
      kupler: Array.from({ length: o.kararTop || 0 }, (_, i) => (i < o.karar ? 'd' : 'b')),
      sure: dakika(s.kalan || 0),
      sureRenk: s.kalan <= 10 ? 'var(--ana)' : 'var(--metin)',
      yasayan: o.yasayan,
      susVar: f === 'tartisma' && o.sus.length > 0,
      susAd: f === 'tartisma' ? adlar(o.sus) : '',
      titrekVar: f === 'tartisma' && o.titrek != null,
      titrekAd: f === 'tartisma' && o.titrek != null ? ad(o.titrek) : '',
      oyVerme: f === 'oylama',
      oyAcma: f === 'acma',
      oyk: dakika(s.kalan || 0),
      oykRenk: s.kalan <= 10 ? 'var(--ana)' : 'var(--metin)',
      verilen: o.karar,
      ovT: f === 'oylama' ? o.kararTop : oylar.length,
      ovY: s.ov,
      oyKup: Array.from({ length: o.kararTop || 0 }, (_, i) => (i < o.karar ? 'd' : 'b')),
      onde: sira.slice(0, 6).map((i, j) => ({ ad: ad(i), s: say[i], w: Math.round((say[i] / enCok) * 100) + '%', c: RENKLER[j % 5] })),
      kartlar: liste.map((x, i) => ({
        ad: x.ad,
        r: ROL[x.rol],
        gec: 0.5 + i * 0.45 + 's',
        w: orta ? '184px' : '250px',
        h: cok ? '226px' : orta ? '270px' : '340px',
        k: cok ? '84px' : orta ? '112px' : '160px',
      })),
      kartBaslik,
      kartAlt,
      sonBaslik: son?.[0],
      sonRenk: son?.[2],
      kazananlar: son ? son[3].map((r, i) => ({ ...ROL[r], gec: i * -0.3 + 's' })) : [],
      konfeti: KONFETI,
      sonYazi:
        son &&
        son[1] + ' Oyun ' + tur + ' gece sürdü.' + (o.soytari.length ? ' Soytarı ' + o.soytari.join(' ve ') + ' da kendi oyununu kazandı.' : ''),
      bekle: (f === 'acma' && !bittiSay) || (f === 'lobi' && n < 5) || s.kopuk,
      oto: evet(s.oto),
      otoYazi: s.oto ? 'Otomatik açık' : 'Otomatik kapalı',
      ilerle: () => {
        this.ses.uyan();
        this.ses.efekt('tik');
        this.ilerle();
      },
      otoDegis: () => {
        this.ses.uyan();
        this.ses.efekt('tik');
        this.setState({ oto: !s.oto, tik: f === 'gece' ? s.tik : 0 });
      },
      ayaraDon: () => {
        this.setState({ ayar: o.ayar });
        this.gec('ayar');
      },
      sureEkle: () => {
        this.ses.efekt('tik');
        this.bag.yolla({ t: 'sure', ek: 30 });
      },
      sirlar: () => {
        this.ses.efekt('gecis');
        this.setState({ sirlar: true });
      },
    };
  }

  render() {
    const s = this.state,
      f = s.ekran === 'oda' && s.o ? s.o.faz : s.ekran === 'oda' ? 'acilis' : s.ekran;
    const acik = f === 'acilis' || f === 'ayar';
    const sahne =
      acik || f === 'gece' || f === 'rol' || (f === 'son' && s.o.bitti !== 'kasaba') ? 'gece' : f === 'lobi' || f === 'safak' ? 'safak' : 'gun';
    const v = {
      ...sesDeger(this),
      sahne,
      kamera: acik ? 'acik' : 'koyde',
      gecis: s.gecis,
      acilis: f === 'acilis',
      ayar: f === 'ayar',
      koyde: !acik,
      yarasalar: YARASALAR,
      gecit: GECIT,
      yolRenk: sahne === 'gun' ? '#D9BE86' : sahne === 'safak' ? '#8F7B86' : '#3F5568',
      bildiri: s.hata || (s.kopuk ? 'Bağlantı koptu, yeniden bağlanılıyor.' : ''),
      odaKur: () => {
        this.ses.uyan();
        this.gec('ayar');
      },
      ...(f === 'ayar' ? this.ayarEkrani() : acik ? {} : this.odaEkrani()),
    };
    return (
      <div className="cerceve">
        <div style={{ width: 1600, height: 900, flex: 'none', transform: `scale(${s.olcek})` }}>
          <PerdeGorunum v={v} />
        </div>
      </div>
    );
  }
}
