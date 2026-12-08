# Vampir Köylü

Perdede kasaba, telefonlarda gizli roller. 5-50 kişiyle oynanan 8-bit Vampir Köylü.

## Çalıştırma

Node.js 20 ya da üstü gerekir.

```bash
npm install
npm run build
npm start        # http://localhost:3000
```

Geliştirirken `npm run dev` yeter; dosyayı kaydedince sayfa yenilenir.

- Bilgisayarda açınca **perde** gelir: "Oda kur" de, ayarları seç.
- Telefonda aynı adresi açınca **katılma ekranı** gelir: perdedeki kodu yaz.
- Elle seçmek için: `/perde`, `/katil`, `/rehber`.

### Aynı Wi-Fi'deki telefonlarla denemek

Telefondan `http://BİLGİSAYARIN-IP-ADRESİ:3000` adresini aç. Perdeyi de bu adresle açarsan lobide doğru adres yazar.

### Tek başına denemek

Oda kurduktan sonra ikinci bir terminalde:

```bash
npm run botlar -- KAN-137 8     # odaya 8 bot sokar
```

## Testler

```bash
npm test
```

Her rolün gücünü, süreleri, yeniden bağlanmayı ve 5-50 kişilik oyunları dener. Bir test de hiçbir ekrana görmemesi gereken rolün gitmediğini denetler.

## Dosyalar

| Yer | Ne var |
| --- | --- |
| `ortak/roller.js` | Roller, açıklamaları, kişi sayısına göre dağıtım, köy düzenleri |
| `ortak/ayar.js` | Oda ayarları ve sınırları |
| `sunucu/kurallar.js` | Gece, oylama ve kazanma kuralları |
| `sunucu/oda.js` | Aşamalar, süreler, kime ne gösterileceği |
| `sunucu/index.js` | Web sunucusu |
| `src/Perde.jsx`, `src/Telefon.jsx` | İki ekranın mantığı (`...Gorunum.jsx` dosyaları görünüşü) |
| `src/cizim.js` | Piksel karakterler, rozetler, evler |
| `src/ses.js` | Müzik ve efektler (ses dosyası yok, tarayıcıda üretilir) |

## Yayınlama

Sürekli çalışan bir Node sunucusu gerekir (Railway, Render, Fly.io ya da bir VPS). Derleme komutu `npm run build`, başlatma komutu `npm start`. Kapı numarası `PORT` değişkeninden okunur.

- **Tek kopya çalıştır.** Odalar bellekte durur; iki kopya birbirinin odasını görmez.
- Sunucu yeniden başlarsa süren oyunlar biter. Etkinlik sırasında yeni sürüm yayınlama.
- Vercel gibi istek başına çalışan yerler canlı odalar için uygun değildir.
- `https` kullan; telefon ekranının açık kalması yalnızca `https` üzerinde çalışır.

## Yayın (Fly.io)

Odalar sunucunun belleğinde durur, bu yüzden oyun **tek makinede, uyumadan** çalışmalıdır (`fly.toml` buna göre ayarlı).

```bash
fly deploy --ha=false
fly machines list    # 1 makine olmalı
```

`--ha=false` olmadan Fly iki makine kurar: odalar ikiye bölünür, maliyet ikiye katlanır.
