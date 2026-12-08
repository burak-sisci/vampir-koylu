// Gelen mesajları odalara dağıtır. Her bağlantı ya bir perdedir ya da bir oyuncu.
import { Odalar } from './odalar.js';

export function oyunSunucusu() {
  const gonder = (bag, o) => bag.yolla(JSON.stringify(o));
  const odalar = new Odalar(gonder);
  const saat = setInterval(() => odalar.vur(), 500);
  saat.unref?.();

  function mesaj(bag, ham) {
    // Saniyede en çok 20 mesaj; yanlış kod denemeleri ayrıca sınırlı
    const t = Date.now();
    if (t - (bag.dilim || 0) > 1000) { bag.dilim = t; bag.adet = 0; }
    if (++bag.adet > 20) return;
    let m; try { m = JSON.parse(ham); } catch { return; }
    if (!m || typeof m !== 'object') return;
    const hata = (yazi) => gonder(bag, { t: 'hata', yazi });
    const o = bag.oda && !bag.oda.kapandi ? bag.oda : null;

    if (m.t === 'nabiz') return gonder(bag, { t: 'nabiz' });
    if (m.t === 'kur') {
      if (o) return;
      const y = odalar.kur(m.ayar, bag.ip);
      if (y.hata) return hata(y.hata);
      bag.oda = y; bag.perde = true;
      gonder(bag, { t: 'perde', kod: y.kod, jeton: y.jeton });
      y.perdeBagla(bag, y.jeton); return;
    }
    if (m.t === 'perde' || m.t === 'don' || m.t === 'katil') {
      if (o) return;
      if ((bag.yanlis || 0) > 15 || (m.t === 'katil' && bag.ip && odalar.yanlisCok(bag.ip))) return hata('Çok fazla deneme oldu. Birkaç dakika sonra yeniden dene.');
      const y = odalar.bul(m.kod);
      if (!y) { bag.yanlis = (bag.yanlis || 0) + 1; if (bag.ip && m.t === 'katil') odalar.yanlisSay(bag.ip); return m.t === 'katil' ? hata('Bu kodla açık bir oda yok. Perdedeki kodu kontrol et.') : gonder(bag, { t: 'yok' }); }
      if (m.t === 'perde') { if (y.perdeBagla(bag, m.jeton)) { bag.oda = y; bag.perde = true; } else gonder(bag, { t: 'yok' }); return; }
      if (m.t === 'don') { const p = y.don(bag, m.jeton); if (p) { bag.oda = y; bag.oyuncu = p; } else gonder(bag, { t: 'yok' }); return; }
      const r = y.katil(bag, m.ad);
      if (r.hata) return hata(r.hata);
      bag.oda = y; bag.oyuncu = r.oyuncu;
      gonder(bag, { t: 'katildin', kod: y.kod, jeton: r.oyuncu.jeton }); return;
    }
    if (!o) return;
    if (bag.perde) {
      if (o.perde !== bag) return;
      if (m.t === 'ayar') o.ayarYap(m.ayar);
      else if (m.t === 'basla') { const h = o.basla(); if (h) hata(h); }
      else if (m.t === 'ilerle') o.ilerle(m.faz, m.tur, m.bolum);
      else if (m.t === 'sure') o.sureEkle(m.ek);
      else if (m.t === 'at') o.cikar(m.no, 'Yönetici seni odadan çıkardı.');
      else if (m.t === 'kapat') odalar.sil(o);
      return;
    }
    const p = bag.oyuncu;
    if (!p || p.bag !== bag) return;
    if (m.t === 'hazir') o.hazirOl(p);
    else if (m.t === 'sec') o.sec(p, m);
    else if (m.t === 'oy') o.oy(p, m);
    else if (m.t === 'can') o.can(p);
    else if (m.t === 'ayril') { if (o.faz === 'lobi') o.cikar(p.no); else o.koptu(bag); bag.oda = null; bag.oyuncu = null; }
  }
  function kapandi(bag) { if (bag.oda && !bag.oda.kapandi) bag.oda.koptu(bag); }
  return { odalar, mesaj, kapandi, dur: () => clearInterval(saat) };
}
