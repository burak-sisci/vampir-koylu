// Oyunun kuralları. Ağ ve zaman bilmez; yalnızca oyun durumu (g) ve oyuncu seçimleriyle çalışır.
// Oyuncular g.o dizisindeki sıralarıyla (koltuk numarası) anılır.
import { ROL, kural, karistir, rnd } from '../ortak/roller.js';

export const vampMi = (p) => ROL[p.rol].takim === 'vampir';
export const yasayanlar = (g) => g.o.filter((p) => p.yas);
const idler = (l) => l.map((p) => p.id);

export function yeniOyun(adlar, roller) {
  const l = karistir(roller);
  return {
    tur: 0,
    o: adlar.map((ad, id) => ({
      id, ad, rol: l[id], ilk: l[id], yas: true,
      ok: null, // Avcı'nın hedefi
      son: null, // Doktor'un bir önceki gece koruduğu
      sifa: l[id] === 'cadi', zehir: l[id] === 'cadi',
      hak: l[id] === 'canci' || l[id] === 'mezarci',
    })),
    av: [], sus: [], mezarOy: [], titrek: null, can: false,
    soytari: [], // sürülerek kazanan soytarılar
    sabah: null, oylama: null, bitti: null,
  };
}

export function geceBasla(g) {
  g.tur++;
  g.av = []; g.sus = []; g.mezarOy = []; g.titrek = null; g.can = false; g.sabah = null; g.oylama = null;
}

// Isırmaya katılanlar. Yarasa Terbiyecisi ancak geriye başka vampir kalmadıysa ısırır.
export function isiranlar(g) {
  const v = yasayanlar(g).filter(vampMi), asil = v.filter((p) => p.rol !== 'yarasa');
  return asil.length ? asil : v;
}

// Cadı en son uyanır: hayattaysa gecenin ikinci bir bölümü olur
export const ikinciBolumVar = (g) => yasayanlar(g).some((p) => p.rol === 'cadi');

const SUPHE = 'Kimden şüpheleniyorsun?';
const BOS = 'Seçimin bir şey değiştirmez ama ekranın ötekilerle aynı görünür.';

// Bir oyuncunun telefonunda çıkacak gece sorusu. null: yapacak bir şey yok, bekler.
// adaylar: seçilebilecek koltuklar, kac: kaç kişi seçilecek, istege: boş geçilebilir, bos: seçimin etkisi yok
export function gorev(g, id, bolum) {
  const me = g.o[id], a = yasayanlar(g), baska = a.filter((p) => p.id !== id);
  const suphe = (alt = BOS) => ({ soru: SUPHE, alt, adaylar: idler(baska), kac: 1, bos: true });
  if (!me.yas) return bolum === 1 ? { soru: 'Kimin ışığını titreteceksin?', alt: 'Öldün ama gitmedin. Hayaletlerin en çok seçtiği evin ışığı yarın perdede titreyecek.', adaylar: idler(a), kac: 1, hayalet: true } : null;

  if (bolum === 2) {
    if (me.rol !== 'cadi') return { soru: 'Sence bu gece kimin kapısı çalındı?', alt: BOS, adaylar: idler(baska), kac: 1, bos: true };
    if (!me.sifa && !me.zehir) return suphe('İki iksirin de bitti.');
    const ad = g.av.map((i) => g.o[i].ad).join(', ');
    return {
      soru: ROL.cadi.soru, alt: ad ? 'Bu gece saldırıya uğrayan: ' + ad + '.' : 'Bu gece kimseye saldırı yok.',
      adaylar: [], kac: 1, istege: true,
      cadi: { sifa: me.sifa ? g.av.slice() : [], zehir: me.zehir ? idler(baska) : [] },
    };
  }

  const q = { soru: ROL[me.rol].soru, alt: '', adaylar: idler(baska), kac: 1 };
  if (vampMi(me)) {
    const isirir = isiranlar(g).includes(me), k = kural(a.length).av;
    q.adaylar = idler(a.filter((p) => !vampMi(p)));
    q.ekip = idler(a.filter((p) => vampMi(p) && p.id !== id));
    q.isirir = isirir;
    if (isirir) { q.soru = ROL.vampir.soru; q.alt = k > 1 ? 'Bu gece en çok oy alan ' + k + ' kişi ısırılır.' : 'En çok vampirin seçtiği kişi ısırılır.'; }
    return q;
  }
  switch (me.rol) {
    case 'doktor':
      q.adaylar = idler(a.filter((p) => p.id !== me.son));
      if (me.son != null && g.o[me.son].yas) q.alt = g.o[me.son].ad + ' dün gece korundu, bu gece seçilemez.';
      return q;
    case 'avci':
      if (me.ok != null && g.o[me.ok].yas) q.alt = 'Okun şu an ' + g.o[me.ok].ad + ' kişisine dönük.';
      return q;
    case 'aynaci':
      if (baska.length < 2) return suphe();
      return { ...q, kac: 2, alt: 'İki kişi seç.' };
    case 'kurt':
      return g.tur % 2 ? suphe('Bu gece dolunay yok. Av yarın gece.') : q;
    case 'mezarci': {
      const olu = g.o.filter((p) => !p.yas && !g.mezarOy.includes(p.id));
      if (!me.hak) return suphe('Küreğini kullandın.');
      if (!olu.length) return suphe('Henüz açılacak mezar yok.');
      return { ...q, adaylar: idler(olu), istege: true, alt: 'Oyunda bir hakkın var. Kimseyi seçmezsen hakkın durur.' };
    }
    case 'cadi':
      return suphe('İksirlerini gecenin sonunda kullanacaksın.');
    case 'kahin': case 'ozan': case 'sarimsakci':
      return q;
    default:
      return suphe();
  }
}

// Telefondan gelen seçimi denetler. Geçersizse null, geçerliyse { hedef: [], mod } döner.
export function secimDenetle(g, id, bolum, gelen) {
  const q = gorev(g, id, bolum);
  if (!q || !gelen || !Array.isArray(gelen.hedef)) return null;
  const hedef = gelen.hedef;
  if (new Set(hedef).size !== hedef.length || hedef.some((h) => !Number.isInteger(h))) return null;
  if (q.cadi) {
    if (!gelen.mod) return hedef.length ? null : { hedef: [], mod: '' };
    if (gelen.mod !== 'sifa' && gelen.mod !== 'zehir') return null;
    return hedef.length === 1 && q.cadi[gelen.mod].includes(hedef[0]) ? { hedef, mod: gelen.mod } : null;
  }
  if (q.istege && !hedef.length) return { hedef: [], mod: '' };
  if (hedef.length !== q.kac || hedef.some((h) => !q.adaylar.includes(h))) return null;
  return { hedef, mod: '' };
}

// En çok seçilenler; eşitlikte kura
function enCok(oylar, adet) {
  const say = new Map();
  oylar.forEach((h) => say.set(h, (say.get(h) || 0) + 1));
  return karistir([...say.keys()]).sort((x, y) => say.get(y) - say.get(x)).slice(0, adet);
}
const sec = (s, p, i = 0) => s.get(p.id)?.hedef[i] ?? null;

function uyuyanlar(g, s) {
  const u = new Set();
  yasayanlar(g).filter((p) => p.rol === 'ozan').forEach((p) => { const h = sec(s, p); if (h != null && g.o[h].rol !== 'ozan') u.add(h); });
  return u;
}

// Birinci bölüm kapanınca: vampirlerin oyları kurbanlara dönüşür, Cadı bunu görür
export function avBelirle(g, s1) {
  const uyur = uyuyanlar(g, s1);
  const oylar = isiranlar(g).filter((p) => !uyur.has(p.id)).map((p) => sec(s1, p)).filter((h) => h != null);
  g.av = enCok(oylar, kural(yasayanlar(g).length).av);
}

function oldur(g, id, liste) {
  const p = g.o[id];
  if (!p.yas) return;
  p.yas = false; liste.push(id);
  if (p.rol === 'avci' && p.ok != null && g.o[p.ok].yas) oldur(g, p.ok, liste);
}

// s1, s2: koltuk -> { hedef, mod }. Önce avBelirle çağrılmış olmalı.
export function geceBitir(g, s1, s2 = new Map()) {
  const a = yasayanlar(g), uyur = uyuyanlar(g, s1), mesaj = {}, koru = new Set(), zehir = [], kurtAv = [];
  const yaz = (p, t) => { (mesaj[p.id] ||= []).push(t); };
  const uyudu = (p, t) => yaz(p, 'Bir ninni duydun ve uyuyakaldın. ' + t);
  const kim = (r, f) => a.filter((p) => p.rol === r).forEach((p) => f(p, sec(s1, p), !uyur.has(p.id)));
  const isiran = isiranlar(g), avcilar = isiran.filter((p) => !uyur.has(p.id));

  if (g.av.length === 0) isiran.filter((p) => uyur.has(p.id)).forEach((p) => uyudu(p, 'Bu gece ava çıkamadın.'));
  kim('doktor', (p, h, uyanik) => { p.son = null; if (h == null) return; if (!uyanik) return uyudu(p, 'Kimseyi koruyamadın.'); p.son = h; koru.add(h); });
  kim('avci', (p, h, uyanik) => { if (h == null) return; if (uyanik) p.ok = h; else uyudu(p, 'Okunun yönü değişmedi.'); });
  kim('yarasa', (p, h, uyanik) => { if (h == null || isiran.includes(p)) return; if (uyanik) g.sus.push(h); else uyudu(p, 'Yarasan kafeste kaldı.'); });
  kim('kahin', (p, h, uyanik) => {
    if (h == null) return;
    if (!uyanik) return uyudu(p, 'Küren karanlık kaldı.');
    yaz(p, g.o[h].ad + (vampMi(g.o[h]) && g.o[h].rol !== 'kont' ? ' bir vampir.' : ' vampir görünmüyor.'));
  });
  kim('aynaci', (p, h, uyanik) => {
    const h2 = sec(s1, p, 1);
    if (h == null || h2 == null) return;
    if (!uyanik) return uyudu(p, 'Aynan buğulu kaldı.');
    const t = ROL[g.o[h].rol].takim, u = ROL[g.o[h2].rol].takim;
    yaz(p, g.o[h].ad + ' ile ' + g.o[h2].ad + (t === u && t !== 'yalniz' ? ' aynı tarafta.' : ' farklı taraflarda.'));
  });
  kim('sarimsakci', (p, h, uyanik) => {
    if (h == null) return;
    if (!uyanik) return uyudu(p, 'Sarımsak elinde kaldı.');
    yaz(p, g.av.includes(h) ? 'Sarımsak işe yaradı. Kapıdan kaçan: ' + rnd(avcilar).ad + '.' : 'O kapıya vampir uğramadı.');
  });
  kim('mezarci', (p, h, uyanik) => {
    if (h == null || !p.hak || g.o[h].yas) return;
    if (!uyanik) return uyudu(p, 'Mezar kapalı kaldı, hakkın duruyor.');
    p.hak = false; if (!g.mezarOy.includes(h)) g.mezarOy.push(h);
    yaz(p, g.o[h].ad + ' bugün oy kullanacak.');
  });
  if (g.tur % 2 === 0) kim('kurt', (p, h, uyanik) => { if (h == null) return; if (uyanik) kurtAv.push(h); else uyudu(p, 'Dolunay sensiz battı.'); });
  a.filter((p) => p.rol === 'cadi').forEach((p) => {
    const x = s2.get(p.id);
    if (!x || !x.mod || x.hedef[0] == null) return;
    if (uyur.has(p.id)) return uyudu(p, 'İksirler yerinde duruyor.');
    if (x.mod === 'sifa' && p.sifa) { p.sifa = false; koru.add(x.hedef[0]); }
    if (x.mod === 'zehir' && p.zehir) { p.zehir = false; zehir.push(x.hedef[0]); }
  });

  const olen = []; let kurtulan = 0;
  g.av.forEach((h) => {
    const p = g.o[h];
    if (koru.has(h)) { kurtulan++; return; }
    if (p.rol === 'lanetli') { p.rol = 'vampir'; yaz(p, 'Isırıldın ama ölmedin. Artık vampirlerdensin.'); return; }
    oldur(g, h, olen);
  });
  kurtAv.forEach((h) => { if (koru.has(h)) kurtulan++; else oldur(g, h, olen); });
  zehir.forEach((h) => oldur(g, h, olen));

  // Hayaletler: gece başında ölü olanların seçimi
  const hayalet = g.o.filter((p) => !p.yas && !a.includes(p)).map((p) => sec(s1, p)).filter((h) => h != null && g.o[h].yas);
  g.titrek = enCok(hayalet, 1)[0] ?? null;
  g.sus = [...new Set(g.sus)].filter((h) => g.o[h].yas);
  g.sabah = { olen, kurtulan: kurtulan > 0, mesaj };
  g.bitti = kazanan(g);
  return g.sabah;
}

export const oyVerebilir = (g, id) => g.o[id].yas || g.mezarOy.includes(id);
export const oyDenetle = (g, id, h) => Number.isInteger(h) && h !== id && !!g.o[h]?.yas && oyVerebilir(g, id);

export function canCal(g, id) {
  const p = g.o[id];
  if (!p.yas || p.rol !== 'canci' || !p.hak) return false;
  p.hak = false; g.can = true;
  g.oylama = { oylar: [], hak: kural(yasayanlar(g).length).surgun, say: {}, sira: [], surgun: [], can: true, giden: [] };
  return true;
}

// oylar: koltuk -> hedef koltuk
export function oySay(g, oylar) {
  const l = karistir([...oylar]).map(([kim, hedef]) => ({ hedef, agirlik: g.o[kim].yas && g.o[kim].rol === 'baskan' ? 2 : 1 }));
  const say = {}, hak = kural(yasayanlar(g).length).surgun;
  l.forEach((x) => { say[x.hedef] = (say[x.hedef] || 0) + x.agirlik; });
  const sira = Object.keys(say).map(Number).sort((x, y) => say[y] - say[x]);
  let surgun = sira.slice(0, hak);
  if (sira.length > hak) { const sinir = say[sira[hak]]; surgun = surgun.filter((h) => say[h] > sinir); }
  g.oylama = { oylar: l, hak, say, sira, surgun, can: false, giden: [] };
  return g.oylama;
}

export function surgunEt(g) {
  const l = [];
  g.oylama.surgun.forEach((h) => { if (g.o[h].yas && g.o[h].rol === 'soytari') g.soytari.push(h); oldur(g, h, l); });
  g.oylama.giden = l;
  g.bitti = kazanan(g);
  return l;
}

export function kazanan(g) {
  const a = yasayanlar(g), v = a.filter(vampMi).length, k = a.filter((p) => p.rol === 'kurt').length;
  if (!a.length) return 'kimse';
  if (k && a.length <= 2) return 'kurt';
  if (!v && !k) return 'kasaba';
  if (!k && v >= a.length - v) return 'vampir';
  return null;
}

export const kazandiMi = (g, id) => g.soytari.includes(id) || g.bitti === ROL[g.o[id].rol].takim || (g.bitti === 'kurt' && g.o[id].rol === 'kurt' && g.o[id].yas);
