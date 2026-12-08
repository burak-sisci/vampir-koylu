import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { WebSocketServer } from 'ws';
import sirv from 'sirv';
import { oyunSunucusu } from './baglanti.js';

const kok = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const gelistir = process.argv.includes('--gelistir');
const PORT = Number(process.env.PORT) || 3000;
const oyun = oyunSunucusu();

let sayfalar;
const server = http.createServer((req, res) => {
  if (req.url === '/saglik') { res.end('tamam'); return; }
  sayfalar(req, res);
});
if (gelistir) {
  const { createServer } = await import('vite');
  const vite = await createServer({ root: kok, server: { middlewareMode: true, hmr: { server } }, appType: 'spa' });
  sayfalar = vite.middlewares;
} else {
  const dist = path.join(kok, 'dist');
  if (!existsSync(dist)) { console.error('Önce "npm run build" çalıştır.'); process.exit(1); }
  const ana = readFileSync(path.join(dist, 'index.html'));
  const dosya = sirv(dist, { gzip: true, setHeaders: (res, p) => res.setHeader('Cache-Control', p.startsWith('/assets/') ? 'public,max-age=31536000,immutable' : 'no-cache') });
  sayfalar = (req, res) => dosya(req, res, () => {
    // /perde, /katil, /rehber aynı sayfadan açılır
    res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', 'no-cache'); res.end(ana);
  });
}

// Fly.io'da gerçek istemci adresi Fly-Client-IP başlığında gelir; başka yerde başlığa güvenilmez
const ipBul = (req) => (process.env.FLY_APP_NAME && req.headers['fly-client-ip']) || req.socket.remoteAddress || '';
const IP_BAGLANTI = 150; // bir partide 50 telefon + perde + yeniden bağlananlar aynı Wi-Fi'den gelir
const ipSay = new Map();

const wss = new WebSocketServer({ noServer: true, maxPayload: 4096 });
server.on('upgrade', (req, soket, bas) => {
  if (!req.url.startsWith('/ws')) {
    if (!gelistir) soket.destroy(); // geliştirmede bu bağlantı Vite'nin, yayında kimsenin değil
    return;
  }
  const ip = ipBul(req);
  if ((ipSay.get(ip) || 0) >= IP_BAGLANTI) { soket.destroy(); return; }
  // Başka bir siteden açılan bağlantıları reddet
  const kaynak = req.headers.origin, ev = req.headers['x-forwarded-host'] || req.headers.host;
  let uygun = true; if (kaynak) { try { uygun = new URL(kaynak).host === ev; } catch { uygun = false; } }
  if (!uygun) { soket.destroy(); return; }
  wss.handleUpgrade(req, soket, bas, (ws) => wss.emit('connection', ws, ip));
});
wss.on('connection', (ws, ip) => {
  ipSay.set(ip, (ipSay.get(ip) || 0) + 1);
  ws.once('close', () => { const n = ipSay.get(ip) - 1; if (n > 0) ipSay.set(ip, n); else ipSay.delete(ip); });
  const bag = { ip, yolla: (s) => { if (ws.readyState === 1) ws.send(s); } };
  ws.canli = true;
  ws.on('pong', () => { ws.canli = true; });
  ws.on('message', (d) => { try { oyun.mesaj(bag, d.toString()); } catch (e) { console.error(e); } });
  ws.on('close', () => oyun.kapandi(bag));
  ws.on('error', () => {});
});
setInterval(() => wss.clients.forEach((ws) => { if (!ws.canli) return ws.terminate(); ws.canli = false; ws.ping(); }), 15_000);

server.listen(PORT, () => console.log('Vampir Köylü hazır: http://localhost:' + PORT));

// Yeni sürüm yayınlanınca ya da sunucu durdurulunca açık odalar biter: ekranlara sebebini söyle
let kapaniyor = false;
const kapan = () => {
  if (kapaniyor) return; kapaniyor = true;
  oyun.odalar.hepsiniKapat('Sunucu yenilendi, oyun yarıda kaldı. Yeni bir oda kurun.');
  oyun.dur(); server.close();
  setTimeout(() => { wss.clients.forEach((ws) => ws.close(1012)); process.exit(0); }, 500).unref();
};
process.on('SIGTERM', kapan);
process.on('SIGINT', kapan);
