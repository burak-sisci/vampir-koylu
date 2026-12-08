// Botun gelen ekrana verdiği tepki. Testler de kullanır.
const rnd = (a) => a[Math.floor(Math.random() * a.length)];

export function botDavran(o, yolla) {
  if (o.faz === 'rol' && !o.hazir) yolla({ t: 'hazir' });
  if (o.faz === 'gece' && !o.secti && o.gorev) {
    const q = o.gorev, m = { t: 'sec', tur: o.tur, bolum: o.bolum, hedef: [], mod: '' };
    if (q.cadi) { if (q.cadi.sifa.length && Math.random() < .5) { m.mod = 'sifa'; m.hedef = [rnd(q.cadi.sifa).id]; } else if (q.cadi.zehir.length && Math.random() < .2) { m.mod = 'zehir'; m.hedef = [rnd(q.cadi.zehir).id]; } }
    else if (!q.istege || Math.random() < .4) while (m.hedef.length < q.kac) { const h = rnd(q.adaylar).id; if (!m.hedef.includes(h)) m.hedef.push(h); }
    yolla(m);
  }
  if (o.faz === 'oylama' && o.hak && !o.verdi) yolla({ t: 'oy', tur: o.tur, hedef: rnd(o.adaylar.slice(0, Math.max(3, Math.ceil(o.adaylar.length / 3)))).id });
}
