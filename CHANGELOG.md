# CHANGELOG

Entri terbaru di paling atas.

## [2026-12-06 16:58] — Perbaiki Informasi Kelas & pengurus struktur (data asli)

**Permintaan user:** Kartu "Informasi Kelas" tidak sesuai data — Wali Kelas jadi Bu Duma, hapus Ruang Kelas & Jam Pelajaran, jumlah siswa disesuaikan; struktur: ketua absen 13, wakil absen 28 (koreksi user dari "38"), sekretaris dua orang (absen 24 & 11).

**Perubahan:**
- Diubah: `src/app/tentang/TentangClient.tsx` — Wali Kelas "Bpk. Ahmad Fauzi, S.Kom" → "Bu Duma"; Jumlah Siswa "10 Siswa" → "36 Siswa" (jumlah asli di DB); paragraf Profil "10 siswa aktif" → "36 siswa aktif"; **dihapus** baris Ruang Kelas (Lab Komputer 2) dan Jam Pelajaran (Senin-Jumat, 07:00-13:30)
- Diubah: `src/app/struktur/StrukturClient.tsx` — Ketua Kelas "Ahmad Fauzi" → "Muhammad Azka Nazhir Ramadhan" (absen 13); Wakil Ketua "Siti Nurhaliza" → "Siti Hazhira Putri" (absen 28); Sekretaris "Budi Santoso" → "Raysha Putri Kirana" (absen 24) + kartu Sekretaris kedua "Muhamad Frasya Raffadila" (absen 11)
- Diubah: `CHANGELOG.md` — entri ini

**Alasan teknis:** Nama diambil dari query nyata ke Supabase (SELECT absen+nama saja; NISN/telepon/email tidak dicetak). Absen 38 tidak ada (DB: absen 1–36 lengkap, 36 siswa) → user mengoreksi jadi 28. Halaman struktur masih hardcode di komponen (tidak ada resource admin `struktur` maupun model Prisma untuk itu, berbeda dengan klaim Bagian 0 AGENTS.md) → perubahan dilakukan di array `pengurus`, bukan lewat admin.

**Verifikasi:**
- Build: ✅ `npm run build` exit 0
- Lint: ✅ `npm run lint` exit 0; `npx tsc --noEmit` exit 0
- Test: ⚠️ tidak ada test (tidak ada script `test`)
- Uji manual: dev server → `/tentang` mengandung "Bu Duma", "36 Siswa", "36 siswa aktif", dan **0** kemunculan "Ahmad Fauzi"/"Lab Komputer"/"Jam Pelajaran"/"10 siswa aktif"; `/struktur` mengandung ke-4 nama baru, kartu "Sekretaris" **2×**, **0** "Siti Nurhaliza"/"Budi Santoso"
- Cek efisiensi: tanpa dependency baru; perubahan murni teks data; query DB satu kali (read-only)

**Dampak/risiko:** Perubahan data Supabase: **tidak ada** (hanya SELECT). 6 nama pengurus lain (Bendahara dkk.) tetap nama contoh lama — tidak disentuh karena di luar permintaan. Belum di-commit (menunggu instruksi user).

**Belum terverifikasi / tindak lanjut:**
- Tampilan visual di browser sungguhan (tool Playwright menunggu `/reload`)
- Foto Bu Duma di halaman struktur — user: "nanti ... bakal ditambahin foto" (belum ada permintaan sekarang)
- Belum deploy ke Vercel (produksi masih menampilkan data lama)

## [2026-12-06 16:35] — Hapus 49 JPG asli + folder junk build

**Permintaan user:** Hapus folder junk `pplgx1-portal/` dan hapus 49 JPG asli (setelah ter-commit, sesuai rencana).

**Perubahan:**
- Dihapus: `public/gallery/pplg3/*.jpg` — 49 file (13,75 MB); rollback tersedia via commit `e7c4c17`
- Dihapus: `pplgx1-portal/` — folder junk 11 file artefak `.next/build` (di luar git, tidak pernah ter-track)
- Diubah: `CHANGELOG.md` — entri ini

**Alasan teknis:** JPG hanya cadangan kompresi — halaman galeri memakai `.webp` (semua baris `GalleryItem` menunjuk `.webp`). Folder junk terbentuk dari artefak build Turbopack/Next 16, bisa digenerate ulang, dan mengotori `git status`.

**Verifikasi:**
- Build: ⚠️ tidak dijalankan (tidak menyentuh kode — hanya hapus aset + junk)
- Lint: ⚠️ alasan sama
- Test: ⚠️ tidak ada test
- Uji manual: folder `public/gallery/pplg3/` → **49 webp, 0 jpg**; folder junk `pplgx1-portal/` → tidak ada; `git status` → 49 deletion `D` siap di-commit
- Cek efisiensi: repo turun ±13,75 MB; tidak ada duplikasi aset

**Dampak/risiko:** produksi Vercel masih menyajikan JPG sampai redeploy (dijalankan sesudah commit ini); jika ternyata ada yang butuh JPG, restore dari `e7c4c17`.

**Belum terverifikasi / tindak lanjut:**
- Redeploy + uji URL produksi (jpg seharusnya 404, webp tetap 200) — dikerjakan setelah commit ini
- Visual foto di browser via Playwright (menunggu `/reload`)

## [2026-12-06 16:27] — Isi galeri ke DB (izin user), fix build Vercel, deploy demopplg3

**Permintaan user:** Foto belum muncul di web; deploy ke Vercel dengan nama project `demopplg3`; sembunyikan bagian admin dari tampilan web (hanya user yang bisa akses).

**Perubahan:**
- Diubah: `package.json` — script `build` menjadi `prisma generate && next build` (fix error build Vercel pertama: Prisma Client outdated karena dependency caching)
- Diubah: `.gitignore` — **oleh `vercel link`** (otomatis): menambah `.vercel` dan `.env*` (`.env.local` OIDC token yang dibuat Vercel ikut ter-ignore)
- Diubah: `CHANGELOG.md` — entri ini
- Di DB live (izin eksplisit user): INSERT 49 baris `GalleryItem` (title = nama file, imageUrl = `/gallery/pplg3/<nama>.webp`); snapshot `backups/galleryitem-before-insert-2026-12-06T09-15-29-032Z.json` (tabel sebelumnya kosong, 0 baris)
- Di Vercel: project `feylxs-projects/demopplg3` dibuat; env production diisi (DATABASE_URL, DIRECT_URL, NEXTAUTH_SECRET, NEXTAUTH_URL=https://demopplg3.vercel.app) — nilai tidak pernah dicetak

**Alasan teknis:** Build Vercel pertama gagal (`PrismaClientInitializationError` saat collect page data) karena Vercel cache dependency sehingga `prisma generate` postinstall tidak jalan → fix: jalankan `prisma generate` sebagai bagian dari `next build`. Halaman `/galeri` membaca tabel `GalleryItem` → tanpa baris, foto tidak tampil. Sembunyikan admin: tidak perlu kode baru — `TopNav`, `DashboardClient`, `AdminLink` sudah role-gated (`role === "ADMIN"`), middleware menjaga `/admin/*`.

**Verifikasi:**
- Build: ✅ lokal lulus (prisma generate + next build, semua route ter-generate); build Vercel kedua lulus (`Build Completed in /vercel/output [38s]`)
- Lint: ⚠️ tidak dijalankan (perubahan = script build + data, bukan kode aplikasi)
- Test: ⚠️ tidak ada test (tidak ada script `test`)
- Uji manual produksi (https://demopplg3.vercel.app): `/` 200, `/galeri` 200, `/gallery/pplg3/*.webp` 200 (2 sampel, 276.612 & 1.736.608 byte), `/api/gallery` 200 → **49 item**, `/admin` 307 → `/login?callbackUrl=%2Fadmin` (tanpa sesi), `/api/admin/siswa` 403, `/login` 200
- Sembunyikan admin: ✅ halaman publik `/`, `/galeri`, `/jadwal` (HTML anonim) → **0** `href="/admin"`, **0** teks tombol "Admin"; API admin tolak 403
- Cek efisiensi: tanpa dependency baru; 1 fix baris di package.json; insert idempoten (skip jika imageUrl sudah ada)

**Dampak/risiko:**
- Deploy pertama gagal lalu sukses (deploy kedua = production aktif)
- `.gitignore` bertambah `.env*` — tidak ada file `.env*` yang ter-track sebelumnya (dicek: `git ls-files .env*` kosong), jadi tidak ada yang disembunyikan dari tracking
- Folder junk `pplgx1-portal/.next/` (11 file build) muncul di dalam repo — kemungkinan artefak Turbopack/Next 16, belum dihapus (menunggu keputusan user)

**Belum terverifikasi / tindak lanjut:**
- Tampilan visual foto di browser (halaman galeri render via client-side fetch) — tool Playwright menunggu `/reload`
- 49 JPG asli (13,75 MB) masih ada di `public/gallery/pplg3/` — menunggu perintah "hapus jpg" user
- Folder junk `pplgx1-portal/` belum dibersihkan
- Belum di-commit saat entri ini ditulis (lihat commit sesudahnya)

## [2026-12-06 16:02] — Pindah foto galeri ke public/gallery/pplg3 + commit batch pertama

**Permintaan user:** Pindahkan gambar ke `public/gallery/pplg3` (keputusan setelah bukti 404), simpan JPG asli sampai commit, lalu commit semua perubahan tertunda.

**Perubahan:**
- Pindah: 49 JPG + 49 WebP (98 file) dari `src/app/galeri/pplg3/` → `public/gallery/pplg3/` (pindah, bukan salin — tidak ada duplikasi)
- Dihapus: `src/app/galeri/pplg3/` — folder kosong setelah pemindahan (tidak berisi file lain, bukan route)
- Diubah: `CHANGELOG.md` — entri ini

**Alasan teknis:** `src/app/` bukan folder statis Next.js (terbukti 404 pada pengujian sebelumnya); `public/gallery/` adalah konvensi project sesuai AGENTS.md dan selaras dengan field `imageUrl` admin galeri. Commit dipisah: config/docs dulu, aset gambar sesudahnya.

**Verifikasi:**
- Build: ⚠️ tidak dijalankan (tidak menyentuh kode aplikasi — hanya pemindahan aset)
- Lint: ⚠️ alasan sama
- Test: ⚠️ tidak ada test
- Uji manual: jumlah file pasca-pindah 49 JPG + 49 WebP (98), folder lama kosong lalu dihapus; dev server berjalan → `200` untuk `/gallery/pplg3/IMG-20261113-WA0000.webp`, `200` untuk `.jpg` yang sama, `200` untuk `/gallery/pplg3/IMG-20261205-WA0074.webp` (1.736.608 byte)
- Cek efisiensi: pemindahan dalam satu filesystem (tanpa duplikasi); commit aset terpisah agar diff config/docs tetap kecil

**Dampak/risiko:** 49 JPG asli (13,75 MB) masih ada di `public/gallery/pplg3/` — penghapusan menunggu instruksi user setelah commit (file belum pernah masuk git sebelumnya, jadi urutan commit-dulu-lalu-hapus memberi titik balik).

**Belum terverifikasi / tindak lanjut:**
- Build/lint belum dijalankan sejak awal sesi (tidak ada perubahan kode aplikasi)
- Visual hasil kompresi di browser belum dicek (tool Playwright menunggu `/reload`)
- Belum ada baris `GalleryItem` di DB yang menunjuk file-file ini; halaman galeri belum menampilkan foto ini

## [2026-12-06 15:51] — Kompres 49 foto galeri JPG → WebP

**Permintaan user:** Kompres foto di folder galeri/pplg3 menjadi WebP; gambar berupa file asli (bukan link), batch awal di-upload langsung ke folder, sisanya lewat admin.

**Perubahan:**
- Ditambah: `src/app/galeri/pplg3/*.webp` — 49 file hasil konversi dari 49 JPG (kualitas 80; 4 file yang tidak menyusut di-q80 di-encode ulang kualitas 70)
- Diubah: `AGENTS.md` — **bukan oleh saya**: `next dev` (Next.js 16.4.6) otomatis menyisipkan blok `nextjs-agent-rules` 10 baris di akhir file (fitur `agentRules`); konten user tidak berubah
- Diubah: `CHANGELOG.md` — entri ini
- Di luar project: script one-off di `C:\Users\hp\AppData\Local\Temp\opencode\` (`compress-webp.mjs`, `fix-webp.mjs`, `verify-webp.mjs`)

**Alasan teknis:** sharp 0.35.6 sudah terpasang di node_modules (milik Next.js) → tanpa dependency baru. `.rotate()` menerapkan orientasi EXIF sebelum kompresi, metadata dibuang default oleh sharp. Kualitas 80 sebagai default; 4 file (WA0124/125/126/136) tidak menyusut di q80 → diturunkan ke q70 (hemat 17–20%).

**Verifikasi:**
- Build: ⚠️ tidak dijalankan untuk tugas kompres (tidak menyentuh kode aplikasi); dev server dijalankan khusus untuk uji penyajian file
- Lint: ⚠️ alasan sama
- Test: ⚠️ tidak ada test (tidak ada script `test`)
- Uji manual: script verifikasi ulang 49/49 pasang → format `webp` valid, semua webp lebih kecil dari jpg-nya, tidak ada webp yatim; total 13,75 MB → 9,53 MB (**hemat 31%**); dev server → `200` untuk `/next.svg` tapi **`404`** untuk `/galeri/pplg3/*.jpg` dan `*.webp` (bukti folder di dalam `src/app/` tidak disajikan Next.js)
- Cek efisiensi: tanpa dependency baru; tidak ada file yang terduplikasi selain jpg+webp yang memang disengaja

**Dampak/risiko:**
- 49 JPG asli masih dipertahankan (penghapusan menunggu izin user; file masih untracked sehingga penghapusan = tanpa rollback)
- Server dev yang sudah berjalan sempat **dimatikan tidak sengaja** oleh proses pembersihan saya, lalu dinyalakan kembali (`npm run dev`, background) — lihat laporan
- Blok `nextjs-agent-rules` akan ditambah ulang oleh `next dev` setiap kali dev dijalankan

**Belum terverifikasi / tindak lanjut:**
- Penempatan folder belum diubah: `src/app/galeri/pplg3/` terbukti 404, belum dipindah (keputusan user; konvensi project = `public/gallery`)
- Belum ada baris `GalleryItem` di DB yang menunjuk file-file ini
- Perubahan tertunda belum di-commit (`opencode.json`, `AGENTS.md`, `CHANGELOG.md`, folder gambar) — menunggu instruksi user

## [2026-12-06 15:21] — Setup MCP browser (Playwright) di opencode.json

**Permintaan user:** Sediakan MCP browser (Playwright) di `opencode.json` agar agent bisa menguji UI lewat browser.

**Perubahan:**
- Ditambah: `opencode.json` — awalnya dibuat user (15:05, bentuk V1: `mcp.playwright` + `enabled`), saya perbaiki ke bentuk V2 sesuai dokumentasi resmi: pindah ke `mcp.servers.playwright`, hapus `enabled` (V2 hanya mengenal `disabled`), tambah `-y` pada `npx`, tambah `$schema`, tambah `mcp.timeout.startup = 90000`
- Diubah: `CHANGELOG.md` — entri ini

**Alasan teknis:** `opencode mcp list` sebelum perbaikan → "No MCP servers configured" (bukti bentuk V1 tidak terbaca V2). Setelah bentuk V2 dipakai → server terdaftar. Timeout dinaikkan karena diukur di mesin ini: `npx` butuh 41 detik saat unduhan pertama dan 19–31 detik saat hangat (registry npm lambat ~19 detik), melewati default 30 detik → koneksi awal gagal "Request timed out" (terlihat di `opencode.log`). Pin versi tidak membantu (31 detik saat hangat), jadi dipertahankan `@latest` + timeout lebih besar tanpa menambah dependency.

**Verifikasi:**
- Build: ⚠️ tidak dijalankan (tugas konfigurasi, tidak menyentuh kode aplikasi)
- Lint: ⚠️ tidak dijalankan (alasan sama)
- Test: ⚠️ tidak ada test (tidak ada script `test`)
- Uji manual: sebelum perbaikan `opencode mcp list` → "No MCP servers configured"; sesudah → `✓ playwright connected` (handshake MCP berhasil); tool belum terlihat dari sesi berjalan ("MCP server not found: playwright") karena sesi perlu `/reload`
- Cek efisiensi: tanpa dependency baru; biaya hanya ~20–40 detik per koneksi awal MCP di tiap sesi

**Dampak/risiko:** Koneksi pertama MCP per sesi membutuhkan ~20–40 detik sebelum tool browser siap.

**Belum terverifikasi / tindak lanjut:**
- Tool Playwright belum muncul di sesi berjalan — user perlu menjalankan `/reload` di TUI, lalu uji buka halaman sungguhan (mis. `browser_navigate` ke `http://localhost:3000`) belum dilakukan

## [2026-12-06 15:01] — Setup git: repo baseline + aturan ignore backups/

**Permintaan user:** Siapkan git sebagai titik balik sebelum perubahan agent (sebelumnya repo belum ada sama sekali).

**Perubahan:**
- Diubah: `.gitignore` — tambah aturan `/backups/` (AGENTS.md mewajibkan backup ke `backups/` sebelum ubah/hapus data Supabase, dan folder itu harus ter-ignore)
- Ditambah: `.git/` — `git init` branch `main`, config **lokal** repo (`user.name` = Fitra Pradipta, `user.email` = valojol42@gmail.com; config global mesin tidak diubah), commit baseline `11527f5` (87 file, 14577 baris)
- Ditambah: `CHANGELOG.md` — file ini

**Alasan teknis:** Repo sebelumnya tidak ada (`git status` → "not a git repository"), sehingga tidak ada titik balik untuk perubahan agent. Identity diset lokal (bukan global) agar tidak memengaruhi repo lain di mesin. Baseline dan changelog dipisah jadi dua commit agar commit baseline murni berisi state proyek.

**Verifikasi:**
- Build: ⚠️ tidak dijalankan (tugas non-kode: `.gitignore`/git/changelog — tidak menyentuh kode aplikasi)
- Lint: ⚠️ tidak dijalankan (alasan sama)
- Test: ⚠️ tidak ada test (tidak ada script `test` di `package.json`)
- Uji manual: `git check-ignore -v` membuktikan `.env`, `.env.example`, `node_modules`, `.next`, `tsconfig.tsbuildinfo`, `backups/` ter-ignore; staging 87 file tanpa file sensitif (pencocokan pola `.env`/`.pem`/`.key`/`password`/`secret` kosong); commit `11527f5` author `Fitra Pradipta <valojol42@gmail.com>`; `git status --porcelain` bersih; `git ls-tree -r HEAD` tidak memuat `.env`
- Cek efisiensi: tidak berlaku (tidak ada kode aplikasi yang diubah)

**Dampak/risiko:** Config git bersifat lokal repo ini saja. Pola `.env*` di `.gitignore` juga meng-ignore `.env.example` (tidak saya ubah — di luar cakupan).

**Belum terverifikasi / tindak lanjut:**
- Build/lint tidak dijalankan — jika nanti ada perubahan kode, jalankan dulu sebagai kondisi awal
- Opsional: tambah `!.env.example` di `.gitignore` kalau ingin template env ikut ter-commit
