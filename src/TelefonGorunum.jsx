import { Fragment } from 'react';
import { AY, YARASA, tepeler } from './cizim.js';
import { Karakter, Rozet, Yildizlar, SesTuslari } from './parcalar.jsx';

const DAG = tepeler(98, 18, 9, 6, 2.2);

export default function TelefonGorunum({ v }) {
  return (
    <div className={`vk tel bit s-${v.sahne}`} onPointerDown={v.uyandir} style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          height: '60px',
          flex: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          padding: '0 12px 0 20px',
        }}
      >
        <span className="b3" style={{ color: 'var(--ikinci)', whiteSpace: 'nowrap' }}>
          {v.ust}
        </span>
        <SesTuslari v={v} />
      </div>
      <div className="serit" aria-hidden="true">
        <div className="gok gk1"></div>
        <div className="gok gk2"></div>
        <div className="gok gk3"></div>
        <div className="yz">
          <Yildizlar />
        </div>
        <div className="ay">
          <svg className="sp" viewBox="0 0 20 20" style={{ width: '100%', height: '100%' }}>
            <path className="yuz" d={AY}></path>
            <path className="kra" d="M5 6h3v2h-3zM12 4h2v2h-2zM11 11h4v3h-4zM5 13h2v2h-2z"></path>
          </svg>
        </div>
        <div className="dg1">
          <svg className="sp" viewBox="0 0 98 18" preserveAspectRatio="none" style={{ width: '100%', height: '100%' }}>
            <path className="d1" d={DAG}></path>
          </svg>
        </div>
        {v.yarasaVar && (
          <>
            <div className="yr ucus" style={{ left: '0', top: '26px' }}>
              <div style={{ position: 'relative', width: '44px' }}>
                <svg className="sp k0" viewBox="0 0 12 6" style={{ width: '100%' }}>
                  <path d={YARASA[0].d0} fill="#FFF6DF"></path>
                  <path d={YARASA[0].d1} fill="#FF4558"></path>
                </svg>
                <svg className="sp k1" viewBox="0 0 12 6" style={{ width: '100%' }}>
                  <path d={YARASA[1].d0} fill="#FFF6DF"></path>
                  <path d={YARASA[1].d1} fill="#FF4558"></path>
                </svg>
              </div>
            </div>
          </>
        )}
        {v.gecitVar && (
          <>
            <div className="gecit">
              {v.gecit.map((r, i) => (
                <Fragment key={i}>
                  <div style={{ width: '70px', display: 'flex', justifyContent: 'center' }}>
                    <div className="kr" style={{ color: r.renk, animationDelay: r.gec }}>
                      <Karakter rol={r} boy={54} />
                    </div>
                  </div>
                </Fragment>
              ))}
            </div>
          </>
        )}
      </div>

      <main className="govde">
        {v.katil && (
          <form id="katil" onSubmit={v.gonder} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h1 className="b1" style={{ textAlign: 'center' }}>
              Vampir Köylü
            </h1>
            <p className="m1" style={{ textAlign: 'center', color: 'var(--soluk)' }}>
              Perdede yazan kodu gir. Adın, kasabadaki evinin üstünde görünecek.
            </p>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }} className="m1">
              Oda kodu
              <input
                className="alan"
                value={v.kod}
                onChange={v.kodYaz}
                maxLength="9"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck="false"
                placeholder="Örnek: KAN-137"
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }} className="m1">
              Adın
              <input
                className="alan"
                value={v.ad}
                onChange={v.adYaz}
                maxLength="10"
                autoComplete="off"
                enterKeyHint="go"
                placeholder="En çok 10 harf"
              />
            </label>
            <button type="submit" hidden />
            {v.hata && (
              <p className="m1 kut" role="alert" style={{ boxShadow: 'inset 0 0 0 3px var(--ana)' }}>
                {v.hata}
              </p>
            )}
            <a className="m1" href="/rehber" style={{ textAlign: 'center', padding: '10px' }}>
              Nasıl oynanır?
            </a>
          </form>
        )}

        {v.lobi && (
          <>
            <h1 className="b1">Evin hazır, {v.adim}</h1>
            <p className="m1">Perdede adını görüyorsan kasabadasın. Yönetici başlatınca rolün bu ekrana gelecek.</p>
            <p className="m1 kut">Kasabada {v.kisi} kişi var.</p>
            <p className="m1" style={{ color: 'var(--soluk)' }}>
              Oyun boyunca ekranını kimseye gösterme ve bu sayfayı kapatma. Yanlışlıkla kapatırsan aynı adresi yeniden aç, kaldığın yerden sürer.
            </p>
            <button className="dg iki" onClick={v.ayril} style={{ marginTop: 'auto' }}>
              Odadan ayrıl
            </button>
          </>
        )}

        {v.rol && (
          <>
            <h1 className="b1">Rolün geldi</h1>
            <p className="m1" style={{ color: 'var(--soluk)' }}>
              Ekranını kimse görmesin. Alttaki düğmeye basılı tuttuğun sürece rolün görünür, bırakınca kaybolur.
            </p>
            <div style={{ flex: '1', minHeight: '0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="pn" style={{ width: '190px', height: '250px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="kr" style={{ color: 'var(--ikinci)' }}>
                  <span className="b1" style={{ fontSize: '72px' }}>
                    ?
                  </span>
                </div>
              </div>
            </div>
          </>
        )}

        {v.secim && (
          <>
            <h1 className="b2">{v.soru}</h1>
            {v.altVar && (
              <>
                <p className="m1" style={{ color: 'var(--soluk)' }}>
                  {v.alt}
                </p>
              </>
            )}
            {v.cadi && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' }}>
                  {v.modlar.map((m, i) => (
                    <Fragment key={i}>
                      <button className="kisi" onClick={m.sec} aria-pressed={m.p} disabled={m.yok} style={{ opacity: m.o }}>
                        {m.ad}
                      </button>
                    </Fragment>
                  ))}
                </div>
              </>
            )}
            <div style={{ flex: '1', minHeight: '0', overflowY: 'auto', padding: '6px 2px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '10px 8px' }}>
                {v.adaylar.map((k) => (
                  <Fragment key={k.id}>
                    <button className="kisi" onClick={k.sec} aria-pressed={k.p} style={{ animationDelay: k.g }}>
                      {k.ad}
                    </button>
                  </Fragment>
                ))}
              </div>
            </div>
          </>
        )}

        {v.bekle && (
          <>
            <div
              style={{
                flex: '1',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '26px',
                textAlign: 'center',
              }}
            >
              <div className="nokta" aria-hidden="true">
                <i></i>
                <i style={{ animationDelay: '.2s' }}></i>
                <i style={{ animationDelay: '.4s' }}></i>
              </div>
              <h1 className="b1">{v.bekleBaslik}</h1>
              <p className="m1" style={{ color: 'var(--soluk)' }}>
                {v.bekleYazi}
              </p>
            </div>
          </>
        )}

        {v.sonuc && (
          <>
            <h1 className="b1">{v.sonucBaslik}</h1>
            {v.mesajlar.map((m, i) => (
              <Fragment key={i}>
                <p className="m1 kut" style={{ boxShadow: 'inset 0 0 0 3px var(--ikinci)' }}>
                  {m.t}
                </p>
              </Fragment>
            ))}
            <div style={{ flex: '1', minHeight: '0', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {v.gidenler.map((c, i) => (
                <Fragment key={i}>
                  <div
                    className="kut"
                    style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 'none', animation: `belir .5s ${c.g} both` }}
                  >
                    <div style={{ color: c.r.renk }}>
                      <Karakter rol={c.r} boy={56} />
                    </div>
                    <div style={{ flex: '1', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span className="b3">{c.ad}</span>
                      <span className="m1" style={{ color: c.r.renk }}>
                        {c.r.ad}
                      </span>
                    </div>
                    <Rozet rol={c.r} boy={40} />
                  </div>
                </Fragment>
              ))}
              <p className="m1" style={{ color: 'var(--soluk)' }}>
                {v.sonucYazi}
              </p>
            </div>
          </>
        )}

        {v.gun && (
          <>
            <h1 className="b1">Meydanda konuşun</h1>
            <div className="b1" style={{ color: 'var(--ikinci)', fontSize: '46px' }} aria-label="Kalan süre">
              {v.sure}
            </div>
            <p className="m1">Hayatta kalan: {v.yasayan}</p>
            {v.susVar && (
              <>
                <p className="m1 kut">{v.susYazi}</p>
              </>
            )}
            {v.titrekVar && (
              <>
                <p className="m1 kut">Hayaletler {v.titrekAd} kişisinin ışığını titretiyor. Bir şey biliyor olabilirler, sıkılmış da.</p>
              </>
            )}
            {v.canVar && (
              <>
                <button className="dg iki" onClick={v.canCal} style={{ marginTop: 'auto' }}>
                  Çanı çal, sürgünü iptal et
                </button>
              </>
            )}
          </>
        )}

        {v.son && (
          <>
            <div aria-hidden="true">
              {v.konfeti.map((k, i) => (
                <Fragment key={i}>
                  <span className="knf" style={{ left: k.x, background: k.c, animationDelay: k.g }}></span>
                </Fragment>
              ))}
            </div>
            <div
              style={{
                flex: '1',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '18px',
                textAlign: 'center',
              }}
            >
              <div className="kr" style={{ color: v.ben.renk }}>
                <Karakter rol={v.ben} boy={144} />
              </div>
              <h1 className="b1">{v.sonBaslik}</h1>
              <p className="m1">{v.sonYazi}</p>
            </div>
          </>
        )}
      </main>

      {v.gor && (
        <>
          <div className="ort">
            <div
              className="cvr pn"
              style={{ width: '320px', padding: '24px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}
            >
              <div className="kr" style={{ color: v.ben.renk }}>
                <Karakter rol={v.ben} boy={144} />
              </div>
              <h2 className="b1" style={{ color: v.ben.renk }}>
                {v.ben.ad}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Rozet rol={v.ben} boy={44} />
                <span className="m1">{v.ben.takimAd}</span>
              </div>
              <p className="m1">{v.ben.guc}</p>
              {v.ekipVar && (
                <>
                  <p className="m1" style={{ color: 'var(--ikinci)' }}>
                    Öteki vampirler: {v.ekip}
                  </p>
                </>
              )}
            </div>
          </div>
        </>
      )}

      {v.bildiri && (
        <p className="m2 bildiri" role="status">
          {v.bildiri}
        </p>
      )}
      <div className="alt" style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '10px', padding: '0 16px 10px' }}>
        {v.bakVar && (
          <>
            <button
              className="dg iki bas"
              onPointerDown={v.gorAc}
              onPointerUp={v.gorKapa}
              onPointerLeave={v.gorKapa}
              onPointerCancel={v.gorKapa}
              onBlur={v.gorKapa}
              onKeyDown={v.gorTus}
              onKeyUp={v.gorKapa}
              onContextMenu={v.engel}
              style={{ flex: v.bakFlex, minHeight: '60px' }}
            >
              {v.bakYazi}
            </button>
          </>
        )}
        {v.anaVar && (
          <>
            <button className="dg" onClick={v.ilerle} disabled={v.kilit} style={{ flex: '1', minHeight: '60px' }}>
              {v.dugme}
            </button>
          </>
        )}
      </div>
      <div className={`gecis g${v.gecis}`} aria-hidden="true"></div>
    </div>
  );
}
