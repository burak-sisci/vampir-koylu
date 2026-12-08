import { Fragment } from 'react';
import { ROL } from '../ortak/roller.js';
import { AY, SATO, YARASA, ATES, KUYU, MEZAR, tepeler } from './cizim.js';
import { Karakter, Rozet, Yollar, Yildizlar, Harfler, SesTuslari } from './parcalar.jsx';

const DAG1 = tepeler(200, 27.5, 13, 10, 1.3),
  DAG2 = tepeler(200, 27.5, 20, 6, 4.1);

export default function PerdeGorunum({ v }) {
  return (
    <div
      className={`vk bit s-${v.sahne} ${v.kamera}`}
      onPointerDown={v.uyandir}
      style={{ position: 'relative', width: '1600px', height: '900px', overflow: 'hidden' }}
    >
      <div className="gok gk1"></div>
      <div className="gok gk2"></div>
      <div className="gok gk3"></div>
      <div className="yz" aria-hidden="true">
        <Yildizlar />
      </div>
      <div className="ay" aria-hidden="true">
        <svg className="sp" viewBox="0 0 20 20">
          <path className="yuz" d={AY}></path>
          <path className="kra" d="M5 6h3v2h-3zM12 4h2v2h-2zM11 11h4v3h-4zM5 13h2v2h-2z"></path>
        </svg>
      </div>
      <div className="ufuk">
        <div className="dag" aria-hidden="true">
          <svg className="sp" viewBox="0 0 200 27.5" style={{ width: '1600px', height: '220px' }}>
            <path className="d1" d={DAG1}></path>
            <path className="d2" d={DAG2}></path>
          </svg>
        </div>
        <div className="sato" aria-hidden="true">
          <svg className="sp" viewBox="0 0 44 30" style={{ width: '100%', height: '100%' }}>
            <path className="gv" d={SATO}></path>
            <path className="pc" d="M7 13h1v2h-1zM21 9h2v3h-2zM36 15h1v2h-1zM14 21h1v2h-1zM29 21h1v2h-1z"></path>
          </svg>
        </div>
        <div className="yer"></div>
        <div className="sis" style={{ top: '-26px' }}></div>
        <div className="sis b"></div>
      </div>
      <div aria-hidden="true">
        {v.yarasalar.map((y, i) => (
          <Fragment key={i}>
            <div className="yr ucus" style={{ left: '0', top: y.top, animationDuration: y.sure, animationDelay: y.gec }}>
              <div style={{ position: 'relative', width: y.w }}>
                <svg className="sp k0" viewBox="0 0 12 6" style={{ width: '100%' }}>
                  <path d={YARASA[0].d0} fill="#140F2D"></path>
                  <path d={YARASA[0].d1} fill="#FF4558"></path>
                </svg>
                <svg className="sp k1" viewBox="0 0 12 6" style={{ width: '100%' }}>
                  <path d={YARASA[1].d0} fill="#140F2D"></path>
                  <path d={YARASA[1].d1} fill="#FF4558"></path>
                </svg>
              </div>
            </div>
          </Fragment>
        ))}
      </div>

      {v.acilis && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: '0',
              zIndex: '10',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '28px',
              paddingTop: '78px',
            }}
          >
            <h1 className="logo" aria-label="Vampir Köylü">
              <span className="l8 v" aria-hidden="true">
                <Harfler yazi="VAMPİR" />
              </span>
              <span className="l8 k" aria-hidden="true">
                <Harfler yazi="KÖYLÜ" />
              </span>
            </h1>
            <p className="m1" style={{ padding: '8px 18px', background: 'rgba(10,4,22,.82)', textAlign: 'center' }}>
              5-50 kişilik bir Transilvanya kasabası. Bazılarınız geceleri acıkıyor.
            </p>
            <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
              <button className="dg" onClick={v.odaKur} style={{ minWidth: '240px', minHeight: '64px' }}>
                Oda kur
              </button>
              <a className="dg iki" href="/rehber" style={{ minHeight: '64px' }}>
                Karakterler ve kurallar
              </a>
            </div>
          </div>
          <div style={{ position: 'absolute', left: '0', right: '0', bottom: '0', height: '220px', overflow: 'hidden' }} aria-hidden="true">
            <div className="gecit">
              {v.gecit.map((r, i) => (
                <Fragment key={i}>
                  <div className="k">
                    <div className="kr" style={{ color: r.renk, animationDelay: r.gec }}>
                      <Karakter rol={r} boy={104} />
                    </div>
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        </>
      )}

      {v.ayar && (
        <>
          <div style={{ position: 'absolute', inset: '0', zIndex: '11', background: 'rgba(10,4,22,.62)' }}>
            <h1 className="b2" style={{ position: 'absolute', left: '28px', top: '0', lineHeight: '84px' }}>
              Oda ayarları
            </h1>
            <section
              className="pn"
              style={{
                position: 'absolute',
                left: '32px',
                top: '100px',
                width: '436px',
                height: '676px',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <h2 className="b3">Oyun tipi</h2>
                <div role="group" aria-label="Oyun tipi" style={{ display: 'grid', gridTemplateColumns: '2fr 3fr', gap: '8px' }}>
                  <button className="tip" onClick={v.klasikYap} aria-pressed={v.klasikP}>
                    Klasik
                  </button>
                  <button className="tip" onClick={v.genisYap} aria-pressed={v.genisP}>
                    Genişletilmiş
                  </button>
                </div>
                <p className="m2" style={{ color: 'var(--soluk)', minHeight: '50px' }}>
                  {v.tipYazi}
                </p>
              </div>
              {v.olculer.map((o, i) => (
                <Fragment key={i}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <h2 className="b3">{o.ad}</h2>
                      <span className="b2" style={{ color: 'var(--ikinci)' }}>
                        {o.deger}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <button className="dg iki" onClick={o.eksi} aria-label={o.eksiAd} style={{ width: '48px', padding: '0', flex: 'none' }}>
                        -
                      </button>
                      <input
                        className="rg"
                        type="range"
                        min={o.min}
                        max={o.max}
                        step={o.adim}
                        value={o.v}
                        onChange={o.degis}
                        aria-label={o.ad}
                        aria-valuetext={o.deger}
                      />
                      <button className="dg iki" onClick={o.arti} aria-label={o.artiAd} style={{ width: '48px', padding: '0', flex: 'none' }}>
                        +
                      </button>
                    </div>
                  </div>
                </Fragment>
              ))}
              <div style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                <p className="m2" style={{ color: v.vNotRenk }}>
                  {v.vNot}
                </p>
                {v.vUygulaVar && (
                  <>
                    <button
                      className="tip"
                      onClick={v.vUygula}
                      aria-label="Önerilen vampir sayısını uygula"
                      style={{ minHeight: '44px', padding: '0 12px', flex: 'none' }}
                    >
                      Uygula
                    </button>
                  </>
                )}
              </div>
            </section>
            <section
              className="pn"
              style={{
                position: 'absolute',
                left: '496px',
                top: '100px',
                width: '1072px',
                height: '676px',
                padding: '22px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              <div style={{ height: '56px', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '20px' }}>
                  <h2 className="b2">Karakterler</h2>
                  <span className="m1" style={{ color: 'var(--soluk)' }}>
                    {v.kadroYazi}
                  </span>
                </div>
                {v.elle && (
                  <>
                    <button className="dg iki" onClick={v.onerilen}>
                      Önerilene dön
                    </button>
                  </>
                )}
              </div>
              {v.klasik && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '16px' }}>
                    {v.klasikKadro.map((r, i) => (
                      <Fragment key={i}>
                        <div className="kkart">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <div className="kr">
                              <Karakter rol={r} boy={88} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
                              <h3 className="b3" style={{ color: r.renk }}>
                                {r.ad}
                              </h3>
                              <Rozet rol={r} boy={40} />
                            </div>
                          </div>
                          <p className="m2">{r.guc}</p>
                        </div>
                      </Fragment>
                    ))}
                  </div>
                  <p className="m1" style={{ marginTop: 'auto', color: 'var(--soluk)' }}>
                    Klasik kadro sabittir. Avcı 8, Cadı 10 kişiden itibaren oyuna girer.
                  </p>
                </>
              )}
              {v.genis && (
                <>
                  <div
                    role="group"
                    aria-label="Oyundaki karakterler"
                    style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: '12px' }}
                  >
                    {v.secmeler.map((r, i) => (
                      <Fragment key={i}>
                        <button
                          className="skart"
                          onClick={r.degis}
                          onPointerEnter={r.bak}
                          onFocus={r.bak}
                          aria-pressed={r.p}
                          disabled={r.sabit}
                          aria-label={r.etiket}
                        >
                          <span className="krs">
                            <Karakter rol={r} boy={60} />
                          </span>
                          <span className="rzs">
                            <Rozet rol={r} boy={34} />
                          </span>
                          <span className="dur">{r.durum}</span>
                          <span className="m2 adi">{r.ad}</span>
                        </button>
                      </Fragment>
                    ))}
                  </div>
                  <p className="m2" style={{ marginTop: 'auto' }}>
                    {v.bakYazi}
                  </p>
                  <p className="m2" style={{ minHeight: '25px', color: 'var(--ikinci)' }}>
                    {v.uyari}
                  </p>
                </>
              )}
            </section>
            <div
              style={{
                position: 'absolute',
                left: '0',
                right: '0',
                bottom: '0',
                height: '108px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '22px',
                padding: '0 28px',
                background: 'rgba(10,4,22,.9)',
              }}
            >
              <button className="dg iki" onClick={v.ayarGeri}>
                {v.geriYazi}
              </button>
              <p className="m1" style={{ flex: '1', textAlign: 'center' }}>
                {v.ozet}
              </p>
              <button className="dg" onClick={v.odaAc} style={{ minWidth: '250px' }}>
                {v.odaAcYazi}
              </button>
            </div>
          </div>
        </>
      )}

      {v.koyde && (
        <>
          <div aria-hidden="true">
            {v.dMezra && (
              <>
                <div style={{ position: 'absolute', left: '556px', top: '448px', width: '108px', height: '108px' }}>
                  <div className="kr" style={{ color: '#FFB13D' }}>
                    <svg className="sp" viewBox="0 0 12 12" style={{ width: '108px' }}>
                      <Yollar o={ATES} n={7} />
                    </svg>
                  </div>
                </div>
              </>
            )}
            {v.dMeydan && (
              <>
                <div
                  style={{
                    position: 'absolute',
                    left: '430px',
                    top: '454px',
                    width: '360px',
                    height: '92px',
                    borderRadius: '50%',
                    background: 'rgba(0,0,0,.22)',
                  }}
                ></div>
                <div style={{ position: 'absolute', left: '554px', top: '420px', width: '112px', height: '112px' }}>
                  <svg className="sp" viewBox="0 0 16 16" style={{ width: '112px' }}>
                    <Yollar o={KUYU} n={7} />
                  </svg>
                </div>
              </>
            )}
            {v.dYol && (
              <>
                <svg viewBox="0 0 1220 900" style={{ position: 'absolute', left: '0', top: '0', width: '1220px', height: '900px' }}>
                  <path
                    d="M40 752 H1176 V630 H40 V506 H1176 V382 H930 V256"
                    style={{ fill: 'none', stroke: v.yolRenk, strokeWidth: '18', strokeLinejoin: 'bevel' }}
                  ></path>
                </svg>
              </>
            )}
            {v.dSur && (
              <>
                <div
                  style={{ position: 'absolute', left: '12px', top: '176px', width: '1190px', height: '600px', border: `10px dashed ${v.yolRenk}` }}
                ></div>
                <div style={{ position: 'absolute', left: '588px', top: '186px', width: '28px', height: '580px', background: v.yolRenk }}></div>
                <div style={{ position: 'absolute', left: '22px', top: '462px', width: '1170px', height: '22px', background: v.yolRenk }}></div>
              </>
            )}
          </div>
          <div>
            {v.evler.map((e) => (
              <Fragment key={e.no}>
                <div className={`ev ${e.sinif}`} style={{ left: e.x, top: e.y, width: e.w, animationDelay: e.gec }}>
                  <div className="hn" style={{ position: 'relative' }}>
                    {e.duman && (
                      <>
                        <span className="dumn" style={{ position: 'absolute', left: '70%', top: '0' }}>
                          <i></i>
                          <i style={{ animationDelay: '1s' }}></i>
                          <i style={{ animationDelay: '2s' }}></i>
                        </span>
                      </>
                    )}
                    <svg className="sp" aria-hidden="true" viewBox="0 0 16 16" style={{ width: e.b, height: e.b }}>
                      <path d={e.p.W.d} fill="#F0DFC0"></path>
                      <path d={e.p.T.d} fill="#8A5A3C"></path>
                      <path d={e.p.D.d} fill="#553021"></path>
                      <path d={e.p.R.d} fill={e.p.R.c}></path>
                      <path d={e.p.r.d} fill={e.p.r.c}></path>
                      <path d={e.p.K.d} fill="#140F2D"></path>
                      <path className="pen" d={e.p.w}></path>
                    </svg>
                  </div>
                  <div className="mz">
                    <svg className="sp" aria-hidden="true" viewBox="0 0 16 16" style={{ width: e.b, height: e.b }}>
                      <Yollar o={MEZAR} n={5} />
                    </svg>
                  </div>
                  <span className="ad">{e.ad}</span>
                  {e.atVar && (
                    <button className="at" onClick={e.at} aria-label={`${e.ad} odadan çıksın`} title={`${e.ad} odadan çıksın`}>
                      x
                    </button>
                  )}
                  {e.oyVar && (
                    <>
                      <span className={`oy ${e.oyS}`}>{e.oy}</span>
                    </>
                  )}
                  {e.sus && (
                    <>
                      <span className="bant">SUS</span>
                    </>
                  )}
                  {e.rozet && (
                    <>
                      <span className="rzk">
                        <Rozet rol={e.r} boy={e.rb} />
                      </span>
                    </>
                  )}
                </div>
              </Fragment>
            ))}
          </div>

          <div
            style={{
              position: 'absolute',
              left: '0',
              right: '0',
              top: '0',
              height: '84px',
              zIndex: '30',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '24px',
              padding: '0 28px',
              background: 'rgba(10,4,22,.86)',
            }}
          >
            <div style={{ width: '420px', display: 'flex', alignItems: 'baseline', gap: '14px' }}>
              <span className="m1" style={{ color: 'var(--soluk)' }}>
                Oda kodu
              </span>
              <span className={v.kodSinif} style={{ color: 'var(--ikinci)' }}>
                {v.kod}
              </span>
            </div>
            <h1 className="b2" style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
              {v.baslik}
            </h1>
            <div style={{ width: '420px' }}></div>
          </div>

          {v.panelVar && (
            <>
              <section
                className="pn"
                style={{
                  position: 'absolute',
                  left: '1224px',
                  top: '112px',
                  width: '348px',
                  height: '656px',
                  zIndex: '12',
                  padding: '22px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  overflow: 'hidden',
                }}
              >
                {v.lobi && (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <h2 className="b2" style={{ color: 'var(--ikinci)' }}>
                        {v.duzenAd}
                      </h2>
                      <p className="m2" style={{ color: 'var(--soluk)' }}>
                        {v.ozetLobi}
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <span className="b1">{v.n}</span>
                      <span className="m1">{v.kisiYazi}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '8px 4px' }}>
                      {v.dagilim.map((d, i) => (
                        <Fragment key={i}>
                          <div title={d.r.ad} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px' }}>
                            <Rozet rol={d.r} boy={38} />
                            <span className="m2">{d.s}</span>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                    <p className="m2" style={{ marginTop: 'auto', color: v.kuralRenk }}>
                      {v.kuralYazi}
                    </p>
                  </>
                )}
                {v.gece && (
                  <>
                    <h2 className="b2" style={{ color: 'var(--ikinci)' }}>
                      Telefonuna bak
                    </h2>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
                      <span className="b1">
                        {v.karar}/{v.kararTop}
                      </span>
                      <span className="m1" style={{ marginLeft: 'auto', color: 'var(--soluk)' }}>
                        {v.geceSure}
                      </span>
                    </div>
                    <p className="m1">{v.kararYazi}</p>
                    <div className="cub">
                      {v.kupler.map((k, i) => (
                        <Fragment key={i}>
                          <i className={k}></i>
                        </Fragment>
                      ))}
                    </div>
                    <p className="m2" style={{ marginTop: 'auto', color: 'var(--soluk)' }}>
                      {v.geceNot}
                    </p>
                  </>
                )}
                {v.tartisma && (
                  <>
                    <h2 className="b2" style={{ color: 'var(--ikinci)' }}>
                      Kalan süre
                    </h2>
                    <div className="b1" style={{ color: v.sureRenk }}>
                      {v.sure}
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button className="dg iki" onClick={v.sureEkle}>
                        +30 saniye
                      </button>
                    </div>
                    <p className="m1">Hayatta kalan: {v.yasayan}</p>
                    {v.susVar && (
                      <>
                        <p className="m1">Yarasa {v.susAd} kişisinin dilini tuttu. Bugün konuşamaz, oy verebilir.</p>
                      </>
                    )}
                    {v.titrekVar && (
                      <>
                        <p className="m1">Hayaletler bir evin ışığını titretiyor: {v.titrekAd}.</p>
                      </>
                    )}
                    <p className="m2" style={{ marginTop: 'auto', color: 'var(--soluk)' }}>
                      {v.oyKurali}
                    </p>
                  </>
                )}
                {v.oylama && (
                  <>
                    {v.oyVerme && (
                      <>
                        <h2 className="b2" style={{ color: 'var(--ikinci)' }}>
                          Oyunu ver
                        </h2>
                        <div className="b1" style={{ color: v.oykRenk }}>
                          {v.oyk}
                        </div>
                        <p className="m1">
                          {v.verilen} / {v.ovT} oy geldi
                        </p>
                        <div className="cub">
                          {v.oyKup.map((k, i) => (
                            <Fragment key={i}>
                              <i className={k}></i>
                            </Fragment>
                          ))}
                        </div>
                      </>
                    )}
                    {v.oyAcma && (
                      <>
                        <h2 className="b2" style={{ color: 'var(--ikinci)' }}>
                          Oylar geliyor
                        </h2>
                        <p className="m1">
                          {v.ovY} / {v.ovT} oy açıldı
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                          {v.onde.map((o, i) => (
                            <Fragment key={i}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <div className="m1" style={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <span>{o.ad}</span>
                                  <span>{o.s}</span>
                                </div>
                                <div style={{ height: '16px', background: 'var(--panel2)' }}>
                                  <div style={{ height: '16px', width: o.w, background: o.c, transition: 'width .4s' }}></div>
                                </div>
                              </div>
                            </Fragment>
                          ))}
                        </div>
                      </>
                    )}
                    <p className="m2" style={{ marginTop: 'auto', color: 'var(--soluk)' }}>
                      {v.oyKurali}
                    </p>
                  </>
                )}
                {v.son && (
                  <>
                    <h2 className="b2" style={{ color: 'var(--ikinci)' }}>
                      Kasabanın sırları
                    </h2>
                    <p className="m1">Rozetler evlerin üzerinde. Kalkan vampir, daire kasaba, çentikli kare yalnız demek.</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '8px 4px' }}>
                      {v.dagilim.map((d, i) => (
                        <Fragment key={i}>
                          <div title={d.r.ad} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px' }}>
                            <Rozet rol={d.r} boy={40} />
                            <span className="m2">{d.s}</span>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                  </>
                )}
              </section>
            </>
          )}

          {v.kartlarVar && (
            <>
              <div className="ust">
                <div className="simsek"></div>
                <h2 className="b1" style={{ textAlign: 'center' }}>
                  {v.kartBaslik}
                </h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '20px', maxWidth: '1500px' }}>
                  {v.kartlar.map((c, i) => (
                    <Fragment key={i}>
                      <div className="kart" style={{ width: c.w, height: c.h }}>
                        <div className="ic" style={{ animationDelay: c.gec }}>
                          <div
                            className="on pn"
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '8px',
                              padding: '10px',
                              textAlign: 'center',
                            }}
                          >
                            <div className="kr" style={{ color: c.r.renk }}>
                              <Karakter rol={c.r} boy={c.k} />
                            </div>
                            <div className="b3">{c.ad}</div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                              <Rozet rol={c.r} boy={30} />
                              <span className="m2" style={{ color: c.r.renk }}>
                                {c.r.ad}
                              </span>
                            </div>
                          </div>
                          <div className="ark pn" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span className="b1" style={{ color: 'var(--ikinci)' }}>
                              ?
                            </span>
                          </div>
                        </div>
                      </div>
                    </Fragment>
                  ))}
                </div>
                <p className="m1" style={{ maxWidth: '900px', textAlign: 'center' }}>
                  {v.kartAlt}
                </p>
              </div>
            </>
          )}

          {v.sonUst && (
            <>
              <div className="ust">
                <div aria-hidden="true">
                  {v.konfeti.map((k, i) => (
                    <Fragment key={i}>
                      <span className="knf" style={{ left: k.x, background: k.c, animationDelay: k.g, animationDuration: k.s }}></span>
                    </Fragment>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '30px' }}>
                  {v.kazananlar.map((r, i) => (
                    <Fragment key={i}>
                      <div className="kr" style={{ color: r.renk, animationDelay: r.gec }}>
                        <Karakter rol={r} boy={176} />
                      </div>
                    </Fragment>
                  ))}
                </div>
                <h2 className="b1" style={{ textAlign: 'center', color: v.sonRenk }}>
                  {v.sonBaslik}
                </h2>
                <p className="m1" style={{ maxWidth: '860px', textAlign: 'center' }}>
                  {v.sonYazi}
                </p>
                <button className="dg iki" onClick={v.sirlar}>
                  Herkesin rolünü göster
                </button>
              </div>
            </>
          )}

          <div
            style={{
              position: 'absolute',
              left: '0',
              right: '0',
              bottom: '0',
              height: '108px',
              zIndex: '30',
              display: 'flex',
              alignItems: 'center',
              gap: '22px',
              padding: '0 28px',
              background: 'rgba(10,4,22,.9)',
            }}
          >
            <div style={{ width: '72px', flex: 'none', color: '#FF6FB5' }} className="kr" aria-hidden="true">
              <Karakter rol={ROL.yarasa} boy={72} />
            </div>
            <p className={`m1 yzi y${v.yaziNo}`} style={{ flex: '1', minWidth: '0' }}>
              {v.anlatici}
            </p>
            {v.lobi && (
              <>
                <button className="dg iki" onClick={v.ayaraDon}>
                  Ayarlar
                </button>
              </>
            )}
            {v.oyunda && (
              <>
                <button className="dg iki" onClick={v.otoDegis} aria-pressed={v.oto}>
                  {v.otoYazi}
                </button>
              </>
            )}
            <button className="dg" onClick={v.ilerle} disabled={v.bekle} style={{ minWidth: '250px' }}>
              {v.dugme}
            </button>
          </div>
        </>
      )}

      <div style={{ position: 'absolute', right: '24px', top: '14px', zIndex: '40' }}>
        <SesTuslari v={v} />
      </div>
      {v.bildiri && (
        <p className="m1 bildiri" role="alert">
          {v.bildiri}
        </p>
      )}
      <div className={`gecis g${v.gecis}`} aria-hidden="true"></div>
    </div>
  );
}
