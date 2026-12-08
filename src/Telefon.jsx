// Telefon: her oyuncunun gizli ekranı. Ne görüneceğine sunucu karar verir.
import { Component } from 'react';
import { ROLLER, ROL } from '../ortak/roller.js';
import { sesKur, sesDeger } from './ses.js';
import { Baglanti, kayit, dakika } from './baglanti.js';
import TelefonGorunum from './TelefonGorunum.jsx';
import './stil/telefon.css';

const KAYIT = 'vk-oyuncu';
const RENKLER = ['#FF4558', '#FFD23F', '#4FE3E8', '#B6F03C', '#D06BFF'];
const GECIT = ROLLER.concat(ROLLER).map((r, i) => ({ ...r, gec: (i % 17) * -0.13 + 's' }));
const KONFETI = Array.from({ length: 18 }, (_, i) => ({ x: ((i * 61) % 100) + '%', c: RENKLER[i % 5], g: -((i * 0.37) % 3.6) + 's' }));
const KIM = {
  vampir: 'Vampirler kasabayı ele geçirdi.',
  kasaba: 'Kasaba vampirlerden kurtuldu.',
  kurt: 'Kurt Adam geriye kalanı da bitirdi.',
  kimse: 'Kasabada kimse kalmadı.',
};
const evet = (b) => (b ? 'true' : 'false');

export default class Telefon extends Component {
  // Telefonlar sessiz başlar; müzik perdeden gelir. Sesler role göre değişmez, kimseyi ele vermez.
  ses = sesKur('vk-ses-telefon', true);
  state = {
    o: null,
    kod: (new URLSearchParams(location.search).get('oda') || '').toLocaleUpperCase('tr'),
    ad: kayit.al('vk-ad') || '',
    sec: [],
    mod: '',
    gor: false,
    gordu: false,
    bitis: null,
    kalan: null,
    gecis: 0,
    hata: '',
    kopuk: false,
    yollandi: false,
  };

  componentDidMount() {
    this.ses.bagla();
    this.muzik(null);
    this.bag = new Baglanti({
      acilinca: () => {
        const k = kayit.al(KAYIT);
        if (k) this.bag.yolla({ t: 'don', ...k });
      },
      mesaj: (m) => this.mesaj(m),
      durum: (b) => this.setState({ kopuk: !b, yollandi: false }),
    });
    this.sayac = setInterval(() => this.geriSay(), 250);
    // Oyun sürerken ekran kendiliğinden kapanmasın
    this.ekranTut = async () => {
      if (!document.hidden && this.state.o && navigator.wakeLock) {
        try {
          await navigator.wakeLock.request('screen');
        } catch {
          /* izin yok */
        }
      }
    };
    document.addEventListener('visibilitychange', this.ekranTut);
  }
  componentWillUnmount() {
    clearInterval(this.sayac);
    document.removeEventListener('visibilitychange', this.ekranTut);
    this.bag.kapat();
    this.ses.bitir();
  }

  mesaj(m) {
    if (m.t === 'katildin') {
      kayit.yaz(KAYIT, { kod: m.kod, jeton: m.jeton });
      kayit.yaz('vk-ad', this.state.ad.trim());
      this.setState({ kod: m.kod, hata: '' }, this.ekranTut);
    } else if (m.t === 'durum') this.durum(m.o, m.kalan);
    else if (m.t === 'hata') this.setState({ hata: m.yazi, yollandi: false });
    else if (m.t === 'yok') {
      kayit.yaz(KAYIT, null);
      this.setState({ o: null });
    } else if (m.t === 'cikti' || m.t === 'kapandi') {
      kayit.yaz(KAYIT, null);
      this.setState({ o: null, hata: m.t === 'kapandi' ? m.neden || 'Oda kapandı.' : m.neden || '' });
      this.muzik(null);
      this.yenidenBaglan();
    } else if (m.t === 'baska') {
      this.bag.kapat();
      this.setState({ hata: 'Bu oyuncu başka bir ekranda açıldı.', kopuk: false, o: null });
    }
  }
  // Odadan çıkınca aynı bağlantıyla başka odaya girilmez; temiz bir bağlantı açılır
  yenidenBaglan() {
    this.bag.ws.close();
  }
  durum(o, kalan) {
    const e = this.state.o,
      yeni = !e || e.faz !== o.faz || e.tur !== o.tur || e.bolum !== o.bolum;
    const ek = {
      o,
      bitis: kalan == null ? null : performance.now() + kalan,
      kalan: kalan == null ? null : Math.ceil(kalan / 1000),
      kopuk: false,
      hata: '',
    };
    if (yeni) {
      Object.assign(ek, { sec: [], mod: '', yollandi: false, gor: false, gecis: 1 - this.state.gecis });
      if (o.faz === 'rol') ek.gordu = false;
      this.muzik(o);
      if (e) this.sahneSesi(o);
      // Gece ve oylama başında herkesin telefonu aynı anda kısa titrer
      if (e && (o.faz === 'gece' || o.faz === 'oylama' || o.faz === 'rol')) navigator.vibrate?.(90);
    }
    // Yenileme ya da dönüşten sonra da ekran açık kalsın (o ayarlandıktan sonra)
    this.setState(ek, e ? undefined : this.ekranTut);
  }
  muzik(o) {
    const f = o?.faz;
    const p =
      {
        rol: 'gece',
        gece: 'gece',
        safak: 'gun',
        tartisma: 'gun',
        surgun: 'gun',
        oylama: 'oylama',
        acma: 'oylama',
        son: o?.kazandim ? 'kasaba' : 'gece',
      }[f] || 'kasaba';
    this.ses.cal(p, f === 'tartisma' ? 0.4 : 0.7);
  }
  sahneSesi(o) {
    const S = this.ses,
      f = o.faz;
    if (f === 'lobi' || f === 'rol') S.efekt('gecis');
    if (f === 'gece') S.efekt(o.bolum === 2 ? 'adim' : 'uluma');
    if (f === 'safak') S.efekt(o.sabah.olen.length ? 'olum' : 'horoz');
    if (f === 'tartisma') S.efekt('gong');
    if (f === 'oylama') S.efekt('tamtam');
    if (f === 'surgun') S.efekt(o.surgun.can ? 'can' : o.surgun.giden.length ? 'kapi' : 'bos');
    if (f === 'son') S.efekt(o.kazandim ? 'zafer' : 'yenilgi');
  }
  geriSay() {
    const { bitis, kalan } = this.state;
    if (bitis == null) return;
    const k = Math.max(0, Math.ceil((bitis - performance.now()) / 1000));
    if (k !== kalan) this.setState({ kalan: k });
  }

  katil() {
    const { kod, ad } = this.state;
    this.setState({ hata: '', yollandi: true });
    if (!this.bag.yolla({ t: 'katil', kod, ad })) this.setState({ hata: 'Sunucuya bağlanılamadı. Birazdan yeniden dene.', yollandi: false });
  }
  onayla() {
    const { o, sec, mod } = this.state;
    this.ses.uyan();
    this.ses.efekt('tik');
    let gitti = true;
    if (!o) return this.katil();
    if (o.faz === 'rol') gitti = this.bag.yolla({ t: 'hazir' });
    else if (o.faz === 'gece') gitti = this.bag.yolla({ t: 'sec', tur: o.tur, bolum: o.bolum, hedef: sec, mod });
    else if (o.faz === 'oylama') gitti = this.bag.yolla({ t: 'oy', tur: o.tur, hedef: sec[0] });
    if (gitti) this.setState({ yollandi: true });
  }
  secYap(id, kac) {
    this.ses.uyan();
    this.ses.efekt('sec');
    this.setState(({ sec: l }) => ({ sec: l.includes(id) ? l.filter((x) => x !== id) : kac > 1 ? l.concat(id).slice(-kac) : [id] }));
  }

  render() {
    const s = this.state,
      o = s.o,
      f = o ? o.faz : 'katil',
      ben = o?.ben ? ROL[o.ben.rol] : ROL.koylu,
      yas = !!o?.ben?.yas;
    const seyirci = o && f !== 'lobi' && !o.ben;
    const geceSec = f === 'gece' && !o.secti,
      oySec = f === 'oylama' && o.hak && !o.verdi,
      secim = geceSec || oySec;

    let soru = '',
      alt = '',
      adaylar = [],
      kac = 1,
      istege = false,
      modlar = [];
    if (geceSec) {
      const q = o.gorev;
      ({ soru, alt, adaylar, kac, istege } = q);
      if (q.ekip?.length) alt = 'Seninle birlikte: ' + q.ekip.map((e) => e.ad + (e.secim ? ' (' + e.secim + ')' : '')).join(', ') + '. ' + alt;
      if (q.cadi) {
        adaylar = s.mod ? q.cadi[s.mod] : [];
        istege = !s.mod;
        modlar = [
          ['', 'Bekle', false],
          ['sifa', 'Şifa', !q.cadi.sifa.length],
          ['zehir', 'Zehir', !q.cadi.zehir.length],
        ].map((m) => ({
          ad: m[1],
          yok: m[2],
          o: m[2] ? 0.45 : 1,
          p: evet(s.mod === m[0]),
          sec: () => {
            this.ses.efekt('sec');
            this.setState({ mod: m[0], sec: [] });
          },
        }));
      }
    }
    if (oySec) {
      soru = 'Kimi kasabadan sürelim?';
      alt = o.mezardan
        ? 'Mezarcı mezarını açtı. Bugün oy kullanabilirsin.'
        : o.ben.rol === 'baskan'
          ? 'Oyun iki sayılacak.'
          : 'Oylar perdede tek tek açılır.';
      adaylar = o.adaylar;
    }

    const bekle = seyirci || (f === 'gece' && o.secti) || f === 'acma' || (f === 'oylama' && !oySec);
    let bekleBaslik = 'Seçimin alındı',
      bekleYazi = 'Telefonu ters çevir ve ötekileri bekle.';
    if (seyirci) {
      bekleBaslik = 'Oyun sürüyor';
      bekleYazi = 'Bu oyun bitince yeni oyuna katılacaksın.';
    } else if (f === 'gece' && !o.gorev) {
      bekleBaslik = 'Gece sürüyor';
      bekleYazi = 'Hayaletler bu bölümde dinlenir.';
    } else if (f === 'acma') {
      bekleBaslik = 'Oylar açılıyor';
      bekleYazi = 'Şimdi perdeye bak.';
    } else if (f === 'oylama') {
      bekleBaslik = o.verdi ? 'Oyun alındı' : 'Kasaba oy veriyor';
      bekleYazi = o.verdi ? 'Herkes verince oylar perdede açılacak.' : 'Hayaletler oy veremez. Mezarcı seni seçerse o gün verebilirsin.';
    }

    let sonucBaslik = '',
      sonucYazi = '',
      mesajlar = [],
      giden = [];
    if (f === 'safak' && !seyirci) {
      giden = o.sabah.olen;
      const bendeyim = giden.some((x) => x.id === o.ben.id);
      sonucBaslik = bendeyim ? 'Bu gece öldün' : giden.length ? 'Bazı ışıklar yanmadı' : 'Herkes uyandı';
      mesajlar = o.mesaj.map((t) => ({ t }));
      sonucYazi = bendeyim
        ? 'Artık hayaletsin. Konuşamazsın ama geceleri bir evin ışığını titretebilirsin.'
        : o.sabah.kurtulan
          ? 'Birinin kapısı çalındı ama içeri giren olmadı.'
          : giden.length
            ? 'Ölenler artık konuşamaz.'
            : 'Bu gece kimse ölmedi.';
    }
    if (f === 'surgun' && !seyirci) {
      const x = o.surgun;
      giden = x.giden;
      const bendeyim = giden.some((y) => y.id === o.ben.id);
      sonucBaslik = bendeyim ? 'Kasabadan gittin' : giden.length ? 'Kasaba karar verdi' : x.can ? 'Çan çaldı' : 'Kimse sürülmedi';
      sonucYazi =
        (x.can ? 'Bugünkü sürgün iptal.' : giden.length ? '' : x.enCok.length ? 'Oylar eşit çıktı. ' : 'Kimse oy vermedi.') +
        (x.enCok.length ? 'En çok oy: ' + x.enCok.map((y) => y.ad + ' ' + y.s).join(', ') + '.' : '');
      if (x.soytari.includes(o.ben.id)) mesajlar = [{ t: 'Tam istediğin gibi oldu. Kazandın!' }];
    }

    const sahne =
      f === 'katil' || f === 'rol' || f === 'gece'
        ? 'gece'
        : f === 'lobi' || f === 'safak' || f === 'surgun'
          ? 'safak'
          : f === 'son'
            ? o.kazandim
              ? 'gun'
              : 'gece'
            : 'gun';
    const sn = dakika(s.kalan || 0);
    const ust =
      f === 'katil'
        ? 'Hoş geldin'
        : f === 'lobi' || f === 'rol'
          ? o.kod
          : f === 'gece'
            ? o.secti
              ? o.tur + '. gece'
              : 'Gece ' + sn
            : f === 'safak'
              ? o.tur + '. sabah'
              : f === 'son'
                ? 'Oyun bitti'
                : f === 'oylama'
                  ? 'Süre ' + sn
                  : o.tur + '. gün';
    const dugme =
      { katil: s.yollandi ? 'Giriliyor' : 'Kasabaya gir', rol: o?.hazir ? 'Bekleniyor' : 'Hazırım' }[f] ||
      (geceSec ? (istege && !s.sec.length ? 'Bekle' : 'Onayla') : oySec ? 'Oyumu ver' : '');
    const kilit =
      s.yollandi ||
      s.kopuk ||
      (f === 'katil'
        ? !s.ad.trim() || !s.kod.trim()
        : f === 'rol'
          ? !s.gordu || o.hazir
          : secim
            ? !(istege && !s.sec.length) && s.sec.length < kac
            : false);
    const gorAc = () => {
      this.ses.uyan();
      this.ses.efekt('kart');
      this.setState({ gor: true, gordu: true });
    };
    const gorKapa = () => {
      if (this.state.gor) this.setState({ gor: false });
    };

    const v = {
      ...sesDeger(this),
      sahne,
      ust,
      gecis: s.gecis,
      ben,
      kod: s.kod,
      ad: s.ad,
      adim: o?.ad,
      hata: s.hata,
      bildiri: s.kopuk ? 'Bağlantı koptu, yeniden bağlanılıyor.' : '',
      katil: f === 'katil',
      lobi: f === 'lobi',
      rol: f === 'rol' && !seyirci,
      secim,
      bekle,
      sonuc: (f === 'safak' || f === 'surgun') && !seyirci,
      gun: f === 'tartisma' && !seyirci,
      son: f === 'son' && !seyirci,
      yarasaVar: sahne !== 'gun',
      gecitVar: f === 'katil' || f === 'lobi',
      gecit: GECIT,
      kisi: o?.kisi,
      soru,
      alt,
      altVar: !!alt,
      cadi: modlar.length > 0,
      modlar,
      adaylar: adaylar.map((p, i) => ({
        id: p.id,
        ad: p.ad,
        p: evet(s.sec.includes(p.id)),
        g: Math.min(i * 0.02, 0.5) + 's',
        sec: () => this.secYap(p.id, kac),
      })),
      bekleBaslik,
      bekleYazi,
      sonucBaslik,
      sonucYazi,
      mesajlar,
      // Perdedeki kartlar açılırken telefonda da aynı sırayla belirir
      gidenler: giden.map((x, i) => ({ ad: x.ad, r: ROL[x.rol], g: 1.2 + i * 0.45 + 's' })),
      sure: sn,
      yasayan: o?.yasayan,
      susVar: f === 'tartisma' && !seyirci && o.sus.length > 0,
      susYazi:
        f === 'tartisma' && !seyirci
          ? o.sus.includes(o.ben.id)
            ? 'Yarasa dilini tuttu. Bugün konuşamazsın ama oy verebilirsin.'
            : 'Bugün konuşamayan: ' + o.susAd.join(', ') + '.'
          : '',
      titrekVar: !!o?.titrekAd,
      titrekAd: o?.titrekAd,
      canVar: !!o?.can,
      canCal: () => {
        this.ses.uyan();
        this.bag.yolla({ t: 'can' });
      },
      sonBaslik: o?.kazandim ? 'Kazandın' : 'Kaybettin',
      sonYazi: f === 'son' ? KIM[o.bitti] + ' Sen ' + ben.ad + ' olarak oynadın.' : '',
      konfeti: o?.kazandim ? KONFETI : [],
      gor: s.gor && !!o?.ben,
      ekipVar: !!o?.ben?.ekip?.length,
      ekip: o?.ben?.ekip?.map((e) => e.ad).join(', '),
      bakVar: !!o?.ben && (f === 'rol' || (yas && (geceSec || oySec || f === 'tartisma'))),
      bakYazi: f === 'rol' ? 'Basılı tut' : 'Rolüm',
      bakFlex: f === 'rol' || !dugme ? '1' : '0 0 104px',
      anaVar: !!dugme && !seyirci,
      kilit,
      dugme,
      ilerle: () => this.onayla(),
      gorAc,
      gorKapa,
      gorTus: (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (!this.state.gor) gorAc();
        }
      },
      engel: (e) => e.preventDefault(),
      kodYaz: (e) => this.setState({ kod: e.target.value.toLocaleUpperCase('tr'), hata: '' }),
      adYaz: (e) => this.setState({ ad: e.target.value, hata: '' }),
      gonder: (e) => {
        e.preventDefault();
        if (!kilit) this.onayla();
      },
      ayril: () => {
        this.bag.yolla({ t: 'ayril' });
        kayit.yaz(KAYIT, null);
        this.setState({ o: null });
        this.yenidenBaglan();
      },
    };
    return <TelefonGorunum v={v} />;
  }
}
