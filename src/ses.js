// 8-bit ses motoru: iki kare dalga, bir üçgen bas, bir gürültü kanalı. Ses dosyası yok, hepsi tarayıcıda üretilir.
const NOTA = { C:0, 'C#':1, D:2, Eb:3, E:4, F:5, 'F#':6, G:7, 'G#':8, A:9, Bb:10, B:11 };
const frek = n => { const m = /^([A-G][#b]?)(\d)$/.exec(n); return 440 * Math.pow(2, (NOTA[m[1]] - 9 + (m[2] - 4) * 12) / 12); };
const AKOR = { Am:['A2','E3','A3','C4','E4'], E:['E2','B2','G#3','B3','E4'], Dm:['D3','A2','A3','D4','F4'], F:['F2','C3','A3','C4','F4'], G:['G2','D3','G3','B3','D4'], C:['C3','G2','G3','C4','E4'], Bb:['Bb2','F3','Bb3','D4','F4'], A:['A2','E3','A3','C#4','E4'], Gm:['G2','D3','G3','Bb3','D4'] };
const PARCA = {
  kasaba: { bpm: 138, ses: .8, stil: 'polka', davul: 'k.s.k.s.', akor: 'Am E Dm Am F Am E Am F G Am Am Dm Am E Am', ezgi: [
    'A4 C5 E5 C5 A4 C5 E5 -','G#4 B4 E5 B4 G#4 B4 E5 -','A4 D5 F5 D5 A4 D5 F5 -','A4 C5 E5 D5 C5 B4 A4 -','F5 - E5 D5 C5 - D5 -','E5 - D5 C5 B4 - C5 -','D5 C5 B4 A4 G#4 A4 B4 G#4','A4 - E4 - A4 - . .',
    'A5 - F5 - C5 - F5 -','G5 - D5 - B4 - D5 -','E5 - C5 - A4 - C5 -','E5 D5 C5 B4 A4 - . .','D5 - F5 - A5 - F5 -','E5 - C5 - A4 - E4 -','G#4 B4 D5 F5 E5 D5 B4 G#4','A4 - - - A4 . . .'] },
  gece: { bpm: 88, ses: .85, stil: 'agir', davul: 'kk......', yanki: true, akor: 'Dm Dm Bb A Dm Gm A Dm', ezgi: [
    'D5 . . A4 . . F4 .','. . E4 . F4 . . .','D5 . . Bb4 . . F4 .','E4 . . C#5 . . . .','F5 . . D5 . . A4 .','Bb4 . . G4 . . D5 .','C#5 . E5 . C#5 . A4 .','D4 - - - . . . .'] },
  gun: { bpm: 112, ses: .7, stil: 'polka', davul: 'k.h.s.h.', akor: 'Dm G Dm C Dm Bb Am Dm', ezgi: [
    'D5 . F5 . A5 . G5 F5','G5 . D5 . B4 . D5 .','F5 E5 D5 . A4 . D5 .','E5 . C5 . G4 . . .','F5 . A5 . F5 . D5 .','D5 . F5 . D5 . Bb4 .','C5 . E5 D5 C5 . A4 .','D5 . . . D5 . . .'] },
  oylama: { bpm: 156, ses: .75, stil: 'kos', davul: 'khshkhss', akor: 'Am Am F F Dm Dm E E', ezgi: [
    'A4 E4 A4 B4 C5 B4 A4 E4','A4 E4 A4 B4 C5 D5 C5 B4','A4 F4 A4 C5 F5 C5 A4 F4','G5 F5 C5 A4 F4 A4 C5 F5','D5 A4 D5 E5 F5 E5 D5 A4','D5 A4 D5 F5 A5 F5 D5 A4','E5 B4 G#4 B4 E5 B4 G#4 B4','E5 F5 E5 D5 B4 G#4 E4 .'] }
};
Object.values(PARCA).forEach(p => { p.akor = p.akor.split(' '); p.nota = p.ezgi.flatMap(s => s.split(' ')); });

// Kanal araçları; canlı ve çevrimdışı bağlamda aynı çalışır
function calgi(ctx) {
  const re = new Float32Array(33), im = new Float32Array(33);
  for (let n = 1; n < 33; n++) re[n] = 2 * Math.sin(Math.PI * n * .25) / (Math.PI * n);
  const ceyrek = ctx.createPeriodicWave(re, im);
  const gur = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .6), ctx.sampleRate), v = gur.getChannelData(0);
  let son = 0; for (let i = 0; i < v.length; i++) { if (i % 4 === 0) son = Math.random() * 2 - 1; v[i] = son; }
  const ton = (cikis, t, f, sure, h, tip, son2) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    if (tip === 'ceyrek') o.setPeriodicWave(ceyrek); else o.type = tip || 'square';
    o.frequency.setValueAtTime(f, t); if (son2) o.frequency.exponentialRampToValueAtTime(son2, t + sure);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(h, t + .006); g.gain.setValueAtTime(h, t + Math.max(.007, sure * .45)); g.gain.linearRampToValueAtTime(0.0001, t + sure);
    o.connect(g); g.connect(cikis); o.start(t); o.stop(t + sure + .02);
  };
  const cit = (cikis, t, sure, h, hiz) => {
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = gur; s.playbackRate.value = hiz || 1;
    g.gain.setValueAtTime(h, t); g.gain.exponentialRampToValueAtTime(0.001, t + sure); s.connect(g); g.connect(cikis); s.start(t); s.stop(t + sure + .02);
  };
  const adim = (cikis, p, i, t) => {
    const d = 30 / p.bpm, k = i % p.nota.length, a = AKOR[p.akor[Math.floor(k / 8)]], s = k % 8, n = p.nota[k], z = p.davul[s];
    if (n !== '.' && n !== '-') { let u = 1; while (p.nota[k + u] === '-') u++; ton(cikis, t, frek(n), d * u * .92, .16, 'ceyrek'); if (p.yanki) ton(cikis, t + d * 1.5, frek(n), d * .7, .05, 'ceyrek'); }
    if (p.stil === 'agir') { if (s === 0) ton(cikis, t, frek(a[0]), d * 7.5, .22, 'triangle'); if (s % 2 === 0) ton(cikis, t, frek(a[2 + (s / 2) % 3]), d * 1.4, .035, 'square'); }
    else if (p.stil === 'kos') { ton(cikis, t, frek(a[0]) * (s % 2 ? 2 : 1), d * .8, .24, 'triangle'); }
    else { if (s % 2 === 0) ton(cikis, t, frek(a[s % 4 ? 1 : 0]), d * .9, .26, 'triangle'); else for (let j = 0; j < 3; j++) ton(cikis, t + j * d / 4, frek(a[2 + j]), d / 4, .05, 'square'); }
    if (z === 'k') ton(cikis, t, 150, .1, .3, 'triangle', 45); if (z === 's') cit(cikis, t, .11, .13, 1); if (z === 'h') cit(cikis, t, .035, .06, 2.4);
    return d;
  };
  const dizi = (cikis, t, l, d, h, tip) => l.split(' ').forEach((n, i) => { if (n !== '.') ton(cikis, t + i * d, frek(n), d * 1.1, h, tip || 'square'); });
  const can = (cikis, t) => [[523, .2], [1046, .1], [1570, .07], [2217, .05]].forEach(([f, h], i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = i ? 'square' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(h, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.5 - i * .25); o.connect(g); g.connect(cikis); o.start(t); o.stop(t + 1.6); });
  const EFEKT = {
    tik: (c, t) => { ton(c, t, 660, .05, .14); ton(c, t + .05, 990, .06, .14); },
    sec: (c, t) => ton(c, t, 784, .07, .14, 'ceyrek', 1175),
    ev: (c, t, x) => { ton(c, t, 260 + x * 14, .05, .16); ton(c, t + .05, (260 + x * 14) * 1.5, .08, .14); },
    gecis: (c, t) => dizi(c, t, 'A3 C4 E4 A4 C5 E5 A5', .045, .12),
    adim: (c, t) => { ton(c, t, 196, .06, .08); ton(c, t + .08, 185, .08, .08); },
    uluma: (c, t) => { ton(c, t, 290, .4, .2, 'triangle', 620); ton(c, t + .38, 620, .7, .2, 'triangle', 560); ton(c, t + 1.05, 560, .7, .16, 'triangle', 250); },
    horoz: (c, t) => { ton(c, t, 620, .12, .13, 'ceyrek', 760); ton(c, t + .15, 760, .12, .13, 'ceyrek', 820); ton(c, t + .3, 800, .2, .15, 'ceyrek', 1180); ton(c, t + .5, 1180, .5, .14, 'ceyrek', 640); },
    olum: (c, t) => { cit(c, t, .55, .32, .35); ton(c, t, 220, .7, .2, 'square', 48); dizi(c, t + .5, 'E4 Eb4 D4 C#4', .14, .12, 'ceyrek'); },
    kart: (c, t, x) => dizi(c, t, x % 2 ? 'D5 A5' : 'C5 G5', .07, .16),
    gong: (c, t) => dizi(c, t, 'D5 A4 D5 F5', .1, .15),
    tamtam: (c, t) => [0, .16, .32, .42, .52].forEach(x => { ton(c, t + x, 170, .12, .34, 'triangle', 60); cit(c, t + x, .05, .07, .6); }),
    oy: (c, t, x) => ton(c, t, 330 + x * 550, .08, .17, 'square', (330 + x * 550) * 1.25),
    kapi: (c, t) => { ton(c, t, 420, .35, .1, 'ceyrek', 250); cit(c, t + .4, .3, .34, .3); ton(c, t + .4, 110, .3, .3, 'triangle', 40); },
    bos: (c, t) => dizi(c, t, 'E4 . E4 . A3', .11, .13),
    can: (c, t) => { can(c, t); can(c, t + .7); can(c, t + 1.4); },
    bip: (c, t, x) => ton(c, t, x ? 880 : 1320, .09, .16),
    zafer: (c, t) => { dizi(c, t, 'A4 C#5 E5 A5 . E5 A5 C#6', .12, .18); dizi(c, t, 'A3 . E4 . A3 . E4 A4', .12, .16, 'triangle'); },
    yenilgi: (c, t) => { dizi(c, t, 'A4 G#4 G4 F#4 F4 E4 Eb4 D4', .16, .17, 'ceyrek'); ton(c, t + 1.28, 73, 1, .28, 'triangle', 55); }
  };
  return { adim, EFEKT };
}
// anahtar: ayarın tarayıcıda saklandığı ad, kapali: ilk açılışta sessiz mi
export function sesKur(anahtar = 'vk-ses', kapali = false) {
  const s = { d: 3, kapali, parca: null, kis: 1, ctx: null, uyanik: false };
  try { const k = JSON.parse(localStorage.getItem(anahtar)); if (k && k.d >= 0 && k.d <= 5) { s.d = Math.round(k.d); s.kapali = !!k.kapali; } } catch (e) {}
  let ana, muz, efk, c, i = 0, sonraki = 0, saat = null;
  const seviye = () => s.kapali ? 0 : Math.pow(s.d / 5, 1.6) * 1.8;
  const uygula = () => { if (s.ctx) ana.gain.setTargetAtTime(seviye(), s.ctx.currentTime, .03); try { localStorage.setItem(anahtar, JSON.stringify({ d: s.d, kapali: s.kapali })); } catch (e) {} };
  const sira = () => {
    if (!s.uyanik || s.ctx.state !== 'running' || !s.parca) return;
    if (sonraki < s.ctx.currentTime) sonraki = s.ctx.currentTime + .05;
    while (sonraki < s.ctx.currentTime + .25) { sonraki += c.adim(muz, PARCA[s.parca], i, sonraki); i++; }
  };
  const gizli = () => { if (document.hidden) { if (s.uyanik) s.ctx.suspend(); } else if (s.uyanik) s.ctx.resume(); };
  s.bagla = () => { document.addEventListener('visibilitychange', gizli); };
  s.bitir = () => { clearInterval(saat); document.removeEventListener('visibilitychange', gizli); if (s.ctx) { try { s.ctx.close(); } catch (e) {} s.ctx = null; s.uyanik = false; } };
  // Tarayıcılar ilk dokunuştan önce ses çalmaya izin vermez
  s.uyan = () => {
    if (s.uyanik) { if (s.ctx.state !== 'running') s.ctx.resume().catch(() => {}); return; }
    try {
      if (!s.ctx) {
        const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
        s.ctx = new A(); ana = s.ctx.createGain(); ana.gain.value = seviye(); muz = s.ctx.createGain(); muz.gain.value = s.parca ? PARCA[s.parca].ses * .55 * s.kis : .4; efk = s.ctx.createGain(); efk.gain.value = .9;
        const sik = s.ctx.createDynamicsCompressor(); muz.connect(ana); efk.connect(ana); ana.connect(sik); sik.connect(s.ctx.destination); c = calgi(s.ctx); saat = setInterval(sira, 60);
      }
      s.uyanik = true; const r = s.ctx.resume(); if (r && r.catch) r.catch(() => {});
    } catch (e) { s.uyanik = false; }
  };
  s.cal = (p, kis) => {
    s.kis = kis || 1;
    if (s.parca !== p) { s.parca = p; i = 0; if (s.ctx) sonraki = s.ctx.currentTime + .3; }
    if (s.ctx && p) muz.gain.setTargetAtTime(PARCA[p].ses * .55 * s.kis, s.ctx.currentTime, .12);
  };
  s.efekt = (ad, x, gec) => { if (s.uyanik && s.ctx) c.EFEKT[ad](efk, s.ctx.currentTime + .03 + (gec || 0), x || 0); };
  s.degis = y => { s.d = Math.max(0, Math.min(5, s.d + y)); s.kapali = false; uygula(); };
  s.kapat = () => { if (s.kapali || s.d === 0) { s.kapali = false; if (!s.d) s.d = 3; } else s.kapali = true; uygula(); };
  return s;
}
export function sesDeger(k) {
  const s = k.ses, sessiz = s.kapali || s.d === 0, yap = f => () => { s.uyan(); f(); s.efekt('tik'); k.forceUpdate(); };
  return {
    uyandir: () => s.uyan(), sesKapat: yap(s.kapat), sesKis: yap(() => s.degis(-1)), sesAc: yap(() => s.degis(1)),
    sesEtiket: sessiz ? 'Sesi aç' : 'Sesi kapat', sesOlcu: sessiz ? 'Ses kapalı' : 'Ses düzeyi 5 üzerinden ' + s.d,
    sesDip: s.d === 0, sesTavan: s.d === 5, sesCubuk: [1, 2, 3, 4, 5].map(x => !sessiz && x <= s.d ? 'd' : 'b'),
    sesYol: sessiz ? 'M7 3h1v1h-1zM8 4h1v1h-1zM9 5h1v1h-1zM10 6h1v1h-1zM10 3h1v1h-1zM9 4h1v1h-1zM8 5h1v1h-1zM7 6h1v1h-1z' : 'M8 3h1v4h-1zM10 1h1v8h-1z'
  };
}
