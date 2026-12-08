// Bir odaya bot oyuncu sokar. Tek başına deneme yapmak için:
//   npm run botlar -- KAN-137 8            (yerel sunucu)
//   npm run botlar -- KAN-137 8 https://adres
import { WebSocket } from 'ws';
import { botDavran } from './bot-davran.js';

const [kod, adet = '8', adres = 'http://localhost:3000'] = process.argv.slice(2);
if (!kod) { console.log('Kullanım: npm run botlar -- ODA-KODU [adet] [adres]'); process.exit(1); }
const ADLAR = 'Mert Zeynep Kerem Defne Emre Ece Burak Selin Ozan İrem Can Derya Umut Aslı Kaan Melis Tuna Buse Arda Nehir Yiğit Ceren Barış Gizem Onur Pelin Doruk Sude Efe Naz Cem Beren Alp Yağmur Deniz İpek Rüzgâr Sena Berk Eylül Koray Damla Mete Azra Serkan Lara Toprak Hande Çınar Elif'.split(' ');

for (let i = 0; i < Math.min(50, Number(adet) || 8); i++) {
  const ws = new WebSocket(adres.replace(/^http/, 'ws').replace(/\/$/, '') + '/ws');
  const yolla = (m) => ws.readyState === 1 && ws.send(JSON.stringify(m));
  ws.on('open', () => yolla({ t: 'katil', kod, ad: ADLAR[i] }));
  ws.on('message', (d) => {
    const m = JSON.parse(d);
    if (m.t === 'hata') console.log(ADLAR[i] + ': ' + m.yazi);
    if (m.t === 'katildin') console.log(ADLAR[i] + ' katıldı');
    if (m.t === 'kapandi' || m.t === 'cikti') ws.close();
    if (m.t === 'durum') setTimeout(() => botDavran(m.o, yolla), 800 + Math.random() * 5000);
  });
  ws.on('error', (e) => { console.log('Bağlanamadı: ' + e.message); });
}
