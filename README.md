# fthFurniture — Situs E-Commerce B2C (Vanilla JS)

Situs web modern dan responsif untuk **fthFurniture**, pengecer perabot asal
Indonesia. Dibangun murni dengan **HTML5, CSS3, dan JavaScript ES6+** — tanpa
framework, tanpa build step, tanpa package manager. Cukup buka `index.html`
atau jalankan lewat server statis apa pun.

> Tagline: *Perabot berkualitas untuk hunian impian.*
> Visi: *Menjadi mitra perabot terpercaya yang membuat setiap ruang terasa nyaman.*

## Struktur Proyek

```
fthfurniture/
├── index.html          # Landing publik (hero, tentang, produk, microblog, testimoni, footer)
├── admin.html          # Dasbor admin (login demo, CRUD produk/artikel, grafik, pesanan)
├── css/
│   └── style.css       # Design system "glass dashboard" (landing + admin)
├── js/
│   ├── store.js        # Data layer localStorage (produk, artikel, pesanan, sesi)
│   ├── main.js        # Logika landing: render katalog/artikel, form pesanan
│   ├── three-hero.js  # Animasi hero Three.js (low-poly biru, scroll-reactive)
│   └── admin.js        # Logika dasbor: auth demo, view, CRUD, statistik, grafik CSS
├── vercel.json         # Konfigurasi Vercel (cleanUrls, tanpa build)
├── netlify.toml        # Konfigurasi Netlify (publish ".", security headers)
├── .nojekyll           # GitHub Pages: matikan pemrosesan Jekyll
└── README.md
```

Three.js dimuat dari CDN (`cdn.jsdelivr.net`) dengan **satu** tag `<script>`
di `index.html`. Situs tetap berfungsi penuh bila CDN/WebGL gagal — ada
ilustrasi SVG statis sebagai fallback di panel hero.

## Menjalankan Secara Lokal

**Cara 1 — langsung:** buka `index.html` di browser (double-click).

**Cara 2 — server statis** (disarankan; beberapa fitur lebih halus lewat
server karena kebijakan `file://` di sebagian browser):

```bash
# Python
python3 -m http.server 8000

# atau Node
npx serve .
```

Lalu buka `http://localhost:8000`. Dasbor admin ada di `http://localhost:8000/admin.html`
(dengan `cleanUrls` aktif di Vercel, `/admin` juga berfungsi).

## Akun Demo

| Username | Password   |
| -------- | ---------- |
| `admin`  | `fth12345` |

> ⚠️ **Login demo, hanya untuk simulasi. Tidak aman untuk produksi.**
> Autentikasi berbasis browser (localStorage) tidak boleh dianggap
> autentikasi yang aman untuk produksi. Kredensial ditampilkan langsung di
> halaman login karena sifatnya demonstratif.

## Fitur

- **Landing publik**: hero dengan animasi Three.js (menghormati
  `prefers-reduced-motion`, berhenti saat tab tersembunyi, pixel ratio ≤ 2),
  tiga fitur layanan, tentang + visi, katalog produk, microblog, testimoni
  (berlabel contoh demonstrasi), footer.
- **Dasbor admin**: sidebar gradasi biru dengan menu Dashboard / Grafik /
  Produk / Artikel, topbar (hamburger, pencarian, notifikasi, profil),
  banner sapaan dengan tanggal dinamis `id-ID` dan sapaan per waktu,
  stat cards live, kartu merek, tabel CRUD lengkap dengan modal, grafik
  batang CSS tanpa dependensi, tabel pesanan demo, tombol **Reset data demo**.
- **Tanpa database**: semua data di `localStorage` browser dengan seed awal;
  perubahan di admin langsung tampil di landing (event `storage` antar-tab).
- **Login demo** dengan peringatan keamanan yang terlihat.
- **Responsif**: sidebar admin menjadi off-canvas drawer di layar sempit.
- **Aksesibilitas**: HTML semantik, `aria-*` pada modal/menu, kontras warna
  terjaga, fokus keyboard, dukungan `prefers-reduced-motion`.

## Deploy

Tidak perlu mengubah kode apa pun — proyek ini 100% statis dan memakai
**path aset relatif** (`css/style.css`, `js/*.js`), sehingga aman untuk
GitHub Pages di subpath (`username.github.io/<repo>/`).

### 1) Vercel

1. Push proyek ke repository GitHub/GitLab/Bitbucket.
2. Buka [vercel.com](https://vercel.com) → **Add New… → Project** → pilih repo.
3. Vercel otomatis mendeteksi situs statis: **Framework Preset = Other**,
   **Build Command kosong**, **Output Directory = root**. `vercel.json`
   sudah mengaktifkan `cleanUrls`.
4. Klik **Deploy**.

Alternatif CLI: `npx vercel` dari folder proyek.

### 2) Netlify

1. Buka [app.netlify.com](https://app.netlify.com) → **Add new site →
   Deploy manually** (drag & drop folder proyek), **atau** "Import from Git".
2. Konfigurasi sudah ada di `netlify.toml`: publish directory `.`, tanpa
   build step, plus header keamanan `X-Frame-Options`,
   `X-Content-Type-Options`, `Referrer-Policy`.
3. Klik **Deploy**. Situs aktif di subdomain `*.netlify.app`.

### 3) GitHub Pages

1. Buat repository baru (mis. `fthfurniture`), lalu **upload semua isi
   folder proyek** — termasuk `.nojekyll`, `vercel.json`, `netlify.toml`.
   File tersembunyi: aktifkan "Show hidden files" saat upload, atau push
   via git (`git init`, `git add .`, `git commit`, `git push`).
2. Buka **Settings → Pages**.
3. **Build and deployment → Source: Deploy from a branch**.
4. Pilih branch **main** (atau `master`), folder **/ (root)**, klik **Save**.
5. Tunggu ±1 menit; situs live di `https://<username>.github.io/<repo>/`.
   `.nojekyll` memastikan file statis disajikan apa adanya tanpa diproses
   Jekyll.

## Lisensi & Atribusi

- Three.js dimuat dari CDN jsDelivr (lisensi MIT).
- Font: Plus Jakarta Sans via Google Fonts (lisensi Open Font).
- Seluruh data toko, testimoni, dan pesanan adalah **data demonstrasi**
  di localStorage browser — bukan transaksi nyata.
