import { ROLLER, ROL, DUZEN, yerlestir, kural, vampirSayisi } from '../ortak/roller.js';
import { AY, SATO, YARASA, EVPIX, MEZAR } from './cizim.js';
import { Karakter, Rozet, Yollar, Yildizlar } from './parcalar.jsx';
import './stil/rehber.css';

const sutun = (gap) => ({ display: 'flex', flexDirection: 'column', gap });

const Ev = ({ no, boy }) => {
  const e = EVPIX[no];
  return (
    <svg className="sp" viewBox="0 0 16 16" style={{ width: boy, height: boy }}>
      {['W', 'T', 'D', 'R', 'r', 'K'].map((k) => (
        <path key={k} d={e[k].d} fill={e[k].c} />
      ))}
      <path d={e.w} fill="#FFD23F" />
    </svg>
  );
};
const Yarasa = ({ top, w, sure, gec }) => (
  <div className="yr ucus" aria-hidden="true" style={{ left: 0, top, animationDuration: sure + 's', animationDelay: -gec + 's' }}>
    <div style={{ position: 'relative', width: w }}>
      {YARASA.map((y, i) => (
        <svg key={i} className={'sp k' + i} viewBox="0 0 12 6" style={{ width: '100%' }}>
          <path d={y.d0} fill="#0A0620" />
          <path d={y.d1} fill="#FF4558" />
        </svg>
      ))}
    </div>
  </div>
);
const Bolum = ({ id, children }) => (
  <section id={id} className="ic0" style={{ paddingTop: 84, ...sutun(34) }}>
    {children}
  </section>
);
const Adim = ({ no, baslik, sahne, zemin, children }) => (
  <li className="pn krt">
    <div className="sh" aria-hidden="true" style={{ background: zemin }}>
      {sahne}
    </div>
    <div style={{ padding: '16px 18px 22px', ...sutun(10) }}>
      <h3 className="b2">
        <span style={{ color: 'var(--ikinci)' }}>{no}.</span> {baslik}
      </h3>
      <p className="m1">{children}</p>
    </div>
  </li>
);
const Taraf = ({ rol, baslik, sekil, children }) => (
  <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start' }}>
    <div className="kr" style={{ flex: 'none' }}>
      <Rozet rol={ROL[rol]} boy={84} />
    </div>
    <div style={sutun(8)}>
      <h3 className="b2">{baslik}</h3>
      <p className="m2" style={{ color: 'var(--ikinci)' }}>
        {sekil}
      </p>
      <p className="m1">{children}</p>
    </div>
  </div>
);
const Kart = ({ r }) => (
  <article className="pn krt">
    <div className="kh" style={{ color: r.renk }}>
      <div className="kr">
        <Karakter rol={r} boy={96} />
      </div>
      <h3 className="b2" style={{ flex: 1, minWidth: 0 }}>
        {r.ad}
      </h3>
    </div>
    <div style={{ padding: '16px 18px 20px', ...sutun(12) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Rozet rol={r} boy={50} />
        <div className="m2" style={sutun(0)}>
          <span>{r.zaman}</span>
          <span style={{ color: 'var(--soluk)' }}>{r.yeni ? 'Genişletilmiş oyun' : 'Klasik ve genişletilmiş'}</span>
          <span style={{ color: 'var(--soluk)' }}>Önerilen: {r.basla} kişi ve üstü</span>
        </div>
      </div>
      <p className="m1">{r.guc}</p>
      <p className="m2" style={{ color: 'var(--soluk)' }}>
        İpucu: {r.ipucu}
      </p>
    </div>
  </article>
);
const Grup = ({ takim, baslik, children }) => (
  <div style={sutun(26)}>
    <div style={sutun(6)}>
      <h3 className="b1">{baslik}</h3>
      <p className="m1" style={{ color: 'var(--soluk)', maxWidth: 720 }}>
        {children}
      </p>
    </div>
    <div className="izr3">
      {ROLLER.filter((r) => r.takim === takim).map((r) => (
        <Kart key={r.id} r={r} />
      ))}
    </div>
  </div>
);
const Koy = ({ d }) => {
  const y = yerlestir(d.cok),
    s = Math.max(34, y.b * 0.62),
    yarim = Math.round(s / 2),
    k = kural(d.cok),
    a = vampirSayisi(d.en),
    b = vampirSayisi(d.cok);
  const yol = { fill: 'none', stroke: 'var(--soluk)', strokeWidth: 17, opacity: 0.45 };
  return (
    <article className="pn krt">
      <svg className="hrt" role="img" aria-label={`${d.ad} haritası, ${d.cok} ev`} viewBox="0 160 1220 640">
        <rect className="hz" x="0" y="160" width="1220" height="640" />
        {d.id === 'mezra' && <rect className="hm" x="588" y="480" width="44" height="44" />}
        {d.id === 'meydan' && <rect className="hm" x="574" y="450" width="72" height="72" />}
        {d.id === 'yol' && <path d="M40 752 H1176 V630 H40 V506 H1176 V382 H930 V180" style={yol} />}
        {d.id === 'sur' && <path d="M602 186 V766 M22 473 H1192 M14 176 H1200 V774 H14 Z" style={yol} />}
        {y.p.map(([x, z], i) => (
          <path
            key={i}
            className="he"
            style={{ animationDelay: -((i * 0.37) % 2.8).toFixed(2) + 's' }}
            d={`M${Math.round(x) - yarim} ${Math.round(z)}l${yarim} -${Math.round(s * 0.55)}l${yarim} ${Math.round(s * 0.55)}v${yarim}h-${yarim * 2}z`}
          />
        ))}
      </svg>
      <div style={{ padding: '16px 18px 22px', ...sutun(8) }}>
        <h3 className="b3">{d.ad}</h3>
        <p className="b2" style={{ color: 'var(--ikinci)' }}>
          {d.en}-{d.cok} kişi
        </p>
        <p className="m1">{d.aciklama}</p>
        <p className="m2" style={{ color: 'var(--soluk)' }}>
          Önerilen: {a === b ? a : a + '-' + b} vampir.{' '}
          {k.av === 1 ? 'Gecede bir kurban, günde bir sürgün.' : `Başta gecede ${k.av} kurban, günde ${k.surgun} sürgün.`}
        </p>
      </div>
    </article>
  );
};
const Tip = ({ baslik, roller, children }) => (
  <article className="pn" style={{ padding: 24, ...sutun(14) }}>
    <h3 className="b2" style={{ color: 'var(--ikinci)' }}>
      {baslik}
    </h3>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {roller.map((r) => (
        <Karakter key={r.id} rol={r} boy={60} />
      ))}
    </div>
    <p className="m1">{children}</p>
  </article>
);
const Kurulum = ({ baslik, children }) => (
  <div style={sutun(8)}>
    <h3 className="b2" style={{ color: 'var(--ikinci)' }}>
      {baslik}
    </h3>
    <p className="m1">{children}</p>
  </div>
);
const SORULAR = [
  [
    'Öldüm, şimdi ne yapacağım?',
    'Hayalet olursun. Konuşamazsın ama her gece bir ev seçersin. Hayaletlerin en çok seçtiği evin ışığı titrer. Bunun ipucu mu şaka mı olduğuna kasaba karar verir.',
  ],
  ['Ölenin rolü gizli mi kalır?', 'Hayır. Ölen ya da sürülen herkesin rolü perdede açıklanır.'],
  [
    'Kaç vampir olmalı?',
    'Yönetici seçer, ekran da kişi sayısına göre bir sayı önerir. Öneri yaklaşık her 6 kişiye bir vampirdir. Kont ve Yarasa Terbiyecisi bu sayıya dahildir.',
  ],
  ['Vampirler ayrı kişileri seçerse?', 'En çok seçilen ısırılır, eşitlikte kura çekilir. Vampirler birbirlerinin seçimini telefonlarında görür.'],
  ['Oylar eşit çıkarsa?', 'Eşit kalanlar o gün sürülmez. Gece olur, oyun sürer.'],
  ['Rolümü söyleyebilir miyim?', 'Evet. Yalan da söyleyebilirsin. Tek yasak, telefon ekranını göstermek.'],
  ['Gece neden iki kez seçim yapıyoruz?', 'Cadı hayattaysa en son o uyanır. Belli olmasın diye o sırada herkes bir kez daha birini seçer.'],
  ['Bağlantım koparsa?', 'Aynı telefondan siteyi yeniden aç, kaldığın yerden sürer. Seçimini zamanında yapamazsan oyun sensiz ilerler ama ölmezsin.'],
  ['Anlatıcı gerekiyor mu?', 'Hayır, anlatıcı perdedir. Düğmelere basacak bir kişi yeter, o kişi de oynayabilir.'],
  [
    'Aynı rolden iki tane olur mu?',
    'Köylü ve Vampir zaten birden çok olabilir. 26 kişiden sonra Doktor, Kâhin, Avcı, Aynacı, Ozan ve Sarımsakçı da oyunda açıksa sırayla ikişer olur.',
  ],
];

export default function Rehber() {
  return (
    <div className="vk rhb bit" style={{ position: 'relative', overflowX: 'hidden' }}>
      <header className="hero">
        <div className="yz" aria-hidden="true">
          <Yildizlar />
        </div>
        <Yarasa top={210} w={60} sure={16} gec={3} />
        <Yarasa top={320} w={44} sure={21} gec={12} />
        <Yarasa top={130} w={38} sure={25} gec={8} />
        <div className="ic0" style={{ position: 'relative', zIndex: 3, paddingTop: 16 }}>
          <nav className="nav m1" aria-label="Sayfa bölümleri">
            <a href="/">Oyuna dön</a>
            <a href="#tipler">Oyun tipleri</a>
            <a href="#tur">Bir tur</a>
            <a href="#taraflar">Taraflar</a>
            <a href="#karakterler">Karakterler</a>
            <a href="#koyler">Köyler</a>
            <a href="#sorular">Sorular</a>
          </nav>
        </div>
        <div className="ic0" style={{ position: 'relative', zIndex: 3, paddingTop: 56, paddingBottom: 380, ...sutun(24) }}>
          <h1 className="h0">Nasıl oynanır?</h1>
          <p className="m0" style={{ maxWidth: 720 }}>
            Transilvanya'da küçük bir kasabadasınız. Birkaçınız vampir, ama kim olduğunu yalnızca onlar biliyor. Vampirler gece avlanır. Kasaba gündüz
            onları bulup sürmeye çalışır.
          </p>
        </div>
        <div className="sato" aria-hidden="true">
          <svg className="sp" viewBox="0 0 44 30" style={{ width: '100%' }}>
            <path className="gv" d={SATO} />
            <path className="pc" d="M7 13h1v2h-1zM21 9h2v3h-2zM36 15h1v2h-1zM14 21h1v2h-1zM29 21h1v2h-1z" />
          </svg>
        </div>
        <div className="zmn" aria-hidden="true">
          <div className="gecit">
            {ROLLER.concat(ROLLER).map((r, i) => (
              <div key={i} style={{ width: 118, display: 'flex', justifyContent: 'center' }}>
                <div className="kr" style={{ animationDelay: (i % 17) * -0.13 + 's' }}>
                  <Karakter rol={r} boy={88} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <Bolum id="kurulum">
        <h2 className="b1">Başlamadan önce</h2>
        <div className="izr3">
          <Kurulum baslik="Perdeyi aç">Oyunu projeksiyona ya da televizyona yansıt, oda kur ve ayarları seç. Perdede bir oda kodu çıkar.</Kurulum>
          <Kurulum baslik="Kodla katıl">Herkes kodu kendi telefonuna yazar. Katılan her oyuncu için kasabaya bir ev dikilir.</Kurulum>
          <Kurulum baslik="Rolüne bak">Rolün telefonuna gelir. Düğmeye basılı tutarken görünür, bırakınca kaybolur.</Kurulum>
        </div>
      </Bolum>

      <Bolum id="tipler">
        <div style={sutun(10)}>
          <h2 className="b1">Klasik mi, genişletilmiş mi?</h2>
          <p className="m0" style={{ maxWidth: 760 }}>
            Oyun tipini, vampir sayısını, karakterleri ve süreleri odayı kuran yönetici belirler.
          </p>
        </div>
        <div className="izr2">
          <Tip baslik="Klasik" roller={ROLLER.filter((r) => !r.yeni)}>
            Bilinen altı karakterle oynanır: Vampir, Köylü, Kâhin, Doktor, Avcı ve Cadı. Grupta ilk kez oynayanlar varsa bununla başlayın.
          </Tip>
          <Tip baslik="Genişletilmiş" roller={ROLLER.filter((r) => r.yeni).slice(0, 7)}>
            On bir karakter daha eklenir. Yönetici istediğini açar, istediğini kapatır. Kişi sayısına göre hazır bir öneri de vardır.
          </Tip>
        </div>
        <p className="m1" style={{ maxWidth: 860 }}>
          Tartışma 30 saniye ile 10 dakika, oylama 10 saniye ile 3 dakika arasında ayarlanır. Herkes oy verince oylama süresi beklenmez. Süre
          dolduğunda oy vermemiş olanlar o gün oy kullanmamış sayılır.
        </p>
      </Bolum>

      <Bolum id="tur">
        <h2 className="b1">Bir tur dört adımdır</h2>
        <ol className="izr" style={{ listStyle: 'none', padding: 0 }}>
          <Adim
            no={1}
            baslik="Gece"
            zemin="#1A1346"
            sahne={
              <>
                <div className="ayk">
                  <svg viewBox="0 0 20 20" style={{ width: '100%', display: 'block' }}>
                    <path d={AY} fill="#FFE9B0" />
                  </svg>
                </div>
                <Ev no={3} boy={84} />
                <Ev no={7} boy={84} />
              </>
            }
          >
            Herkes telefonundan birini seçer. Gücü olan gücünü kullanır, olmayan şüphelendiği kişiyi işaretler. Bütün ekranlar aynı göründüğü için
            kimse kendini ele vermez.
          </Adim>
          <Adim
            no={2}
            baslik="Sabah"
            zemin="#D4557E"
            sahne={
              <>
                <div className="gns" />
                <div style={{ position: 'relative' }}>
                  <Ev no={0} boy={84} />
                </div>
                <svg className="sp" viewBox="0 0 16 16" style={{ position: 'relative', width: 76, height: 76 }}>
                  <Yollar o={MEZAR} n={5} />
                </svg>
              </>
            }
          >
            Işığı yanmayan evin sahibi ölmüştür. Adı ve rolü perdede açılır.
          </Adim>
          <Adim
            no={3}
            baslik="Tartışma"
            zemin="#2F6FB0"
            sahne={
              <>
                <span className="balon m1" style={{ left: '14%' }}>
                  Sendin!
                </span>
                <span className="balon m1" style={{ right: '12%', animationDelay: '-1.2s' }}>
                  Ben mi?
                </span>
                <div className="kr">
                  <Karakter rol={ROL.koylu} boy={64} />
                </div>
                <div className="kr" style={{ animationDelay: '-.5s' }}>
                  <Karakter rol={ROL.kont} boy={64} />
                </div>
              </>
            }
          >
            Süre bitene kadar konuşun, suçlayın, savunun. Yalan söylemek serbest, telefonunu göstermek yasak.
          </Adim>
          <Adim
            no={4}
            baslik="Oylama"
            zemin="#2B7A55"
            sahne={
              <>
                <Ev no={9} boy={90} />
                <span className="oyk">7</span>
              </>
            }
          >
            Süre dolmadan herkes telefonundan oy verir, sonra oylar perdede tek tek açılır. En çok oyu alan kasabadan sürülür ve rolü açılır.
          </Adim>
        </ol>
      </Bolum>

      <Bolum id="taraflar">
        <h2 className="b1">Kim nasıl kazanır?</h2>
        <div className="izr3">
          <Taraf rol="vampir" baslik="Vampirler" sekil="Rozeti kalkan">
            Sayıları geri kalanlara eşitlenince kazanır. Kurt Adam hayattaysa önce ondan kurtulmaları gerekir.
          </Taraf>
          <Taraf rol="koylu" baslik="Kasaba" sekil="Rozeti daire">
            Bütün vampirler ve Kurt Adam kasabadan gidince kazanır. Ölen kasabalılar da kazanmış sayılır.
          </Taraf>
          <Taraf rol="soytari" baslik="Yalnızlar" sekil="Rozeti çentikli kare">
            Takımları yoktur. Her birinin kendine ait bir kazanma yolu vardır.
          </Taraf>
        </div>
      </Bolum>

      <Bolum id="karakterler">
        <div style={sutun(10)}>
          <h2 className="b1">Karakterler</h2>
          <p className="m0" style={{ maxWidth: 760 }}>
            On yedi karakterin her birinin kendi rozeti ve rengi var. Klasik oyunda altısı, genişletilmiş oyunda yöneticinin açtıkları bulunur.
          </p>
        </div>
        <div style={sutun(64)}>
          <Grup takim="vampir" baslik="Vampirler">
            Birbirlerini tanırlar ve geceleri birlikte avlanırlar.
          </Grup>
          <Grup takim="kasaba" baslik="Kasaba">
            Kimse kimseyi tanımaz. Bildiğini ne zaman söyleyeceğin de oyunun parçası.
          </Grup>
          <Grup takim="yalniz" baslik="Yalnızlar">
            İki tarafın da başına dert olurlar.
          </Grup>
        </div>
      </Bolum>

      <Bolum id="koyler">
        <div style={sutun(10)}>
          <h2 className="b1">Kalabalığa göre köy</h2>
          <p className="m0" style={{ maxWidth: 760 }}>
            Köyün düzeni oyuncu sayısına göre kendiliğinden değişir. Kalabalık oyunlarda bir turda daha çok kişi gider, kasaba küçüldükçe bu sayı bire
            iner.
          </p>
        </div>
        <div className="izr">
          {DUZEN.map((d) => (
            <Koy key={d.id} d={d} />
          ))}
        </div>
      </Bolum>

      <Bolum id="sorular">
        <h2 className="b1">Sık sorulanlar</h2>
        <div className="sss">
          {SORULAR.map(([b, y]) => (
            <div key={b} style={sutun(8)}>
              <h3 className="b3" style={{ color: 'var(--ikinci)' }}>
                {b}
              </h3>
              <p className="m1">{y}</p>
            </div>
          ))}
        </div>
      </Bolum>

      <footer
        className="ic0"
        style={{ paddingTop: 90, paddingBottom: 70, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '20px 28px' }}
      >
        <h2 className="b1" style={{ flex: '1 1 320px' }}>
          Hava kararıyor.
        </h2>
        <a className="dg" href="/perde" style={{ minHeight: 60 }}>
          Perdeyi aç
        </a>
        <a className="dg iki" href="/katil" style={{ minHeight: 60 }}>
          Telefondan katıl
        </a>
      </footer>
    </div>
  );
}
