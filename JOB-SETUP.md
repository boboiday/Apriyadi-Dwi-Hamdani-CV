# Setup /job — Lowongan HRGA private PWA

`/job` adalah aplikasi pribadi di domain CV yang sama:
`https://apriyadi.hmdn.workers.dev/job`

- Halaman CV publik di `/` tidak menautkan ke `/job`.
- `/job` memakai `noindex` dan `robots.txt` melarang crawl `/job` + `/api/job`.
- Data lowongan/draft/pipeline **tidak** ada di repo publik ini. Data disimpan
  di Cloudflare D1 dan hanya bisa dibaca lewat API terproteksi password/token.
- Sampai D1 + secret siap, API menjawab `503 setup_needed` dan halaman CV
  publik tetap jalan. Jadi kode ini aman di-push sebelum infra selesai.

## 1. Buat database D1

Butuh akun Cloudflare pemilik Worker `apriyadi` dan Wrangler yang sudah login
(`wrangler login`). Dari folder repo:

```bash
npx wrangler d1 create apriyadi-job
```

Catat `database_id` yang dikeluarkan perintah itu. `database_id` bukan secret,
tetapi jangan menebak/mengarang nilainya.

Alternatif dashboard: Cloudflare Dashboard → Workers & Pages → D1 →
Create database → nama `apriyadi-job`, lalu salin Database ID.

## 2. Aktifkan binding D1

Di `wrangler.jsonc`, blok `d1_databases` sengaja masih dikomentari supaya
deploy CV tidak gagal karena placeholder. Setelah database dibuat, aktifkan
blok itu dan isi `database_id` asli:

```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "apriyadi-job",
    "database_id": "<database_id asli dari langkah 1>",
    "migrations_dir": "migrations"
  }
]
```

Jangan commit `database_id` placeholder. Bila binding belum aktif, `/job`
menampilkan status infra belum siap, bukan error yang merusak CV.

## 3. Set secret

Tiga secret Worker (jangan pernah ditulis ke repo/chat):

```bash
npx wrangler secret put JOB_PASSWORD
npx wrangler secret put JOB_SESSION_SECRET
npx wrangler secret put JOB_API_TOKEN
```

- `JOB_PASSWORD`: password login `/job` untuk pemilik. Pakai password kuat
  yang tidak dipakai di layanan lain.
- `JOB_SESSION_SECRET`: string acak panjang untuk menandatangani cookie sesi.
  Bila kosong, Worker menurunkan kunci dari `JOB_PASSWORD`, tetapi secret
  terpisah lebih baik.
- `JOB_API_TOKEN`: token acak panjang untuk otomasi Muse
  (header `Authorization: Bearer <token>` atau `X-Job-Api-Token: <token>`).
  Token ini setara akses penuh ke data /job; simpan hanya di Secure Vault /
  secret manager, jangan di file repo.

Alternatif dashboard: Workers & Pages → `apriyadi` → Settings →
Variables and Secrets → Add → type Secret, satu per satu untuk tiga nama di atas.

## 4. Jalankan migration

```bash
npx wrangler d1 migrations apply apriyadi-job --remote
```

Ini membuat tabel `profile`, `jobs`, `applications`, dan `import_queue`
dari `migrations/0001_job.sql`. Migration tidak berisi data pribadi.

## 5. Deploy

Push ke branch `main` repo ini (auto-deploy Cloudflare yang sudah terbukti),
atau deploy manual dari folder repo:

```bash
npm install --legacy-peer-deps
npm run build
npx wrangler deploy
```

Catatan: `npm install` biasa saat ini gagal karena konflik peer dependency
lama (`vite` vs `esbuild`); `--legacy-peer-deps` adalah workaround yang sudah
terbukti untuk lint/build. Jangan mengubah dependency hanya untuk setup ini.

## 6. Seed data awal lewat API terproteksi

Data aktual (profil + lowongan dari Space) dimasukkan lewat API, bukan file
repo. Contoh bentuk request (ganti token lewat environment lokalmu sendiri,
jangan tempel token asli ke dokumen/chat):

```bash
curl -X POST https://apriyadi.hmdn.workers.dev/api/job/seed \
  -H "Authorization: Bearer $JOB_API_TOKEN" \
  -H "content-type: application/json" \
  --data @seed-job.json
```

Format `seed-job.json`:

```json
{
  "profile": {
    "fullName": "...",
    "headline": "...",
    "currentRole": "...",
    "experienceSummary": "...",
    "skills": "...",
    "education": "...",
    "certifications": "...",
    "profileUrl": "https://apriyadi.hmdn.workers.dev/",
    "linkedinUrl": "...",
    "email": "...",
    "phone": "...",
    "targetLocations": "Surabaya, Sidoarjo, Remote/Hybrid Indonesia",
    "targetRoles": "HRGA, HRD, HR Admin, General Affairs, Recruitment",
    "targetSalaryMin": 5000000,
    "attachmentName": "Apriyadi_Dwi_Hamdani_CV_HRGA.pdf",
    "qualityNotes": "..."
  },
  "jobs": [
    {
      "title": "HRGA Staff",
      "company": "Contoh Perusahaan",
      "location": "Surabaya",
      "salaryMin": 5000000,
      "salaryMax": 6000000,
      "source": "jobstreet",
      "sourceUrl": "https://…",
      "requirements": "…",
      "recruitEmail": null,
      "companyType": "Manufaktur",
      "companyAddress": "…",
      "companyProfile": "…",
      "companyNotes": "…",
      "companySourceUrl": "https://…",
      "companyCheckedAt": "2026-12-17"
    }
  ]
}
```

Impor bersifat dedupe: URL sumber yang sama (parameter tracking dibuang) atau
perusahaan+posisi+lokasi yang sama tidak akan masuk dua kali. File seed berisi
data pribadi: simpan di luar repo dan hapus setelah dipakai bila tidak perlu.

Endpoint otomasi lain:

- `GET /api/job/state` — seluruh state.
- `POST /api/job/jobs/import` — `{ "jobs": [...] }`.
- `GET /api/job/applications/approved` — draft yang sudah disetujui pemilik.
- `POST /api/job/applications/:id/mark-sent` — `{ "messageId": "..." }`
  setelah email benar-benar terkirim via Gmail. Batas 5 lamaran/hari
  (Asia/Jakarta) dan anti-duplikat ditegakkan server.
- `POST /api/job/applications/:id/mark-platform-applied` — untuk lamaran
  via JobStreet/Glints/Pintarnya/LinkedIn/dll.

Email hanya boleh dikirim ke alamat rekrutmen resmi yang tercantum di
lowongan/situs perusahaan, setelah pemilik menyetujui penerima, subjek, isi,
dan lampiran persisnya di UI /job.

## 7. Verifikasi

1. Buka `https://apriyadi.hmdn.workers.dev/` — CV publik tampil normal,
   tidak ada link ke `/job`.
2. Buka `https://apriyadi.hmdn.workers.dev/job` di jendela privat/incognito —
   harus tampil layar login, bukan data.
3. Login dengan `JOB_PASSWORD` — data tampil, filter gaji default
   ≥ Rp5.000.000 aktif.
4. Tanpa login, `GET /api/job/state` harus `401`.
5. Dengan token yang salah, API harus `401`. Dengan token benar, `200`.
6. Install PWA dari browser HP (menu “Install app” / tombol Install di /job),
   buka dari ikon — harus langsung ke `/job/` mode standalone.
7. Matikan jaringan setelah aplikasi pernah dibuka: shell /job boleh tampil
   dari cache, tetapi data API tidak boleh tampil dari cache service worker.

## 8. Refresh lowongan otomatis harian (JobSpy + GitHub Actions)

Workflow `.github/workflows/job-refresh.yml` menjalankan
`scripts/job_refresh.py` tiap hari pukul **00:02 UTC (07:02 WIB)** dan bisa
dijalankan manual. Script mencari lowongan HRGA/HRD/Recruitment/General
Affairs di JobStreet (seek), Indeed Indonesia, dan LinkedIn sekitar
Surabaya (radius 25 mil, mencakup Sidoarjo), posting 72 jam terakhir,
maksimal 15 hasil per pencarian, lalu mengimpor yang lolos filter ke
`POST /api/job/jobs/import`. Filter: lokasi Surabaya/Sidoarjo atau remote
Indonesia, bukan intern/part-time, gaji maksimum jelas di bawah
Rp5.000.000/bulan dibuang, gaji tidak tercantum ditandai
“Gaji belum terkonfirmasi”, dan syarat BPJS/payroll/batas usia/outsourcing
ditandai di catatan perusahaan. Dedupe ditegakkan server, jadi run harian
tidak menggandakan lowongan.

Karena refresh berjalan di GitHub Actions memakai token, **tidak ada
approval Muse** untuk update harian. Syaratnya satu kali setup token yang
sama di dua tempat:

1. Buat token acak panjang (mis. dari password manager). Jangan tempel
   token ke repo/chat/dokumen ini.
2. Pasang sebagai secret Worker Cloudflare: dashboard Workers & Pages →
   `apriyadi` → Settings → Variables and Secrets → secret
   `JOB_API_TOKEN` (atau `npx wrangler secret put JOB_API_TOKEN`).
   Bila secret ini diganti, sesi login /job tidak terpengaruh; yang berubah
   hanya token otomasi.
3. Pasang nilai **yang sama persis** sebagai GitHub Actions secret:
   repo GitHub → Settings → Secrets and variables → Actions →
   New repository secret → nama `JOB_API_TOKEN`.
4. Jalankan manual sekali untuk verifikasi: repo GitHub → tab **Actions**
   → workflow **Refresh lowongan HRGA** → **Run workflow**. Log run
   menampilkan ringkasan jumlah per situs dan hasil impor
   (`inserted`/`duplicates`). Bila secret GitHub kosong, script berjalan
   dry-run dan hanya mencetak ringkasan tanpa mengirim apa pun.

Catatan volume & etika scrape: pencarian kecil (4 kata kunci, jeda antar
pencarian), tanpa login, tanpa proxy, tanpa bypass anti-bot/CAPTCHA.
Error per situs dicatat di log tanpa menggagalkan seluruh run; bila kena
HTTP 429 pencarian berhenti. Hasil scrape adalah data publik lowongan;
verifikasi detail, gaji, dan alamat perusahaan di sumber asli sebelum
melamar. Bila suatu situs memblokir, run tetap mengimpor hasil situs lain
dan error-nya terlihat di log Actions.

## 9. Tombol Refresh manual di /job

Setelah login, header /job punya tombol **Refresh lowongan**. Tombol itu
memanggil `POST /api/job/refresh` di Worker, lalu Worker memicu workflow
GitHub Actions **Refresh lowongan HRGA** (`job-refresh.yml`, branch `main`)
lewat GitHub API. Lowongan baru biasanya masuk sekitar 1 menit dan daftar
di /job dimuat ulang otomatis. Ada cooldown 10 menit antar-trigger manual
supaya workflow tidak jalan bertumpuk; bila masih cooldown, UI menampilkan
sisa waktunya.

Supaya tombol aktif, Worker butuh satu secret tambahan,
`GITHUB_ACTIONS_TOKEN`. Buat tokennya sekecil mungkin:

1. Di GitHub, buka **Settings → Developer settings → Personal access
   tokens → Fine-grained tokens → Generate new token**.
2. Beri nama yang jelas, mis. `lowongan-hrga-refresh`, dan atur masa
   berlaku sesuai kenyamanan (token kedaluwarsa = tombol Refresh berhenti
   sampai token diganti).
3. **Repository access:** pilih **Only select repositories**, lalu pilih
   hanya repo `Apriyadi-Dwi-Hamdani-CV`.
4. **Repository permissions:** set **Actions** ke **Read and write**.
   Permission lain biarkan **No access** (Metadata: Read-only biasanya
   terpilih otomatis oleh GitHub dan tidak bisa dimatikan).
5. Generate token, lalu langsung pasang sebagai secret Worker Cloudflare:
   dashboard Workers & Pages → `apriyadi` → Settings → Variables and
   Secrets → secret `GITHUB_ACTIONS_TOKEN`
   (atau `npx wrangler secret put GITHUB_ACTIONS_TOKEN`).
6. Tes: login ke `/job`, klik **Refresh lowongan**. Berhasil bila muncul
   pesan “Refresh jalan, lowongan baru masuk sekitar 1 menit” dan run baru
   terlihat di tab **Actions** repo GitHub. Bila muncul pesan secret belum
   dipasang, ulangi langkah 5; bila GitHub menolak, cek permission Actions
   dan masa berlaku token.

Token ini hanya untuk memicu workflow. **Jangan kirim token ke chat,
jangan tempel ke repo/dokumen, dan jangan pakai token yang sama dengan
`JOB_API_TOKEN` atau `JOB_PASSWORD`.** Bila token pernah terekspos,
revoke di GitHub lalu buat dan pasang yang baru.

## Keamanan & batasan

- Cookie sesi: `HttpOnly; Secure; SameSite=Lax`, bertanda tangan HMAC,
  berlaku 30 hari. Mutasi via cookie wajib header `x-job-client: 1` (CSRF check).
- Login dibatasi 10 percobaan gagal per 15 menit per IP per isolate Worker.
  Ini bukan pengganti password kuat; pertimbangkan Cloudflare Access sebagai
  lapisan tambahan bila ingin proteksi berbasis email/OTP.
- Service worker hanya meng-cache shell `/job`; respons `/api/job/*` selalu
  network-only dan `cache-control: no-store`.
- Ganti `JOB_PASSWORD`/`JOB_SESSION_SECRET` akan membatalkan sesi lama.
  Ganti `JOB_API_TOKEN` bila token pernah terekspos.
- `robots.txt` + `noindex` hanya mencegah pengindeksan; proteksi sebenarnya
  adalah password/token di API. URL `/job` sendiri bukan rahasia.
