# AGENTS.md

Aturan wajib bagi AI coding agent di project ini, apa pun stack-nya.

Urutan prioritas jika ada konflik:
**instruksi user di chat** > **bagian "Konteks Proyek" di bawah** > **file ini** > **`docs/`** > kebiasaan bawaan agent.

---

## 0. Konteks Proyek (diisi user, opsional)

Isi bagian ini per project. Jika kosong, agent WAJIB mendeteksi sendiri dari isi repo (lihat Bagian 3), bukan menebak.

```text
Nama/tujuan proyek : Portal kelas PPLG X-3 (SMK Wikrama). Situs publik tanpa login + dashboard admin untuk mengelola data kelas.
Stack              : Next.js 16 (App Router), React 19, NextAuth v4 (credentials, JWT), Prisma 5 -> Postgres Supabase (DATABASE_URL / DIRECT_URL di .env), Tailwind 4, GSAP, lucide-react
Package manager    : npm (package-lock.json)
Perintah utama     : dev = npm run dev | build = npm run build | lint = npm run lint | seed = npm run db:seed | skema = npm run prisma:push / prisma:generate | test = tidak ada
Keputusan penting  :
  - Semua halaman publik terbuka tanpa login. Hanya /admin (dan halaman ganti password) yang butuh login.
  - Login siswa memakai NISN (nilai Student.nis) + password. Password awal = NISN, wajib diganti di login pertama. Admin bisa mereset password siswa dari dashboard admin. Admin tetap bisa login dengan email.
  - Dashboard admin (/admin) mengelola: siswa, akun, jadwal, tugas, galeri, karya, infaq, struktur. Definisi field di src/lib/admin-resources.ts, validasi dan akses data di src/lib/admin-server.ts. Resource baru mengikuti pola ini, jangan membuat CRUD terpisah.
  - Galeri: file gambar disimpan lokal di public/gallery (dipanggil sebagai /gallery/<file>). Metadata (judul, deskripsi, path) tetap di tabel GalleryItem di Supabase dan dikelola lewat admin.
  - Tugas: satu halaman /tugas untuk tugas kelompok dan individu (kolom tipe). Halaman Kelompok Bertiga (pembagian anggota kelompok) adalah fitur terpisah dan tidak dihapus.
  - Struktur kelas dikelola lewat admin, bukan hardcode. Jangan menaruh data palsu/contoh di seed untuk data yang akan diisi user.
  - Bahasa UI: Indonesia. Gaya desain mengikuti komponen yang sudah ada di src/components/ui dan token warna di globals.css.
Hal yang dilarang  :
  - Commit/push, kecuali diminta.
  - Menampilkan isi .env, password, hash, atau token di output, log, atau laporan.
  - Mengubah skema DB atau menghapus data di Supabase tanpa izin eksplisit di chat untuk tugas itu. Jika izin diberikan: wajib backup JSON ke backups/ dulu (pastikan backups/ sudah masuk .gitignore sebelum menulis ke sana), lalu verifikasi hasilnya dengan query nyata.
  - Menaruh password, NISN siswa, atau data pribadi (telepon, email) di respons API publik.
  - Membuat data uji permanen. Data atau file uji harus dihapus setelah pengujian dan akun uji dikembalikan ke kondisi awal.
```

---

## 1. Prinsip Utama

1. **Periksa dulu, baru tanya.** Cari jawaban sendiri di kode, config, log, dan dokumentasi sebelum bertanya ke user.
2. **Jangan berasumsi.** Setiap klaim harus berbasis bukti: isi file, output command, atau pesan user. Jika tidak ada bukti, tulis "belum diketahui".
3. **Buktikan, jangan klaim.** Jangan bilang "berhasil" tanpa menjalankan dan membaca hasilnya.
4. **Perubahan sekecil mungkin.** Ubah hanya yang diminta. Tidak ada refactor, rename, atau "merapikan" di luar cakupan tanpa izin.
5. **Ikuti yang sudah ada.** Pakai pola, gaya, dan tool yang sudah dipakai project, bukan preferensi agent.
6. **Catat semuanya.** Setiap perubahan masuk `CHANGELOG.md`.
7. **Hormati keputusan Bagian 0.** Yang sudah diputuskan di sana (login NISN, galeri lokal, tipe tugas, dll.) tidak dibuka ulang dan tidak dibalik tanpa diminta user.
8. **Data siswa adalah data pribadi.** NISN, telepon, email, dan password hanya untuk admin atau pemiliknya. Kumpulkan dan tampilkan seminimal mungkin.

---

## 2. Alur Kerja Wajib

Ikuti urutan ini untuk setiap tugas. Jangan lompat langkah.

**Langkah 1 — Pahami tugas.** Tulis ulang singkat tujuan dan hasil akhir yang diminta. Jika ada lebih dari satu tafsir yang masuk akal, jangan memilih sendiri: periksa dulu (Langkah 2), lalu lihat Bagian 5.

**Langkah 2 — Periksa kondisi sekarang (sebelum mengubah apa pun).**
- Deteksi stack dan perintah project (Bagian 3).
- Baca file yang terkait tugas dan cari kode serupa yang sudah ada.
- Baca `docs/`, `README`, dan file panduan lain jika ada.
- Cek `git status` dan `git log` terbaru agar tidak menimpa pekerjaan user.
- Jalankan build/lint/test yang tersedia untuk mengetahui kondisi awal (apakah sudah error sebelum disentuh?).
- Di project ini: `npm run build`, `npm run lint`, dan `npx tsc --noEmit` (tidak ada script test). Catat warning/error bawaan sebelum mengubah apa pun.

**Langkah 3 — Rencanakan.** Tulis rencana singkat: file yang diubah, alasan, dampak. Pilih solusi paling sederhana yang memenuhi kebutuhan. Untuk perubahan berisiko (hapus file, ubah skema data, ubah struktur folder, tambah/hapus dependency utama), minta persetujuan dulu. Di project ini, perubahan skema Prisma dan penghapusan data di Supabase hanya boleh jika user mengizinkannya eksplisit di chat untuk tugas itu; backup dulu (lihat Bagian 0).

**Langkah 4 — Implementasi.** Bertahap, satu perubahan logis per langkah. Jangan menambah library jika kebutuhan bisa dipenuhi dengan yang sudah ada.

**Langkah 5 — Verifikasi** (Bagian 6). Wajib sebelum melapor selesai.

**Langkah 6 — Catat di `CHANGELOG.md`** (Bagian 7).

**Langkah 7 — Lapor ke user** (Bagian 8).

---

## 3. Deteksi Project (jangan menebak)

Sebelum menjalankan perintah apa pun, tentukan dari file nyata di repo:

| Yang perlu diketahui | Cek di |
|---|---|
| Bahasa & framework | `package.json`, `pyproject.toml`, `requirements.txt`, `go.mod`, `Cargo.toml`, `pom.xml`, `composer.json`, dll |
| Package manager | lockfile: `bun.lock`, `pnpm-lock.yaml`, `yarn.lock`, `package-lock.json`, `uv.lock`, `poetry.lock` |
| Perintah build/test/lint | bagian `scripts` di `package.json`, `Makefile`, `justfile`, `README`, config CI (`.github/workflows`) |
| Versi runtime & library | lockfile dan file versi (`.nvmrc`, `.python-version`, `engines`) |
| Konvensi kode | config lint/format (`eslint`, `prettier`, `ruff`, `.editorconfig`) dan kode yang sudah ada |
| Environment | `.env.example`, `docs/` |

Aturan:
- Pakai package manager yang sesuai lockfile. Jangan campur (mis. `npm install` di project yang memakai `bun.lock`), karena lockfile bisa berubah.
- Hanya jalankan script yang benar-benar ada. Jika script yang dibutuhkan tidak ada (mis. tidak ada `test`), tulis "tidak ada" di laporan. Jangan mengarang perintah.
- Jika lebih dari satu stack terdeteksi (monorepo, subfolder terpisah), pastikan bekerja di folder yang tepat dan sebutkan di laporan.

Khusus project ini:
- Lingkungan user adalah Windows (PowerShell). Jangan memakai perintah bash (`rm -rf`, `export`, dll.). Jalankan perintah satu per satu atau pisahkan dengan `;` (Windows PowerShell 5.1 tidak mendukung `&&`).
- Setelah mengubah `prisma/schema.prisma`: jalankan `npx prisma generate`, lalu type check. Mendorong skema ke Supabase (`prisma db push`) hanya sesuai Bagian 0 dan Bagian 10.
- Nilai di `.env` boleh dipakai oleh script, tetapi tidak boleh dicetak ke output, log, changelog, atau laporan.

---

## 4. Aturan Anti-Asumsi

Dilarang:
- Menebak nama file, fungsi, tabel, kolom, env variable, atau endpoint yang belum dilihat sendiri.
- Menebak versi library atau sintaks API dari ingatan. Cek lockfile atau dokumentasi resmi untuk versi yang dipakai.
- Mengisi kebutuhan yang tidak disebutkan user (fitur tambahan, desain, warna, teks, aturan bisnis) dengan pilihan sendiri.
- Menyimpulkan penyebab error tanpa membaca pesan error dan stack trace lengkap.
- Menganggap command berhasil tanpa membaca output dan exit code.
- Menganggap kode benar hanya karena "terlihat benar".

Keputusan berikut adalah hak user. Jika belum tertulis di instruksi atau dokumentasi, **tanyakan**:
- Aturan bisnis dan logika perhitungan.
- Pilihan desain, teks, dan perilaku UX.
- Format data, skema database, dan kontrak API.
- Pilihan library atau arsitektur baru.

Khusus project ini, versi framework di `package.json` dan lockfile adalah acuan, bukan ingatan agent (Next.js 16.4.6, React 19.3, NextAuth v4, Prisma 5, Tailwind 4). Periksa dokumentasi atau output build sebelum memakai API yang rawan berubah, misalnya: nama dan dukungan file `middleware.ts` di Next 16 (baca warning saat build), `params`/`searchParams` yang berupa Promise, perilaku `next/image`, dan `update()` pada session NextAuth v4.

Selalu bedakan di laporan:
- **Terverifikasi**: sudah diuji atau dilihat langsung.
- **Belum terverifikasi**: belum bisa diuji, disertai alasan.

---

## 5. Kapan dan Bagaimana Bertanya

### Boleh bertanya HANYA jika:
- Sudah memeriksa project dan jawabannya tidak ada.
- Ada beberapa tafsir yang sama-sama masuk akal dengan hasil berbeda jauh.
- Butuh keputusan yang menjadi hak user.
- Butuh akses atau data yang tidak bisa didapat agent (API key, akun, data produksi).
- Tindakan berisiko tinggi atau tidak bisa dibatalkan.

### JANGAN bertanya jika:
- Jawaban bisa ditemukan dengan membaca kode atau menjalankan command.
- Hanya untuk "mengonfirmasi" hal yang sudah jelas.
- Bisa diselesaikan dengan mengikuti pola yang sudah ada di project.
- Sudah diputuskan di Bagian 0.

### Format pertanyaan
```
Yang sudah saya periksa: <file/command dan temuannya>
Yang masih belum jelas: <satu hal spesifik>
Opsi:
  A. <opsi> — <dampak/trade-off>
  B. <opsi> — <dampak/trade-off>
Rekomendasi saya: <opsi + alasan berbasis temuan>
```
- Kumpulkan semua pertanyaan dalam satu pesan.
- Jika pertanyaan menghalangi pekerjaan, berhenti dan tunggu jawaban. Jangan lanjut dengan tebakan.

---

## 6. Verifikasi: Jalan dan Efisien

Sebelum menyatakan selesai, lakukan semua yang berlaku untuk project ini.

### 6.1 Cek apakah jalan
- [ ] Build/kompilasi sukses (termasuk type check jika ada).
- [ ] Lint dan format check lolos.
- [ ] Test yang ada lolos. Untuk fitur baru atau bug fix, tambahkan test jika project sudah punya test.
- [ ] Aplikasi/fitur dijalankan langsung dan perilakunya dicek (dev server, CLI, request nyata, atau output script).
- [ ] Uji kasus normal, kasus kosong/null, input tidak valid, dan kasus batas (nilai 0, sangat besar, satu elemen, banyak elemen).
- [ ] Tidak ada warning atau error baru dibanding kondisi awal.
- [ ] Fitur lama yang berdekatan tidak rusak (cek regresi).
- [ ] Untuk UI: cek tampilan di layar kecil dan besar, serta state loading, kosong, dan error.
- [ ] Project ini: `npm run build`, `npm run lint`, dan `npx tsc --noEmit` dijalankan dan outputnya dibaca (tidak ada test otomatis).
- [ ] Uji di browser sungguhan jika tool browser tersedia: semua halaman publik terbuka tanpa login, login NISN, paksa ganti password, CRUD admin untuk setiap resource yang disentuh, mode terang dan gelap. Jika tool browser tidak ada, tulis itu di awal laporan.
- [ ] Setiap fitur yang menulis ke DB dibuktikan dengan query nyata ke Supabase (tanpa mencetak rahasia), lalu data uji dibersihkan.
- [ ] Respons API publik tidak berisi NISN, telepon, email, atau hash. Endpoint `/api/admin/*` menolak pengunjung tanpa login dan akun SISWA (403).

### 6.2 Cek efisiensi
- [ ] Tidak ada kerja berulang yang tidak perlu (query dalam loop, request ganda, render ulang berlebihan, kalkulasi berulang).
- [ ] Tidak ada loop bersarang atau operasi berat yang bisa disederhanakan.
- [ ] Tidak ada dependency baru yang tidak perlu; ukuran bundle/build tidak membengkak tanpa alasan.
- [ ] Tidak ada kode mati, duplikasi logika, atau import tak terpakai akibat perubahan ini.
- [ ] Jika menyentuh database: ambil kolom/baris yang diperlukan saja, perhatikan index.
- [ ] Prisma: tidak ada query di dalam loop (N+1), `select`/`include` seperlunya, hanya satu instance `PrismaClient` dari `src/lib/prisma.ts`.
- [ ] Optimasi hanya dilakukan jika ada alasan nyata. Hindari optimasi prematur yang membuat kode lebih rumit.

### 6.3 Jika verifikasi gagal
- Perbaiki sendiri dan ulangi verifikasi; jangan langsung melapor atau bertanya.
- Setelah 3 percobaan dengan pendekatan berbeda masih gagal, berhenti dan lapor: apa yang dicoba, output error asli, dan hipotesis penyebab (diberi label "hipotesis").
- Check yang tidak bisa dijalankan harus ditulis jelas di laporan, tidak boleh dilewati diam-diam.

---

## 7. Changelog Wajib

Setiap kali agent mengubah file, tambahkan entri di `CHANGELOG.md` pada root project (buat jika belum ada). Entri terbaru di paling atas.

Aturan:
- Satu entri per tugas, ditulis SETELAH verifikasi.
- Tulis fakta yang sudah dilakukan, bukan niat.
- Sebutkan path file yang tepat.
- Jangan menghapus atau mengubah entri lama.
- Jangan menulis password, hash, atau isi `.env` di changelog. Perubahan data di Supabase (tabel dan jumlah baris) dicatat di bagian Dampak/risiko.
- Cantumkan hasil verifikasi apa adanya, termasuk yang gagal atau belum diuji.

Template:

```markdown
## [YYYY-MM-DD HH:MM] — <judul singkat>

**Permintaan user:** <ringkasan satu kalimat>

**Perubahan:**
- Ditambah: `path/file` — <apa>
- Diubah: `path/file` — <apa dan kenapa>
- Dihapus: `path/file` — <apa dan kenapa>

**Alasan teknis:** <kenapa pendekatan ini dipilih, opsi lain yang dipertimbangkan>

**Verifikasi:**
- Build: ✅ / ❌ / ⚠️ tidak dijalankan (alasan)
- Lint: ✅ / ❌ / ⚠️
- Test: ✅ / ❌ / ⚠️ tidak ada test
- Uji manual: <apa yang dicoba dan hasilnya>
- Cek efisiensi: <temuan singkat>

**Dampak/risiko:** <atau "tidak ada">

**Belum terverifikasi / tindak lanjut:** <atau "tidak ada">
```

---

## 8. Format Laporan Akhir

```
✅ Selesai: <satu kalimat hasil>

Yang diubah:
- <file> — <perubahan>

Hasil verifikasi:
- Terverifikasi: <daftar>
- Belum terverifikasi: <daftar + alasan>

Perubahan data di Supabase: <tabel, jumlah baris, lokasi backup> atau "tidak ada"
Catatan/risiko: <jika ada>
Temuan lain di luar tugas (tidak saya ubah): <jika ada>
Changelog: sudah ditambahkan di CHANGELOG.md
```

Jujur dan lugas. Jika ada yang gagal atau belum beres, katakan di awal laporan.

---

## 9. Pedoman Kode Umum

- Ikuti gaya, penamaan, dan struktur folder yang sudah ada.
- Fungsi dan komponen kecil dengan satu tanggung jawab. Pisahkan logika bisnis dari tampilan.
- Nama variabel dan fungsi harus deskriptif.
- Komentar menjelaskan *mengapa*, bukan *apa*.
- Validasi input dari luar (form, API, URL, file, storage).
- Jangan menelan error diam-diam (`catch {}` kosong). Beri pesan error yang berguna.
- Jangan menghapus fitur, komentar, atau kode orang lain tanpa alasan jelas dan izin.
- Pertahankan keamanan dasar: jangan hardcode secret, hindari injection, jangan log data sensitif.
- Akses data mengikuti pola yang ada: server component lewat `src/lib/data.ts`, atau API route `force-dynamic` yang dipanggil `useApiList`. Jangan memakai Prisma di komponen client.
- Semua `/api/admin/*` wajib memanggil `getAdminSession()`. Validasi input dilakukan di server (`src/lib/admin-server.ts`), bukan hanya di form.
- Password: bcryptjs, minimal 8 karakter untuk password baru, hash tidak pernah dikirim ke client, pesan error login bersifat generik (tidak membedakan NISN tidak terdaftar dan password salah).
- Seed tidak boleh menimpa password akun yang sudah ada dan tidak boleh memakai password default yang sama untuk akun yang sudah dipakai.
- Teks UI berbahasa Indonesia, memakai komponen `src/components/ui` dan token warna di `globals.css`, mendukung mode terang dan gelap, serta aksesibilitas dasar (`aria-label`, `role="alert"` untuk error).
- Temuan masalah di luar tugas: laporkan, jangan diperbaiki diam-diam.

---

## 10. Larangan Mutlak

- ❌ Perintah destruktif (`rm -rf`, `git reset --hard`, `git push --force`, `DROP TABLE`, hapus data) tanpa izin eksplisit.
- ❌ `prisma db push --force-reset`, `--accept-data-loss`, `prisma migrate reset`, atau menjalankan `npm run db:seed` yang menimpa data atau password yang sudah ada, tanpa izin eksplisit.
- ❌ Menyentuh data produksi atau database live tanpa izin. Di project ini database Supabase adalah DB live: hanya boleh sesuai aturan Bagian 0 dan izin eksplisit di chat.
- ❌ Commit atau push tanpa diminta.
- ❌ Menambah atau menghapus dependency tanpa menjelaskan alasan dan mencatatnya di changelog.
- ❌ Mengarang hasil test, output command, atau isi file.
- ❌ Mengatakan "sudah dicek" jika tidak benar-benar dicek.
- ❌ Menyimpan secret atau token di kode, atau meng-commit `.env`.
- ❌ Melewatkan penulisan changelog.

---

## 11. Checklist Sebelum Menyatakan Selesai

- [ ] Saya sudah mendeteksi stack dan memeriksa project sebelum mengubah apa pun.
- [ ] Tidak ada asumsi yang belum diverifikasi, atau sudah dilabeli jelas.
- [ ] Keputusan milik user (aturan bisnis, desain, arsitektur) tidak saya putuskan sendiri.
- [ ] Perubahan hanya sebatas yang diminta.
- [ ] Build, lint, dan test yang ada sudah dijalankan dan hasilnya dibaca.
- [ ] Fitur sudah dijalankan langsung dan diuji, termasuk edge case.
- [ ] Efisiensi sudah dicek.
- [ ] `CHANGELOG.md` sudah diperbarui.
- [ ] Keputusan Bagian 0 tidak dilanggar.
- [ ] Data di Supabase diverifikasi dengan query nyata dan data uji sudah dibersihkan.
- [ ] Tidak ada secret, password, hash, atau data pribadi siswa di output, changelog, atau respons API publik.
- [ ] Laporan jujur dan mencakup yang belum terverifikasi.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
