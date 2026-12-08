import './cizim.js'; // rollere çizimlerini ekler

// Renk katmanlarından oluşan piksel çizim
export const Yollar = ({ o, n = 10 }) => Array.from({ length: n }, (_, i) => o['d' + i] && <path key={i} d={o['d' + i]} fill={o['c' + i]} />);

export const Karakter = ({ rol, boy }) => (
  <svg className="sp" aria-hidden="true" viewBox="0 0 16 16" style={{ width: boy, height: boy }}>
    <Yollar o={rol.kar} />
  </svg>
);

// Rozetin dış şekli tarafı gösterir: kalkan vampir, daire kasaba, çentikli kare yalnız
export const Rozet = ({ rol, boy }) => (
  <svg className="sp" aria-hidden="true" viewBox="0 0 20 20" style={{ width: boy, height: boy }}>
    <path d={rol.rz.a} fill="#140F2D" />
    <path d={rol.rz.b} fill={rol.renk} />
    <path d={rol.rz.w} fill="#FFFFFF" />
    <path d={rol.rz.k} fill="#140F2D" />
    <path d={rol.rz.r} fill="#E8304A" />
  </svg>
);

export const Yildizlar = () =>
  Array.from({ length: 34 }, (_, i) => (
    <i key={i} style={{ left: (((i * 37.7) % 100) | 0) + '%', top: ((i * 53) % 62) + '%', animationDelay: -((i * 0.43) % 2.6).toFixed(1) + 's' }} />
  ));

export const Harfler = ({ yazi }) =>
  [...yazi].map((c, i) => (
    <span key={i} style={{ animationDelay: (i * 0.12).toFixed(2) + 's' }}>
      {c}
    </span>
  ));

export const SesTuslari = ({ v }) => (
  <div className="ss" role="group" aria-label="Ses">
    <button onClick={v.sesKapat} aria-label={v.sesEtiket} title={v.sesEtiket}>
      <svg className="sp" aria-hidden="true" viewBox="0 0 12 10" style={{ width: 30, height: 25 }}>
        <path d="M5 0h1v10h-1zM4 1h1v8h-1zM3 2h1v6h-1zM0 3h3v4h-3z" fill="currentColor" />
        <path d={v.sesYol} fill="currentColor" />
      </svg>
    </button>
    <button onClick={v.sesKis} disabled={v.sesDip} aria-label="Sesi kıs" title="Sesi kıs">
      -
    </button>
    <span className="cbk" role="img" aria-label={v.sesOlcu}>
      {v.sesCubuk.map((c, i) => (
        <i key={i} className={c} />
      ))}
    </span>
    <button onClick={v.sesAc} disabled={v.sesTavan} aria-label="Sesi yükselt" title="Sesi yükselt">
      +
    </button>
  </div>
);
