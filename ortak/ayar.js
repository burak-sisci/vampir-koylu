import { ROLLER, SABIT, KLASIK, onerilen, rolDagit } from './roller.js';

export const SINIR = { kisi: [5, 50], tsure: [30, 600], osure: [10, 180] };
export const VARSAYILAN = { tip: 'genis', secili: null, vsay: null, tsure: 90, osure: 30 };

const sayi = (v, [az, cok], yedek) => (Number.isFinite(v) ? Math.max(az, Math.min(cok, Math.round(v))) : yedek);

// Dışarıdan gelen ayarları güvenli hale getirir; bozuk alan varsayılana döner
export function ayarTemizle(a) {
  a = a && typeof a === 'object' ? a : {};
  const bilinen = new Set(ROLLER.map((r) => r.id));
  const secili = Array.isArray(a.secili) ? [...new Set([...SABIT, ...a.secili.filter((r) => bilinen.has(r))])] : null;
  return {
    tip: a.tip === 'klasik' ? 'klasik' : 'genis',
    secili,
    vsay: a.vsay == null ? null : sayi(a.vsay, [1, 24], null),
    tsure: sayi(a.tsure, SINIR.tsure, VARSAYILAN.tsure),
    osure: sayi(a.osure, SINIR.osure, VARSAYILAN.osure),
  };
}

export const kadroBul = (a, n) => (a.tip === 'klasik' ? KLASIK : a.secili || onerilen(n));
export const rolListesi = (a, n) => rolDagit(n, kadroBul(a, n), a.tip === 'genis' && !!a.secili, a.vsay);
