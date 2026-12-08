import { createRoot } from 'react-dom/client';
import '@fontsource/press-start-2p/latin.css';
import '@fontsource/press-start-2p/latin-ext.css';
import './stil/yazi.css';
import './stil/ortak.css';

// Aynı adres herkese açık: büyük ekranda perde, telefonda katılma ekranı gelir.
// /perde ve /katil ile elle de seçilebilir. Her sayfanın stili yalnızca kendisiyle yüklenir.
const yol = location.pathname.replace(/\/+$/, '');
const telefon = new URLSearchParams(location.search).has('oda') || Math.min(innerWidth, innerHeight) < 600;
const ac =
  {
    '/perde': () => import('./Perde.jsx'),
    '/katil': () => import('./Telefon.jsx'),
    '/rehber': () => import('./Rehber.jsx'),
  }[yol] || (telefon ? () => import('./Telefon.jsx') : () => import('./Perde.jsx'));

ac().then(({ default: Sayfa }) => createRoot(document.getElementById('kok')).render(<Sayfa />));
