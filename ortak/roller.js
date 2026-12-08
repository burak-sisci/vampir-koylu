// Roller, kişi sayısına göre dağıtım ve köy düzenleri. Hem sunucu hem tarayıcı kullanır.
export const ROLLER = [
  { id:'vampir', ad:'Vampir', takim:'vampir', renk:'#FF4558', zaman:'Her gece', guc:'Öteki vampirlerle birlikte bir kurban seçer.', ipucu:'Takım arkadaşını ilk gün savunma. Biri yakalanınca ikiniz de yanarsınız.', soru:'Kimi ısıracaksınız?', basla:5 },
  { id:'kont', ad:'Kont', takim:'vampir', renk:'#D06BFF', zaman:'Sürekli', guc:'Vampirlerle avlanır. Kâhin ona baktığında vampir olduğunu göremez.', ipucu:'Kâhin seni aklarsa bunu yüksek sesle söylet.', soru:'Kimi ısıracaksınız?', basla:10, yeni:true },
  { id:'yarasa', ad:'Yarasa Terbiyecisi', takim:'vampir', renk:'#FF6FB5', zaman:'Her gece', guc:'Vampirdir. Bir eve yarasa yollar, o kişi ertesi gün konuşamaz ama oy verir.', ipucu:'En iyi konuşanı sustur, en şüphelendiğin kişiyi değil.', soru:'Yarasan kimi sustursun?', basla:16, yeni:true },
  { id:'koylu', ad:'Köylü', takim:'kasaba', renk:'#E3B778', zaman:'Gündüz', guc:'Özel gücü yoktur. Silahı dikkati ve oyudur.', ipucu:'Kimin kime hiç oy vermediğini aklında tut.', soru:'Kimden şüpheleniyorsun?', basla:5 },
  { id:'kahin', ad:'Kâhin', takim:'kasaba', renk:'#6FB2FF', zaman:'Her gece', guc:'Bir kişinin vampir olup olmadığını öğrenir.', ipucu:'Bildiğini hemen söylersen ertesi geceye çıkamazsın.', soru:'Küren kimi göstersin?', basla:5 },
  { id:'doktor', ad:'Doktor', takim:'kasaba', renk:'#F4F7FF', zaman:'Her gece', guc:'Bir kişiyi o geceki saldırılardan korur. Aynı kişiyi iki gece üst üste koruyamaz.', ipucu:'Kendini de koruyabilirsin, ama yalnızca gece aşırı.', soru:'Bu gece kimi koruyacaksın?', basla:5 },
  { id:'avci', ad:'Avcı', takim:'kasaba', renk:'#5FCB5A', zaman:'Ölünce', guc:'Her gece okunu birine doğrultur. Ölürse ya da sürülürse ok o kişiyi vurur.', ipucu:'Okunu her gece güncelle, eski hedef masum çıkmış olabilir.', soru:'Okun kime dönük kalsın?', basla:8 },
  { id:'cadi', ad:'Cadı', takim:'kasaba', renk:'#B6F03C', zaman:'Oyunda iki kez', guc:'Bir şifa, bir zehir iksiri vardır. Gecenin sonunda kurbanı görür, kurtarabilir ya da birini zehirler.', ipucu:'Şifayı ilk geceye harcama, zehri de son güne saklama.', soru:'İksirini kullanacak mısın?', basla:10 },
  { id:'baskan', ad:'Kasaba Başkanı', takim:'kasaba', renk:'#FFD23F', zaman:'Gündüz', guc:'Oyu iki oy sayılır. Kimliği gizlidir.', ipucu:'Sayım tutmuyorsa herkes seni aramaya başlar, oyunu erken kullan.', soru:'Kimden şüpheleniyorsun?', basla:12, yeni:true },
  { id:'ozan', ad:'Ozan', takim:'kasaba', renk:'#1FC7A0', zaman:'Her gece', guc:'Bir evin önünde ninni çalar. Ev sahibi o gece gücünü kullanamaz.', ipucu:'Ninni çaldığın gece kimse ölmediyse doğru kapıdasın.', soru:'Kimin kapısında çalacaksın?', basla:13, yeni:true },
  { id:'aynaci', ad:'Aynacı', takim:'kasaba', renk:'#4FE3E8', zaman:'Her gece', guc:'İki kişiye ayna tutar ve aynı tarafta olup olmadıklarını öğrenir.', ipucu:'Emin olduğun birini hep aynanın bir yanına koy.', soru:'Aynayı hangi iki kişiye tutacaksın?', basla:14, yeni:true },
  { id:'sarimsakci', ad:'Sarımsakçı', takim:'kasaba', renk:'#A8F0C6', zaman:'Her gece', guc:'Bir kapıya sarımsak asar. Vampirler o eve saldırırsa içlerinden birinin adını öğrenir.', ipucu:'Vampirin yerinde olsan kimi seçerdin? Oraya as.', soru:'Sarımsağı kimin kapısına asacaksın?', basla:16, yeni:true },
  { id:'lanetli', ad:'Lanetli', takim:'kasaba', renk:'#A58BFF', zaman:'Isırılınca', guc:'Köylü gibi başlar. Vampirler ısırırsa ölmez, vampir olur.', ipucu:'Taraf değiştirdiğini yalnızca telefonun söyler. Yüzün söylemesin.', soru:'Kimden şüpheleniyorsun?', basla:17, yeni:true },
  { id:'mezarci', ad:'Mezarcı', takim:'kasaba', renk:'#9FB0BF', zaman:'Oyunda bir kez', guc:'Bir mezar açar. Seçtiği ölü, ertesi günkü oylamada oy kullanır.', ipucu:'Oyların başa baş olduğu günü bekle.', soru:'Hangi mezarı açacaksın?', basla:19, yeni:true },
  { id:'canci', ad:'Çancı', takim:'kasaba', renk:'#E89A2E', zaman:'Oyunda bir kez', guc:'Gündüz çanı çalar ve o günkü sürgünü iptal eder.', ipucu:'Kasaba yanlış kişiye yürürken çal. Doğru kişiyse sus.', soru:'Kimden şüpheleniyorsun?', basla:20, yeni:true },
  { id:'soytari', ad:'Soytarı', takim:'yalniz', renk:'#FF8A3D', zaman:'Gündüz', guc:'Kasaba onu sürerse tek başına kazanır. Oyun ötekiler için sürer.', ipucu:'Fazla şüpheli davranan soytarıya kimse oy vermez.', soru:'Kimden şüpheleniyorsun?', basla:9, yeni:true },
  { id:'kurt', ad:'Kurt Adam', takim:'yalniz', renk:'#D09A7C', zaman:'Çift geceler', guc:'İki gecede bir tek başına avlanır. Son iki kişiden biri olursa kazanır.', ipucu:'Vampirleri bulmak senin de işine gelir, kasabaya yardım et.', soru:'Bu dolunayda kimi avlayacaksın?', basla:22, yeni:true }
];
export const ROL = Object.fromEntries(ROLLER.map(r => [r.id, r]));
export const TAKIM = { vampir:'Vampirler', kasaba:'Kasaba', yalniz:'Yalnızlar' };
const ESIK = [[5,'kahin'],[5,'doktor'],[8,'avci'],[9,'soytari'],[10,'cadi'],[12,'baskan'],[13,'ozan'],[14,'aynaci'],[16,'sarimsakci'],[17,'lanetli'],[19,'mezarci'],[20,'canci'],[22,'kurt'],[26,'doktor'],[28,'kahin'],[32,'avci'],[36,'aynaci'],[40,'ozan'],[44,'sarimsakci']];
export function vampirSayisi(n) { return n <= 7 ? 1 : Math.max(2, Math.round(n / 6)); }
export const KLASIK = ROLLER.filter(r => !r.yeni).map(r => r.id);
export const SABIT = ['vampir', 'koylu'];
export const onerilen = n => ROLLER.filter(r => r.basla <= n).map(r => r.id);
// kadro: oyuna girebilecek roller. elle: yönetici seçtiyse kişi eşiğine bakılmaz, yer olduğu sürece hepsi girer
// Vampirler hiçbir zaman oyuncuların yarısına ulaşamaz, yoksa oyun başlamadan biter
export const vampirTavan = n => Math.floor((n - 1) / 2);
export const vampirEtkin = (n, v) => Math.max(1, Math.min(v || vampirSayisi(n), vampirTavan(n)));
export function rolDagit(n, kadro, elle, vs) {
  const v = vampirEtkin(n, vs), l = [], acik = r => !kadro || kadro.includes(r), gorulen = {};
  if (acik('kont') && v >= 2 && (elle || n >= 10)) l.push('kont');
  if (acik('yarasa') && v >= l.length + 2 && (elle || n >= 16)) l.push('yarasa');
  while (l.length < v) l.unshift('vampir');
  ESIK.forEach(([e, r]) => { const ilk = !gorulen[r]; gorulen[r] = true; if (acik(r) && l.length < n && (n >= e || (elle && ilk))) l.push(r); });
  while (l.length < n) l.push('koylu');
  return l;
}
// Vampir dışındaki seçili karakterlerin hepsinin oyuna girdiği en küçük kişi sayısı
export function enAz(kadro, vs) { for (let n = 5; n <= 50; n++) { const l = rolDagit(n, kadro, true, vs); if (kadro.every(r => r === 'koylu' || ROL[r].takim === 'vampir' || l.includes(r))) return n; } return 50; }
// Kalabalık kuralı: hayatta kalan sayısına göre gecelik kurban ve günlük sürgün
export function kural(yasayan) {
  if (yasayan > 30) return { av: 4, surgun: 4 };
  if (yasayan > 16) return { av: 2, surgun: 2 };
  return { av: 1, surgun: 1 };
}
export const rnd = a => a[Math.floor(Math.random() * a.length)];
export function karistir(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Köy düzenleri: perde üzerinde 1180 x 660 alan (x 20-1200, y 116-776). x,y = evin merkezi.
export const DUZEN = [
  { id:'mezra', ad:'Dağ Mezrası', en:5, cok:8, aciklama:'Evler ateşin çevresinde halka olur, herkes herkesi görür.' },
  { id:'meydan', ad:'Kasaba Meydanı', en:9, cok:16, aciklama:'İki sıra ev kuyulu meydana bakar.' },
  { id:'yol', ad:'Şato Yolu', en:17, cok:30, aciklama:'Evler şatoya çıkan yola dört sıra dizilir.' },
  { id:'sur', ad:'Surlu Şehir', en:31, cok:50, aciklama:'Dört mahalle, ortada kesişen iki sokak.' }
];
export const duzenBul = n => DUZEN.find(d => n <= d.cok) || DUZEN[3];
export function yerlestir(n) {
  const d = duzenBul(n), p = []; let b;
  if (d.id === 'mezra') {
    b = 112;
    for (let i = 0; i < n; i++) { const t = -Math.PI / 2 + i * 2 * Math.PI / n; p.push([610 + 430 * Math.cos(t), 502 + 178 * Math.sin(t)]); }
  } else if (d.id === 'meydan') {
    b = 96; const u = Math.ceil(n * .6), l = n - u;
    for (let i = 0; i < u; i++) { const t = u > 1 ? i / (u - 1) * 2 - 1 : 0; p.push([610 + 510 * t, 300 + 100 * t * t]); }
    for (let i = 0; i < l; i++) { const t = l > 1 ? i / (l - 1) * 2 - 1 : 0; p.push([610 + 390 * t, 696 - 62 * t * t]); }
  } else if (d.id === 'yol') {
    b = 78; const s = 4, c = Math.ceil(n / s); let i = 0;
    for (let r = 0; r < s; r++) { const m = Math.min(c, n - i); for (let j = 0; j < m; j++, i++) { const a = 1020 / (c - .5); p.push([100 + j * a + (r % 2 ? a / 2 : 0), 320 + r * 124 + 7 * Math.sin(j * 1.3 + r)]); } }
  } else {
    b = 58; const q = [0, 0, 0, 0]; for (let i = 0; i < n; i++) q[i % 4]++;
    const kose = [[78, 226], [662, 226], [78, 532], [662, 532]];
    q.forEach((m, k) => { for (let j = 0; j < m; j++) p.push([kose[k][0] + (j % 5) * 116, kose[k][1] + Math.floor(j / 5) * 94]); });
  }
  return { d, b, p };
}
