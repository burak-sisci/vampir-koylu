// Sunucuya bağlı kalır; koparsa kendiliğinden yeniden bağlanır.
export class Baglanti {
  // acilinca: her (yeniden) bağlanışta, mesaj: gelen her mesajda, durum: bağlı mı değişince
  constructor({ acilinca, mesaj, durum }) {
    Object.assign(this, { acilinca, mesaj, durum });
    this.deneme = 0; this.bitti = false; this.bagli = false;
    this.gorunur = () => { if (!document.hidden) this.yokla(); };
    document.addEventListener('visibilitychange', this.gorunur);
    addEventListener('online', this.gorunur);
    this.saat = setInterval(() => this.yokla(), 8000);
    this.baglan();
  }
  baglan() {
    clearTimeout(this.bekle);
    const ws = (this.ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'));
    this.sonSes = Date.now();
    ws.onopen = () => { if (ws !== this.ws) return; this.deneme = 0; this.sonSes = Date.now(); this.bagliYap(true); this.acilinca(); };
    ws.onmessage = (e) => { if (ws !== this.ws) return; this.sonSes = Date.now(); const m = JSON.parse(e.data); if (m.t !== 'nabiz') this.mesaj(m); };
    ws.onclose = () => { if (ws !== this.ws || this.bitti) return; this.bagliYap(false); this.bekle = setTimeout(() => this.baglan(), Math.min(8000, 500 * 2 ** this.deneme++)); };
    ws.onerror = () => {};
  }
  bagliYap(b) { if (b !== this.bagli) { this.bagli = b; this.durum(b); } }
  // Uykudan dönen telefonda bağlantı sessizce ölmüş olabilir
  yokla() {
    if (this.bitti) return;
    if (this.ws.readyState === 1 && Date.now() - this.sonSes < 20000) return this.yolla({ t: 'nabiz' });
    if (this.ws.readyState === 0 && Date.now() - this.sonSes < 8000) return;
    const eski = this.ws; this.bagliYap(false); this.baglan(); eski.onclose = null; eski.close();
  }
  yolla(m) { if (this.ws.readyState !== 1) return false; this.ws.send(JSON.stringify(m)); return true; }
  kapat() { this.bitti = true; clearInterval(this.saat); clearTimeout(this.bekle); document.removeEventListener('visibilitychange', this.gorunur); removeEventListener('online', this.gorunur); this.ws.close(); }
}

// Tarayıcıda küçük kayıtlar (oda jetonu gibi); gizli sekmede sessizce çalışmaz
export const kayit = {
  al: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  yaz: (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* yok say */ } },
};
export const dakika = (sn) => Math.floor(sn / 60) + ':' + String(sn % 60).padStart(2, '0');
