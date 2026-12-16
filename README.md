# WebGIS Bencana – Kecamatan Blimbing, Kota Malang

Sistem Informasi Geografis Bencana berbasis web (statis, tanpa server/database).
Berisi katalog peta tematik ancaman cuaca ekstrim dan genangan banjir, serta menu peta PDF.

## Menjalankan

- **Lokal:** buka `index.html` dengan dobel-klik, atau jalankan server sederhana:
  `python -m http.server 8000` lalu buka http://localhost:8000
- **GitHub Pages:** push ke GitHub → *Settings → Pages → Deploy from a branch → `main` / root*.
  Situs akan tersedia di `https://<username>.github.io/<nama-repo>/`.

> Butuh koneksi internet untuk peta dasar (Google / Esri) dan font Poppins.

## Struktur folder

```
.
├── index.html            Halaman utama (katalog, menu PDF, panduan)
├── css/app.css           Gaya halaman utama
├── js/app.js             Logika halaman utama (OpenLayers)
├── resources/            Library OpenLayers (ol.js, ol.css)
├── layers/               Data kelurahan halaman utama
├── images/ logos/        Gambar peta dasar & logo (dipakai bersama)
├── pdf/                  Peta PDF + pratinjau + daftar_pdf.js (isi Menu)
└── peta/                 Peta tematik (Leaflet), dibuka dalam iframe
    ├── lib/             Library Leaflet, CSS & data bersama (kelurahan, sungai)
    ├── admin/            Data batas administrasi (dipakai semua peta)
    ├── admin.js  basemap.js  rekap.js   Skrip tambahan bersama
    ├── ancaman-banjir-2021/  Ancaman sebaran banjir Kec. Blimbing 2021
    ├── cuaca-jan-apr/    Cuaca ekstrim Januari–April 2026
    ├── cuaca-mei-agu/    Cuaca ekstrim Mei–Agustus 2026
    ├── cuaca-sep-nov/    Cuaca ekstrim September–November 2026
    └── genangan-banjir/  Genangan banjir Kec. Blimbing
        ├── index.html    Peta
        ├── css/app.css   Gaya khusus peta
        ├── data/         Data layer (GeoJSON .js)
        └── legend/       Gambar legenda
```

## Menambah / mengubah isi

- **Peta PDF baru:** salin PDF ke `pdf/`, (opsional) pratinjau JPG ke `pdf/preview/`, lalu tambah baris di `pdf/daftar_pdf.js`.
- **Peta tematik baru:** salin salah satu folder di `peta/` sebagai dasar, ganti `data/` dan `legend/`, lalu daftarkan di `js/app.js` (array `PETA`).

## Catatan

Peta tematik diekspor dari QGIS (plugin qgis2web). Library yang sama di setiap peta sudah dipindah ke `peta/lib/` agar ukuran repo lebih kecil dan mudah dirawat.
