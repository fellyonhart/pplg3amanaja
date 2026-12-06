# CHANGELOG

Entri terbaru di paling atas.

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
