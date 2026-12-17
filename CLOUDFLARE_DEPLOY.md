# Deploy CV Apriyadi Hamdani ke Cloudflare Workers

Aplikasi CV ini dibangun sebagai Single Page Application (SPA) statis di folder `dist/` sehingga berjalan langsung di **Cloudflare Workers** (tanpa biaya server tambahan).

## Cara Mendapatkan URL `apriyadi.hamdani.workers.dev`

URL Cloudflare Workers mengikuti format `<nama-worker>.<subdomain-akun>.workers.dev`:
1. Masuk ke **Cloudflare Dashboard** → **Workers & Pages**.
2. Pada panel kanan (**Your subdomain**), atur subdomain akun Cloudflare Anda menjadi **`hamdani`** (menjadi `*.hamdani.workers.dev`).
3. Berkas `wrangler.jsonc` di root proyek sudah dikonfigurasi dengan `"name": "apriyadi"`.

## Langkah Deploy

```bash
npm install
npm run build
npx wrangler login
npx wrangler deploy
```

Setelah selesai, situs CV Anda akan aktif di `https://apriyadi.hamdani.workers.dev`.

> **Catatan Konten CV:** Anda dapat langsung menyunting isi CV melalui tombol **"Sunting / Impor LinkedIn"** di website (atau langsung mengedit `src/data/defaultCV.ts` sebelum menjalankan `npm run build && npx wrangler deploy` agar perubahan permanen bagi semua pengunjung).
